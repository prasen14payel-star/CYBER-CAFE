import { Router, Request, Response } from 'express';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';
import {
  buildGoogleSearchFallbackUrl,
  extractUrlsFromText,
  sanitizeOfficialUrl,
} from './domainFilter.ts';

const MODEL_NAME = 'gemini-2.5-flash';
const CACHE_TTL_MS = 5 * 60 * 1000;

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCached<T>(key: string, data: T): void {
  if (cache.size > 150) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Bulletproof parser that NEVER throws on plain text / markdown responses from Gemini + Google Search.
 */
function safeExtractJson<T>(rawText: string | undefined): T | null {
  if (!rawText || typeof rawText !== 'string') return null;

  const trimmed = rawText.trim();
  if (!trimmed) return null;

  // 1. Try fenced ```json ... ``` blocks first
  const fencedMatches = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/gi);
  if (fencedMatches) {
    for (const block of fencedMatches) {
      const inner = block.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
      try {
        return JSON.parse(inner) as T;
      } catch {
        // continue trying
      }
    }
  }

  // 2. Try direct parse ONLY if string starts with { or [
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed) as T;
    } catch {
      // continue trying
    }
  }

  // 3. Try scanning balanced JSON object/array blocks without ever throwing
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1)) as T;
    } catch {
      // fall through to markdown/regex parsing
    }
  }

  const firstBracket = trimmed.indexOf('[');
  const lastBracket = trimmed.lastIndexOf(']');
  if (firstBracket !== -1 && lastBracket > firstBracket) {
    try {
      return JSON.parse(trimmed.slice(firstBracket, lastBracket + 1)) as T;
    } catch {
      // fall through
    }
  }

  return null;
}

interface MarkdownParsedLink {
  title: string;
  url: string;
  snippet: string;
}

/**
 * Fallback parser for when Gemini + googleSearch replies in prose or markdown instead of JSON.
 */
function extractMarkdownLinksAndContext(
  rawText: string | undefined,
  allowInstitutional: boolean
): MarkdownParsedLink[] {
  if (!rawText) return [];
  const results: MarkdownParsedLink[] = [];
  const seenUrls = new Set<string>();

  // Extract [Label](https://...) links
  const mdLinkRegex = /\[([^\]]{2,100})\]\((https?:\/\/[^)\s]+)\)/gi;
  let match: RegExpExecArray | null;
  while ((match = mdLinkRegex.exec(rawText)) !== null) {
    const label = match[1].trim();
    const checked = sanitizeOfficialUrl(match[2], { allowInstitutional });
    if (checked.valid && !seenUrls.has(checked.url)) {
      seenUrls.add(checked.url);
      results.push({ title: label, url: checked.url, snippet: '' });
    }
  }

  // Extract bare URLs from lines with surrounding text
  const lines = rawText.split(/\r?\n/);
  for (const line of lines) {
    const urls = extractUrlsFromText(line);
    for (const rawUrl of urls) {
      const checked = sanitizeOfficialUrl(rawUrl, { allowInstitutional });
      if (checked.valid && !seenUrls.has(checked.url)) {
        seenUrls.add(checked.url);
        const cleanSnippet = line
          .replace(rawUrl, '')
          .replace(/[*_`#[\]()]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 140);
        results.push({
          title: cleanSnippet || checked.domain,
          url: checked.url,
          snippet: cleanSnippet,
        });
      }
    }
  }

  return results;
}

interface GroundingSource {
  title: string;
  url: string;
  domain: string;
}

function extractOfficialGroundingSources(
  response: GenerateContentResponse,
  allowInstitutional = false
): GroundingSource[] {
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const results: GroundingSource[] = [];
  const seen = new Set<string>();

  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title || '';

    if (uri) {
      const checked = sanitizeOfficialUrl(uri, { allowInstitutional });
      if (checked.valid && !seen.has(checked.url)) {
        seen.add(checked.url);
        results.push({
          title: title || checked.domain,
          url: checked.url,
          domain: checked.domain,
        });
        continue;
      }
    }

    // Grounding chunks often place the real official domain (e.g. voters.eci.gov.in) in web.title
    if (title && /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(title.trim())) {
      const titleCheck = sanitizeOfficialUrl(`https://${title.trim()}`, { allowInstitutional });
      if (titleCheck.valid && !seen.has(titleCheck.url)) {
        seen.add(titleCheck.url);
        results.push({
          title: titleCheck.domain,
          url: titleCheck.url,
          domain: titleCheck.domain,
        });
      }
    }
  }
  return results;
}

export const geminiRouter = Router();

// 1. Self-Healing Live Link Engine
geminiRouter.post('/verify-link', async (req: Request, res: Response) => {
  const serviceName =
    typeof req.body?.serviceName === 'string' ? req.body.serviceName.trim().slice(0, 140) : '';
  const category =
    typeof req.body?.category === 'string' ? req.body.category.trim().slice(0, 100) : '';
  const currentUrl =
    typeof req.body?.currentUrl === 'string' ? req.body.currentUrl.trim().slice(0, 300) : '';
  const queryHint =
    typeof req.body?.queryHint === 'string' ? req.body.queryHint.trim().slice(0, 200) : '';
  const allowInstitutional = Boolean(req.body?.allowInstitutional);
  const forceRefresh = Boolean(req.body?.forceRefresh);

  if (!serviceName) {
    res.status(400).json({ error: 'serviceName is required.' });
    return;
  }

  const fallbackSearchUrl = buildGoogleSearchFallbackUrl(
    `${serviceName} ${queryHint || category} official portal`
  );
  const fallbackSanitized = sanitizeOfficialUrl(currentUrl, { allowInstitutional: true });

  const buildGracefulFallback = (note: string) => ({
    verifiedUrl: fallbackSanitized.valid ? fallbackSanitized.url : '',
    domain: fallbackSanitized.domain,
    title: serviceName,
    summary: note,
    requiredDocuments: [],
    officialSources: [],
    status: 'fallback' as const,
    fallbackSearchUrl,
    verifiedAt: new Date().toISOString(),
  });

  const cacheKey = `verify:${serviceName.toLowerCase()}:${category.toLowerCase()}`;
  if (!forceRefresh) {
    const cached = getCached<Record<string, unknown>>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }
  }

  const ai = getAiClient();
  if (!ai) {
    res.json(
      buildGracefulFallback(
        'Live AI search unavailable right now. Use the direct official portal or Google Search button.'
      )
    );
    return;
  }

  try {
    const prompt = `Find the CURRENT, ACTIVE, OFFICIAL Indian government or institutional portal URL using Google Search for:
Service: "${serviceName}"
Category: "${category}"
Context: "${queryHint || 'West Bengal / India official portal'}"
Current Reference URL: "${currentUrl}"

Rules:
- Return ONLY official domains (.gov.in, .nic.in, .ac.in, .edu.in, .org.in, onlineservices.proteantech.in, pan.utiitsl.com, wbsedcl.in, ibps.in, wbpds.wb.gov.in, wbcap.in).
- NEVER return blogs, news sites, or dead domains like onlineservices.nsdl.com.
- Reply as JSON if possible: {"verifiedUrl":"https://...","title":"...","summary":"...","requiredDocuments":["..."]}`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const parsed = safeExtractJson<{
      verifiedUrl?: string;
      title?: string;
      summary?: string;
      requiredDocuments?: string[];
    }>(response.text);

    const groundingSources = extractOfficialGroundingSources(response, allowInstitutional);
    const mdLinks = extractMarkdownLinksAndContext(response.text, allowInstitutional);

    let sanitized = sanitizeOfficialUrl(parsed?.verifiedUrl, { allowInstitutional });

    if (!sanitized.valid && mdLinks.length > 0) {
      sanitized = sanitizeOfficialUrl(mdLinks[0].url, { allowInstitutional });
    }
    if (!sanitized.valid && groundingSources.length > 0) {
      sanitized = {
        valid: true,
        url: groundingSources[0].url,
        domain: groundingSources[0].domain,
        isOfficial: true,
      };
    }

    const finalUrl = sanitized.valid ? sanitized.url : fallbackSanitized.valid ? fallbackSanitized.url : '';
    const finalDomain = sanitized.valid ? sanitized.domain : fallbackSanitized.domain;

    const cleanSummary =
      parsed?.summary ||
      (response.text && !response.text.trim().startsWith('{')
        ? response.text.replace(/[*_`#]/g, '').replace(/\s+/g, ' ').trim().slice(0, 180)
        : '') ||
      (sanitized.valid
        ? `Verified active official portal (${finalDomain}).`
        : 'Using verified direct portal link.');

    const result = {
      verifiedUrl: finalUrl,
      domain: finalDomain,
      title: parsed?.title || serviceName,
      summary: cleanSummary,
      requiredDocuments: Array.isArray(parsed?.requiredDocuments) ? parsed.requiredDocuments.slice(0, 6) : [],
      officialSources: groundingSources.slice(0, 4),
      status: sanitized.valid ? 'verified' : 'fallback',
      fallbackSearchUrl,
      verifiedAt: new Date().toISOString(),
    };

    setCached(cacheKey, result);
    res.json(result);
  } catch {
    res.json(
      buildGracefulFallback(
        'Live search limit reached or unavailable. Use the direct official link or Google Search below.'
      )
    );
  }
});

// 2. Live College & Admission Direct Gateway
geminiRouter.post('/colleges', async (req: Request, res: Response) => {
  const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 120) : '';
  const city = typeof req.body?.city === 'string' ? req.body.city.trim().slice(0, 80) : '';
  const forceRefresh = Boolean(req.body?.forceRefresh);

  const searchTarget = [query, city].filter(Boolean).join(' ') || 'West Bengal colleges universities';
  const fallbackSearchUrl = buildGoogleSearchFallbackUrl(
    `${searchTarget} official website admission portal ac.in edu.in`
  );

  const cacheKey = `colleges:${searchTarget.toLowerCase()}`;
  if (!forceRefresh) {
    const cached = getCached<Record<string, unknown>>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }
  }

  const ai = getAiClient();
  if (!ai) {
    res.json({
      colleges: [],
      sources: [],
      fallbackSearchUrl,
      fallbackMode: true,
      fetchedAt: new Date().toISOString(),
    });
    return;
  }

  try {
    const prompt = `Search for real Government, Government-Aided, State University, and Private colleges in West Bengal / India matching: "${searchTarget}".
Return up to 6 matching institutions with their CURRENT official URLs:
1. Official Website URL
2. Latest Admission Portal URL (or https://wbcap.in/ if under WB CAP centralized UG admission)
3. Online Fees Payment or Student Login Portal URL

Use ONLY real .ac.in, .edu.in, .gov.in, .org.in, or official college domains (never collegedunia, shiksha, careers360, etc.).
Format as JSON:
{"colleges":[{"name":"...","city":"...","type":"Government|Government-Aided|Private|State University","affiliatedTo":"...","officialWebsite":"https://...","admissionPortal":"https://...","feesOrLoginPortal":"https://...","summary":"..."}]}`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    interface RawCollege {
      name?: string;
      city?: string;
      type?: string;
      affiliatedTo?: string;
      officialWebsite?: string;
      admissionPortal?: string;
      feesOrLoginPortal?: string;
      summary?: string;
    }

    const parsed = safeExtractJson<{ colleges?: RawCollege[] } | RawCollege[]>(response.text);
    const rawList: RawCollege[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.colleges)
      ? parsed.colleges
      : [];

    const colleges = rawList
      .map((item, idx) => {
        const site = sanitizeOfficialUrl(item.officialWebsite, { allowInstitutional: true });
        if (!site.valid || !item.name) return null;

        const adm = sanitizeOfficialUrl(item.admissionPortal, { allowInstitutional: true });
        const fees = sanitizeOfficialUrl(item.feesOrLoginPortal, { allowInstitutional: true });

        return {
          id: `col-live-${idx}-${site.domain}`,
          name: item.name,
          city: item.city || city || 'West Bengal',
          type: item.type || 'College / University',
          affiliatedTo: item.affiliatedTo || 'West Bengal Higher Education',
          officialWebsite: site.url,
          admissionPortal: adm.valid ? adm.url : site.url,
          feesOrLoginPortal: fees.valid ? fees.url : site.url,
          verifiedDomain: site.domain,
          summary: item.summary || 'Official website, admissions, and student fees portal.',
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    // If Gemini responded in prose/markdown instead of JSON, extract official links gracefully
    if (colleges.length === 0) {
      const mdLinks = extractMarkdownLinksAndContext(response.text, true);
      mdLinks.slice(0, 6).forEach((link, idx) => {
        colleges.push({
          id: `col-md-${idx}-${Date.now()}`,
          name: link.title || `${searchTarget} Official Portal`,
          city: city || 'West Bengal',
          type: 'Verified Portal',
          affiliatedTo: 'Official Institutional Link',
          officialWebsite: link.url,
          admissionPortal: link.url,
          feesOrLoginPortal: link.url,
          verifiedDomain: new URL(link.url).hostname.replace(/^www\./, ''),
          summary: link.snippet || 'Official institution portal found via Google Search.',
        });
      });
    }

    const payload = {
      colleges,
      sources: extractOfficialGroundingSources(response, true).slice(0, 5),
      fallbackSearchUrl,
      fallbackMode: colleges.length === 0,
      fetchedAt: new Date().toISOString(),
    };

    if (colleges.length > 0) {
      setCached(cacheKey, payload);
    }
    res.json(payload);
  } catch {
    res.json({
      colleges: [],
      sources: [],
      fallbackSearchUrl,
      fallbackMode: true,
      fetchedAt: new Date().toISOString(),
    });
  }
});

// 3. Live Latest Govt Jobs Hub
geminiRouter.post('/jobs', async (req: Request, res: Response) => {
  const category =
    typeof req.body?.category === 'string' ? req.body.category.trim().slice(0, 80) : 'All Live Jobs';
  const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 120) : '';
  const forceRefresh = Boolean(req.body?.forceRefresh);

  const fallbackSearchUrl = buildGoogleSearchFallbackUrl(
    `${category} ${query} official recruitment notification gov.in nic.in`
  );

  const cacheKey = `jobs:${category.toLowerCase()}:${query.toLowerCase()}`;
  if (!forceRefresh) {
    const cached = getCached<Record<string, unknown>>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }
  }

  const ai = getAiClient();
  if (!ai) {
    res.json({
      jobs: [],
      sources: [],
      fallbackSearchUrl,
      fallbackMode: true,
      fetchedAt: new Date().toISOString(),
    });
    return;
  }

  try {
    const prompt = `Search for 6 active Indian Central & West Bengal Government recruitment notifications for:
Category: "${category}"
Query: "${query || 'latest active recruitment 2026 West Bengal India'}"
Return ONLY official recruitment URLs (.gov.in, .nic.in, .org.in, wbbpe.org, ibps.in, ssc.gov.in, rrbapply.gov.in, psc.wb.gov.in, prb.wb.gov.in).
Format as JSON:
{"jobs":[{"title":"...","organization":"...","category":"...","vacancies":"...","lastDate":"...","qualification":"...","photoSpec":"...","signatureSpec":"...","officialApplyUrl":"https://...","summary":"..."}]}`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    interface RawJob {
      title?: string;
      organization?: string;
      category?: string;
      vacancies?: string;
      lastDate?: string;
      qualification?: string;
      photoSpec?: string;
      signatureSpec?: string;
      officialApplyUrl?: string;
      summary?: string;
    }

    const parsed = safeExtractJson<{ jobs?: RawJob[] } | RawJob[]>(response.text);
    const rawJobs: RawJob[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.jobs)
      ? parsed.jobs
      : [];

    const jobs = rawJobs
      .map((item, idx) => {
        const checked = sanitizeOfficialUrl(item.officialApplyUrl, { allowInstitutional: false });
        if (!checked.valid || !item.title) return null;

        return {
          id: `job-live-${idx}-${checked.domain}`,
          title: item.title,
          organization: item.organization || 'Government Recruitment Board',
          category: item.category || category,
          vacancies: item.vacancies || 'See Official Notice',
          lastDate: item.lastDate || 'Check Portal',
          qualification: item.qualification || 'As per notification',
          photoSpec: item.photoSpec || '20KB - 50KB (3.5x4.5 cm)',
          signatureSpec: item.signatureSpec || '10KB - 20KB (White BG)',
          officialApplyUrl: checked.url,
          officialDomain: checked.domain,
          summary: item.summary || 'Official recruitment notification and online form submission.',
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (jobs.length === 0) {
      const mdLinks = extractMarkdownLinksAndContext(response.text, false);
      mdLinks.slice(0, 6).forEach((link, idx) => {
        jobs.push({
          id: `job-md-${idx}-${Date.now()}`,
          title: link.title || `${category} Official Notification`,
          organization: new URL(link.url).hostname.replace(/^www\./, ''),
          category,
          vacancies: 'Check Official Notice',
          lastDate: 'Verify on Portal',
          qualification: 'As per notification',
          photoSpec: '20KB - 50KB (3.5x4.5 cm)',
          signatureSpec: '10KB - 20KB (White BG)',
          officialApplyUrl: link.url,
          officialDomain: new URL(link.url).hostname.replace(/^www\./, ''),
          summary: link.snippet || 'Official government recruitment link retrieved via Google Search.',
        });
      });
    }

    const payload = {
      jobs,
      sources: extractOfficialGroundingSources(response, false).slice(0, 5),
      fallbackSearchUrl,
      fallbackMode: jobs.length === 0,
      fetchedAt: new Date().toISOString(),
    };

    if (jobs.length > 0) {
      setCached(cacheKey, payload);
    }
    res.json(payload);
  } catch {
    res.json({
      jobs: [],
      sources: [],
      fallbackSearchUrl,
      fallbackMode: true,
      fetchedAt: new Date().toISOString(),
    });
  }
});

// 4. Live New Govt Schemes, Cards & Services Auto-Finder
geminiRouter.post('/schemes', async (req: Request, res: Response) => {
  const scope = typeof req.body?.scope === 'string' ? req.body.scope.trim().slice(0, 60) : 'All';
  const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 120) : '';
  const forceRefresh = Boolean(req.body?.forceRefresh);

  const fallbackSearchUrl = buildGoogleSearchFallbackUrl(
    `${scope} ${query} West Bengal India government scheme official portal gov.in`
  );

  const cacheKey = `schemes:${scope.toLowerCase()}:${query.toLowerCase()}`;
  if (!forceRefresh) {
    const cached = getCached<Record<string, unknown>>(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }
  }

  const ai = getAiClient();
  if (!ai) {
    res.json({
      schemes: [],
      sources: [],
      fallbackSearchUrl,
      fallbackMode: true,
      fetchedAt: new Date().toISOString(),
    });
    return;
  }

  try {
    const prompt = `Search for 6 active West Bengal State & Central Government citizen schemes or digital cards matching:
Scope: "${scope}"
Query: "${query || 'new West Bengal Central Government schemes citizen cards 2025 2026'}"
Return ONLY official government URLs (.gov.in, .nic.in, .org.in, krishakbandhu.net, wbpds.wb.gov.in).
Format as JSON:
{"schemes":[{"name":"...","department":"...","scope":"West Bengal|Central Govt","benefit":"...","eligibility":"...","documents":["..."],"officialApplyUrl":"https://..."}]}`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    interface RawScheme {
      name?: string;
      department?: string;
      scope?: string;
      benefit?: string;
      eligibility?: string;
      documents?: string[];
      officialApplyUrl?: string;
    }

    const parsed = safeExtractJson<{ schemes?: RawScheme[] } | RawScheme[]>(response.text);
    const rawSchemes: RawScheme[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.schemes)
      ? parsed.schemes
      : [];

    const schemes = rawSchemes
      .map((item, idx) => {
        const checked = sanitizeOfficialUrl(item.officialApplyUrl, { allowInstitutional: false });
        if (!checked.valid || !item.name) return null;

        return {
          id: `sch-live-${idx}-${checked.domain}`,
          name: item.name,
          department: item.department || 'Government of India / West Bengal',
          scope: (item.scope === 'Central Govt' ? 'Central Govt' : 'West Bengal') as
            | 'West Bengal'
            | 'Central Govt',
          benefit: item.benefit || 'Official citizen welfare & digital card portal.',
          eligibility: item.eligibility || 'Eligible citizens of India / West Bengal.',
          documents: Array.isArray(item.documents)
            ? item.documents.slice(0, 6)
            : ['Aadhaar Card', 'Mobile Number'],
          officialApplyUrl: checked.url,
          officialDomain: checked.domain,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (schemes.length === 0) {
      const mdLinks = extractMarkdownLinksAndContext(response.text, false);
      mdLinks.slice(0, 6).forEach((link, idx) => {
        const domain = new URL(link.url).hostname.replace(/^www\./, '');
        schemes.push({
          id: `sch-md-${idx}-${Date.now()}`,
          name: link.title || `${scope} Official Scheme Portal`,
          department: domain,
          scope: scope === 'Central Govt' ? 'Central Govt' : 'West Bengal',
          benefit: link.snippet || 'Official government portal retrieved via Google Search.',
          eligibility: 'Verify eligibility on the official portal.',
          documents: ['Aadhaar Card', 'Mobile Number'],
          officialApplyUrl: link.url,
          officialDomain: domain,
        });
      });
    }

    const payload = {
      schemes,
      sources: extractOfficialGroundingSources(response, false).slice(0, 5),
      fallbackSearchUrl,
      fallbackMode: schemes.length === 0,
      fetchedAt: new Date().toISOString(),
    };

    if (schemes.length > 0) {
      setCached(cacheKey, payload);
    }
    res.json(payload);
  } catch {
    res.json({
      schemes: [],
      sources: [],
      fallbackSearchUrl,
      fallbackMode: true,
      fetchedAt: new Date().toISOString(),
    });
  }
});

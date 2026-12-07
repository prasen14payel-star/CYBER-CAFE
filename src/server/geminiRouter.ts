import { Router, Request, Response } from 'express';
import { GoogleGenAI, GenerateContentResponse } from '@google/genai';
import { sanitizeOfficialUrl, extractUrlsFromText } from './domainFilter.ts';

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
  if (cache.size > 120) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment.');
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

function parseJsonPayload<T>(rawText: string | undefined): T | null {
  if (!rawText) return null;
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const objMatch = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (objMatch) {
      try {
        return JSON.parse(objMatch[1]) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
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
    if (!uri) continue;

    // Grounding chunks may sometimes hold redirect URIs while title holds the domain
    const checked = sanitizeOfficialUrl(uri, { allowInstitutional });
    if (checked.valid && !seen.has(checked.url)) {
      seen.add(checked.url);
      results.push({
        title: title || checked.domain,
        url: checked.url,
        domain: checked.domain,
      });
    }
  }
  return results;
}

function getFriendlyError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('GEMINI_API_KEY')) {
    return {
      status: 503,
      message: 'Gemini API key is missing. Add GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API key is invalid or unauthorized. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Search verification quota temporarily reached. Please retry in a few moments.',
    };
  }
  return {
    status: 500,
    message: 'Unable to complete live verification right now. Please try again.',
  };
}

export const geminiRouter = Router();

// 1. Self-Healing Live Link Engine
geminiRouter.post('/verify-link', async (req: Request, res: Response) => {
  try {
    const serviceName = typeof req.body?.serviceName === 'string' ? req.body.serviceName.trim().slice(0, 140) : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim().slice(0, 100) : '';
    const currentUrl = typeof req.body?.currentUrl === 'string' ? req.body.currentUrl.trim().slice(0, 300) : '';
    const queryHint = typeof req.body?.queryHint === 'string' ? req.body.queryHint.trim().slice(0, 200) : '';
    const allowInstitutional = Boolean(req.body?.allowInstitutional);
    const forceRefresh = Boolean(req.body?.forceRefresh);

    if (!serviceName) {
      res.status(400).json({ error: 'serviceName is required.' });
      return;
    }

    const cacheKey = `verify:${serviceName.toLowerCase()}:${category.toLowerCase()}`;
    if (!forceRefresh) {
      const cached = getCached<Record<string, unknown>>(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }
    }

    const ai = getAiClient();
    const prompt = `You are the Self-Healing Live Link Engine for an Indian Cyber Café portal in West Bengal.
Find the CURRENT, ACTIVE, OFFICIAL portal URL using Google Search for:
Service: "${serviceName}"
Category: "${category}"
Context Hint: "${queryHint || 'West Bengal / India official government or university portal'}"
Known Fallback URL: "${currentUrl}"

CRITICAL RULES:
1. Return ONLY official government, statutory, PSU, or university/college domains (.gov.in, .nic.in, .ac.in, .edu.in, .org.in, or official entities like onlineservices.nsdl.com, pan.utiitsl.com, wbsedcl.in, ibps.in).
2. NEVER return third-party blogs, YouTube, news sites, or aggregators (no sarkariresult, testbook, collegedunia, shiksha, etc.).
3. Verify the active URL in 2025/2026 (many portals moved, e.g., nvsp.in -> voters.eci.gov.in, incometaxindiaefiling.gov.in -> incometax.gov.in).
4. Respond strictly as valid JSON (no markdown commentary) with this exact structure:
{
  "verifiedUrl": "https://...",
  "title": "Official Portal Name",
  "summary": "1-sentence verification note about what this portal handles and current active path.",
  "requiredDocuments": ["Doc 1", "Doc 2"]
}`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const parsed = parseJsonPayload<{
      verifiedUrl?: string;
      title?: string;
      summary?: string;
      requiredDocuments?: string[];
    }>(response.text);

    const groundingSources = extractOfficialGroundingSources(response, allowInstitutional);

    let sanitized = sanitizeOfficialUrl(parsed?.verifiedUrl, { allowInstitutional });

    // If model JSON URL failed strict check, look at extracted URLs in raw text or grounding sources
    if (!sanitized.valid && response.text) {
      for (const candidateUrl of extractUrlsFromText(response.text)) {
        const check = sanitizeOfficialUrl(candidateUrl, { allowInstitutional });
        if (check.valid) {
          sanitized = check;
          break;
        }
      }
    }
    if (!sanitized.valid && groundingSources.length > 0) {
      sanitized = {
        valid: true,
        url: groundingSources[0].url,
        domain: groundingSources[0].domain,
        isOfficial: true,
      };
    }

    const fallbackSanitized = sanitizeOfficialUrl(currentUrl, { allowInstitutional: true });
    const finalUrl = sanitized.valid ? sanitized.url : fallbackSanitized.valid ? fallbackSanitized.url : '';
    const finalDomain = sanitized.valid ? sanitized.domain : fallbackSanitized.domain;

    const result = {
      verifiedUrl: finalUrl,
      domain: finalDomain,
      title: parsed?.title || serviceName,
      summary:
        parsed?.summary ||
        (sanitized.valid
          ? `Verified official domain (${finalDomain}) via live search.`
          : 'Using pre-verified official portal address.'),
      requiredDocuments: Array.isArray(parsed?.requiredDocuments) ? parsed.requiredDocuments.slice(0, 6) : [],
      officialSources: groundingSources.slice(0, 4),
      status: sanitized.valid ? 'verified' : 'fallback',
      verifiedAt: new Date().toISOString(),
    };

    setCached(cacheKey, result);
    res.json(result);
  } catch (err) {
    const { status, message } = getFriendlyError(err);
    res.status(status).json({ error: message });
  }
});

// 2. Live College & Admission Direct Gateway
geminiRouter.post('/colleges', async (req: Request, res: Response) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 120) : '';
    const city = typeof req.body?.city === 'string' ? req.body.city.trim().slice(0, 80) : '';
    const forceRefresh = Boolean(req.body?.forceRefresh);

    const searchTarget = [query, city].filter(Boolean).join(' ') || 'West Bengal Barasat Kolkata Krishnanagar Burdwan Kalyani';
    const cacheKey = `colleges:${searchTarget.toLowerCase()}`;

    if (!forceRefresh) {
      const cached = getCached<Record<string, unknown>>(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }
    }

    const ai = getAiClient();
    const prompt = `You are the Live College & Admission Gateway for West Bengal, India.
Using Google Search, find 6 real, prominent Government and Private colleges or universities matching: "${searchTarget}".
For each college, find its REAL, CURRENTLY ACTIVE official URLs:
1. Official Website URL
2. Latest Admission Portal URL (or WB CAP / University admission link if applicable, else official admission page)
3. Online Fees Payment or Student Login Portal URL

CRITICAL RULES:
- Include only genuine .ac.in, .edu.in, .gov.in, .org.in, or official college domains.
- NEVER include aggregator websites (no collegedunia, shiksha, careers360, getmyuni, justdial, etc.).
- Respond strictly as valid JSON matching:
{
  "colleges": [
    {
      "name": "Full College Name",
      "city": "City / District",
      "type": "Government" | "Government-Aided" | "Private" | "State University",
      "affiliatedTo": "University Name",
      "officialWebsite": "https://...",
      "admissionPortal": "https://...",
      "feesOrLoginPortal": "https://...",
      "summary": "Short 1-line note on UG/PG courses & admission mode."
    }
  ]
}`;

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

    const parsed = parseJsonPayload<{ colleges?: RawCollege[] }>(response.text);
    const rawList = Array.isArray(parsed?.colleges) ? parsed.colleges : [];

    const colleges = rawList
      .map((item, idx) => {
        const site = sanitizeOfficialUrl(item.officialWebsite, { allowInstitutional: true });
        if (!site.valid || !item.name) return null;

        const adm = sanitizeOfficialUrl(item.admissionPortal, { allowInstitutional: true });
        const fees = sanitizeOfficialUrl(item.feesOrLoginPortal, { allowInstitutional: true });

        return {
          id: `col-${idx}-${site.domain}`,
          name: item.name,
          city: item.city || city || 'West Bengal',
          type: item.type || 'Government-Aided',
          affiliatedTo: item.affiliatedTo || 'West Bengal Higher Education',
          officialWebsite: site.url,
          admissionPortal: adm.valid ? adm.url : site.url,
          feesOrLoginPortal: fees.valid ? fees.url : site.url,
          verifiedDomain: site.domain,
          summary: item.summary || 'Official UG/PG admissions and student services portal.',
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const payload = {
      colleges,
      sources: extractOfficialGroundingSources(response, true).slice(0, 5),
      fetchedAt: new Date().toISOString(),
    };

    if (colleges.length > 0) {
      setCached(cacheKey, payload);
    }
    res.json(payload);
  } catch (err) {
    const { status, message } = getFriendlyError(err);
    res.status(status).json({ error: message });
  }
});

// 3. Live Latest Govt Jobs Hub
geminiRouter.post('/jobs', async (req: Request, res: Response) => {
  try {
    const category = typeof req.body?.category === 'string' ? req.body.category.trim().slice(0, 80) : 'All Live Jobs';
    const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 120) : '';
    const forceRefresh = Boolean(req.body?.forceRefresh);

    const cacheKey = `jobs:${category.toLowerCase()}:${query.toLowerCase()}`;
    if (!forceRefresh) {
      const cached = getCached<Record<string, unknown>>(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }
    }

    const ai = getAiClient();
    const prompt = `You are the Live Govt Jobs Hub for an Indian Cyber Café in West Bengal.
Using Google Search, find 6 active or recently announced Indian Central & West Bengal Government recruitment notifications for:
Category: "${category}"
Search Filter: "${query || 'latest active recruitment 2026 West Bengal India'}"

CRITICAL RULES:
- Return ONLY official recruitment/commission URLs (.gov.in, .nic.in, .org.in, wbbpe.org, ibps.in, sbi.co.in, ssc.gov.in, rrbcdg.gov.in, psc.wb.gov.in, prb.wb.gov.in).
- NEVER return aggregator websites (no sarkariresult, freejobalert, testbook, adda247, jagranjosh, etc.).
- Include realistic photo & signature KB specifications required for online form fill-up.
- Respond strictly as valid JSON:
{
  "jobs": [
    {
      "title": "Recruitment Post / Exam Name",
      "organization": "Official Board / Department",
      "category": "${category === 'All Live Jobs' ? 'SSC / Railway / WBPSC / WB Police / Teaching / Bank' : category}",
      "vacancies": "e.g., 1,250 Posts or Check Notification",
      "lastDate": "DD MMM YYYY or Ongoing",
      "qualification": "e.g., 10th Pass / Graduate / B.Ed",
      "photoSpec": "e.g., 20KB - 50KB (3.5x4.5 cm)",
      "signatureSpec": "e.g., 10KB - 20KB (3.5x1.5 cm)",
      "officialApplyUrl": "https://...",
      "summary": "Brief eligibility and application fee summary."
    }
  ]
}`;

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

    const parsed = parseJsonPayload<{ jobs?: RawJob[] }>(response.text);
    const rawJobs = Array.isArray(parsed?.jobs) ? parsed.jobs : [];

    const jobs = rawJobs
      .map((item, idx) => {
        const checked = sanitizeOfficialUrl(item.officialApplyUrl, { allowInstitutional: false });
        if (!checked.valid || !item.title) return null;

        return {
          id: `job-${idx}-${checked.domain}`,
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

    const payload = {
      jobs,
      sources: extractOfficialGroundingSources(response, false).slice(0, 5),
      fetchedAt: new Date().toISOString(),
    };

    if (jobs.length > 0) {
      setCached(cacheKey, payload);
    }
    res.json(payload);
  } catch (err) {
    const { status, message } = getFriendlyError(err);
    res.status(status).json({ error: message });
  }
});

// 4. Live New Govt Schemes, Cards & Services Auto-Finder
geminiRouter.post('/schemes', async (req: Request, res: Response) => {
  try {
    const scope = typeof req.body?.scope === 'string' ? req.body.scope.trim().slice(0, 60) : 'All';
    const query = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 120) : '';
    const forceRefresh = Boolean(req.body?.forceRefresh);

    const cacheKey = `schemes:${scope.toLowerCase()}:${query.toLowerCase()}`;
    if (!forceRefresh) {
      const cached = getCached<Record<string, unknown>>(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }
    }

    const ai = getAiClient();
    const prompt = `You are the Live New Govt Schemes, Cards & Services Finder for citizens in West Bengal, India.
Using Google Search, find 6 active or newly launched West Bengal State & Central Government welfare schemes, digital cards, or citizen portals matching:
Scope: "${scope}"
Search Query: "${query || 'new West Bengal and Central Government schemes citizen cards 2025 2026'}"

CRITICAL RULES:
- Return ONLY official government URLs (.gov.in, .nic.in, .org.in, krishakbandhu.net).
- NEVER return blogs, YouTube, news portals, or third-party sites.
- Respond strictly as valid JSON:
{
  "schemes": [
    {
      "name": "Scheme or Card Name",
      "department": "Ministry / WB Department",
      "scope": "West Bengal" | "Central Govt",
      "benefit": "Financial assistance / health / subsidy summary",
      "eligibility": "Who can apply",
      "documents": ["Aadhaar Card", "Bank Passbook", "Ration Card"],
      "officialApplyUrl": "https://..."
    }
  ]
}`;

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

    const parsed = parseJsonPayload<{ schemes?: RawScheme[] }>(response.text);
    const rawSchemes = Array.isArray(parsed?.schemes) ? parsed.schemes : [];

    const schemes = rawSchemes
      .map((item, idx) => {
        const checked = sanitizeOfficialUrl(item.officialApplyUrl, { allowInstitutional: false });
        if (!checked.valid || !item.name) return null;

        return {
          id: `sch-${idx}-${checked.domain}`,
          name: item.name,
          department: item.department || 'Government of India / West Bengal',
          scope: item.scope === 'Central Govt' ? 'Central Govt' : 'West Bengal',
          benefit: item.benefit || 'Direct benefit transfer / official digital card service.',
          eligibility: item.eligibility || 'Eligible Indian / West Bengal residents.',
          documents: Array.isArray(item.documents) ? item.documents.slice(0, 6) : ['Aadhaar Card', 'Mobile Number'],
          officialApplyUrl: checked.url,
          officialDomain: checked.domain,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const payload = {
      schemes,
      sources: extractOfficialGroundingSources(response, false).slice(0, 5),
      fetchedAt: new Date().toISOString(),
    };

    if (schemes.length > 0) {
      setCached(cacheKey, payload);
    }
    res.json(payload);
  } catch (err) {
    const { status, message } = getFriendlyError(err);
    res.status(status).json({ error: message });
  }
});

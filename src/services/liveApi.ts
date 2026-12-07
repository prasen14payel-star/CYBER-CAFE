import {
  CollegeItem,
  GovtJobItem,
  GovtSchemeItem,
  VerifiedLinkResponse,
} from '../types/portal';

export function isSafeHttpUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildGoogleSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query.trim())}`;
}

async function safePostJson<T>(
  endpoint: string,
  payload: Record<string, unknown>
): Promise<T | null> {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const rawText = await res.text();
    if (!rawText) return null;
    try {
      const parsed = JSON.parse(rawText) as T;
      if (!res.ok) return null;
      return parsed;
    } catch {
      // Never propagate raw JSON.parse syntax errors ("Unexpected token...") to UI
      return null;
    }
  } catch {
    return null;
  }
}

export async function verifyLiveLink(params: {
  serviceName: string;
  category: string;
  currentUrl: string;
  queryHint?: string;
  allowInstitutional?: boolean;
  forceRefresh?: boolean;
}): Promise<VerifiedLinkResponse & { fallbackSearchUrl?: string }> {
  const fallbackSearchUrl = buildGoogleSearchUrl(
    `${params.serviceName} ${params.queryHint || params.category} official portal`
  );

  const data = await safePostJson<VerifiedLinkResponse & { fallbackSearchUrl?: string }>(
    '/api/verify-link',
    params
  );

  if (data) {
    return {
      ...data,
      fallbackSearchUrl: data.fallbackSearchUrl || fallbackSearchUrl,
    };
  }

  return {
    verifiedUrl: isSafeHttpUrl(params.currentUrl) ? params.currentUrl : '',
    domain: isSafeHttpUrl(params.currentUrl)
      ? new URL(params.currentUrl).hostname.replace(/^www\./, '')
      : '',
    title: params.serviceName,
    summary: 'Live verification unavailable right now. Use the direct official link or Google Search below.',
    requiredDocuments: [],
    officialSources: [],
    status: 'fallback',
    fallbackSearchUrl,
    verifiedAt: new Date().toISOString(),
  };
}

export async function fetchLiveColleges(params: {
  query: string;
  city?: string;
  forceRefresh?: boolean;
}): Promise<{
  colleges: CollegeItem[];
  fallbackSearchUrl: string;
  fallbackMode: boolean;
  fetchedAt: string;
}> {
  const fallbackSearchUrl = buildGoogleSearchUrl(
    `${params.query} ${params.city || ''} college official website admission portal ac.in edu.in`
  );

  const data = await safePostJson<{
    colleges?: CollegeItem[];
    fallbackSearchUrl?: string;
    fallbackMode?: boolean;
    fetchedAt?: string;
  }>('/api/colleges', params);

  if (data) {
    return {
      colleges: Array.isArray(data.colleges) ? data.colleges : [],
      fallbackSearchUrl: data.fallbackSearchUrl || fallbackSearchUrl,
      fallbackMode: Boolean(data.fallbackMode) || !Array.isArray(data.colleges) || data.colleges.length === 0,
      fetchedAt: data.fetchedAt || new Date().toISOString(),
    };
  }

  return {
    colleges: [],
    fallbackSearchUrl,
    fallbackMode: true,
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchLiveJobs(params: {
  category: string;
  query?: string;
  forceRefresh?: boolean;
}): Promise<{
  jobs: GovtJobItem[];
  fallbackSearchUrl: string;
  fallbackMode: boolean;
  fetchedAt: string;
}> {
  const fallbackSearchUrl = buildGoogleSearchUrl(
    `${params.category} ${params.query || ''} official recruitment notification gov.in`
  );

  const data = await safePostJson<{
    jobs?: GovtJobItem[];
    fallbackSearchUrl?: string;
    fallbackMode?: boolean;
    fetchedAt?: string;
  }>('/api/jobs', params);

  if (data) {
    return {
      jobs: Array.isArray(data.jobs) ? data.jobs : [],
      fallbackSearchUrl: data.fallbackSearchUrl || fallbackSearchUrl,
      fallbackMode: Boolean(data.fallbackMode) || !Array.isArray(data.jobs) || data.jobs.length === 0,
      fetchedAt: data.fetchedAt || new Date().toISOString(),
    };
  }

  return {
    jobs: [],
    fallbackSearchUrl,
    fallbackMode: true,
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchLiveSchemes(params: {
  scope: string;
  query?: string;
  forceRefresh?: boolean;
}): Promise<{
  schemes: GovtSchemeItem[];
  fallbackSearchUrl: string;
  fallbackMode: boolean;
  fetchedAt: string;
}> {
  const fallbackSearchUrl = buildGoogleSearchUrl(
    `${params.scope} ${params.query || ''} West Bengal India government scheme official portal gov.in`
  );

  const data = await safePostJson<{
    schemes?: GovtSchemeItem[];
    fallbackSearchUrl?: string;
    fallbackMode?: boolean;
    fetchedAt?: string;
  }>('/api/schemes', params);

  if (data) {
    return {
      schemes: Array.isArray(data.schemes) ? data.schemes : [],
      fallbackSearchUrl: data.fallbackSearchUrl || fallbackSearchUrl,
      fallbackMode: Boolean(data.fallbackMode) || !Array.isArray(data.schemes) || data.schemes.length === 0,
      fetchedAt: data.fetchedAt || new Date().toISOString(),
    };
  }

  return {
    schemes: [],
    fallbackSearchUrl,
    fallbackMode: true,
    fetchedAt: new Date().toISOString(),
  };
}

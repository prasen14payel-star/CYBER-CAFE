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

export async function verifyLiveLink(params: {
  serviceName: string;
  category: string;
  currentUrl: string;
  queryHint?: string;
  allowInstitutional?: boolean;
  forceRefresh?: boolean;
}): Promise<VerifiedLinkResponse> {
  const res = await fetch('/api/verify-link', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Live verification failed.');
  }
  return data as VerifiedLinkResponse;
}

export async function fetchLiveColleges(params: {
  query: string;
  city?: string;
  forceRefresh?: boolean;
}): Promise<{ colleges: CollegeItem[]; fetchedAt: string }> {
  const res = await fetch('/api/colleges', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Failed to fetch live college portals.');
  }
  return {
    colleges: Array.isArray(data.colleges) ? data.colleges : [],
    fetchedAt: data.fetchedAt || new Date().toISOString(),
  };
}

export async function fetchLiveJobs(params: {
  category: string;
  query?: string;
  forceRefresh?: boolean;
}): Promise<{ jobs: GovtJobItem[]; fetchedAt: string }> {
  const res = await fetch('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Failed to fetch live govt jobs.');
  }
  return {
    jobs: Array.isArray(data.jobs) ? data.jobs : [],
    fetchedAt: data.fetchedAt || new Date().toISOString(),
  };
}

export async function fetchLiveSchemes(params: {
  scope: string;
  query?: string;
  forceRefresh?: boolean;
}): Promise<{ schemes: GovtSchemeItem[]; fetchedAt: string }> {
  const res = await fetch('/api/schemes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Failed to fetch live schemes.');
  }
  return {
    schemes: Array.isArray(data.schemes) ? data.schemes : [],
    fetchedAt: data.fetchedAt || new Date().toISOString(),
  };
}

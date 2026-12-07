const BLOCKED_AGGREGATOR_HOSTS = [
  'sarkariresult',
  'sarkariexam',
  'freejobalert',
  'testbook',
  'collegedunia',
  'shiksha',
  'careers360',
  'jagranjosh',
  'adda247',
  'byjus',
  'toppr',
  'ambitionbox',
  'fresherslive',
  'indgovtjobs',
  'recruitment.guru',
  'blogspot',
  'wordpress',
  'medium.com',
  'youtube.com',
  'youtu.be',
  'facebook.com',
  'instagram.com',
  'twitter.com',
  'x.com',
  't.me',
  'telegram.me',
  'quora.com',
  'reddit.com',
  'wikipedia.org',
  'glassdoor',
  'naukri.com',
  'indeed.com',
  'linkedin.com',
  'pinterest',
  'getmyuni',
  'zollege',
  'collegedekho',
  'justdial',
  'sulekha',
];

const OFFICIAL_TLD_PATTERNS = [
  /\.gov\.in$/i,
  /\.nic\.in$/i,
  /\.ac\.in$/i,
  /\.edu\.in$/i,
  /\.org\.in$/i,
  /\.res\.in$/i,
  /\.ernet\.in$/i,
  /\.gov$/i,
  /\.edu$/i,
];

const TRUSTED_OFFICIAL_DOMAINS = [
  'onlineservices.nsdl.com',
  'tin-nsdl.com',
  'protean-tinpan.com',
  'egov-nsdl.co.in',
  'utiitsl.com',
  'pan.utiitsl.com',
  'myutiitsl.com',
  'wbsedcl.in',
  'wbsedcl.co.in',
  'wbmdfcscholarship.in',
  'wbmdfcscholarship.org',
  'wbbpe.org',
  'wbbpeonline.com',
  'ibps.in',
  'ibpsonline.ibps.in',
  'sbi.co.in',
  'bankofbaroda.in',
  'pnbindia.in',
  'rbi.org.in',
  'aicte-india.org',
  'krishakbandhu.net',
  'wbcsconline.in',
  'wbprb.applythrunet.co.in',
  'prb.wb.gov.in',
  'sxccal.edu',
  'scottishchurch.ac.in',
  'loreto.in',
  'heritageit.edu',
  'iem.edu.in',
  'tict.edu.in',
  'technoindiauniversity.ac.in',
  'brainwareuniversity.ac.in',
  'adamasuniversity.ac.in',
  'jisuniversity.ac.in',
  'stxavierburdwan.edu.in',
  'nshm.com',
];

export interface SanitizedUrlResult {
  valid: boolean;
  url: string;
  domain: string;
  isOfficial: boolean;
}

export function sanitizeOfficialUrl(
  rawUrl: string | undefined | null,
  options: { allowInstitutional?: boolean } = {}
): SanitizedUrlResult {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { valid: false, url: '', domain: '', isOfficial: false };
  }

  let candidate = rawUrl.trim();
  if (!candidate) {
    return { valid: false, url: '', domain: '', isOfficial: false };
  }

  // Strip surrounding angle brackets or punctuation from markdown
  candidate = candidate.replace(/^[<("']+|[>)"'.,;]+$/g, '');

  if (!/^https?:\/\//i.test(candidate)) {
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(candidate) && !candidate.includes(':')) {
      candidate = `https://${candidate}`;
    } else {
      return { valid: false, url: '', domain: '', isOfficial: false };
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { valid: false, url: '', domain: '', isOfficial: false };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, url: '', domain: '', isOfficial: false };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');

  // Reject localhost / IP addresses
  if (
    host === 'localhost' ||
    /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
    host.includes(':')
  ) {
    return { valid: false, url: '', domain: host, isOfficial: false };
  }

  // Reject grounding redirect wrapper URLs from being displayed as direct official portal links
  if (host.includes('vertexaisearch.cloud.google.com') || host.includes('google.com')) {
    return { valid: false, url: '', domain: host, isOfficial: false };
  }

  // Reject known aggregators / unofficial blogs
  if (BLOCKED_AGGREGATOR_HOSTS.some((blocked) => host.includes(blocked))) {
    return { valid: false, url: '', domain: host, isOfficial: false };
  }

  const matchesOfficialTld = OFFICIAL_TLD_PATTERNS.some((re) => re.test(host));
  const matchesTrustedList = TRUSTED_OFFICIAL_DOMAINS.some(
    (trusted) => host === trusted || host.endsWith(`.${trusted}`)
  );

  // For colleges/institutions, .ac.in / .edu.in / .edu / .org.in / .gov.in are preferred,
  // and clean non-aggregator .org / .in college domains are allowed when explicitly marked institutional.
  const isOfficial =
    matchesOfficialTld ||
    matchesTrustedList ||
    Boolean(options.allowInstitutional && /\.(edu|org|in|co\.in)$/i.test(host));

  if (!isOfficial) {
    return { valid: false, url: '', domain: host, isOfficial: false };
  }

  return {
    valid: true,
    url: parsed.toString(),
    domain: host,
    isOfficial: true,
  };
}

export function extractUrlsFromText(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s"'<>)\]]+/gi) ?? [];
  return Array.from(new Set(matches));
}

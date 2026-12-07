import { useCallback, useEffect, useState } from 'react';
import { isSafeHttpUrl } from '../services/liveApi';

const STORAGE_KEY = 'jit_healed_links_v1';
const SYNC_EVENT = 'jit-healed-links-updated';

export interface HealedLinkRecord {
  url: string;
  domain: string;
  title?: string;
  summary?: string;
  healedAt: string;
}

type HealedLinksMap = Record<string, HealedLinkRecord>;

function readHealedLinksFromStorage(): HealedLinksMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};

    const clean: HealedLinksMap = {};
    for (const [key, val] of Object.entries(parsed)) {
      if (val && typeof val === 'object') {
        const rec = val as Partial<HealedLinkRecord>;
        if (typeof rec.url === 'string' && isSafeHttpUrl(rec.url)) {
          clean[key] = {
            url: rec.url,
            domain:
              typeof rec.domain === 'string' && rec.domain
                ? rec.domain
                : new URL(rec.url).hostname.replace(/^www\./, ''),
            title: typeof rec.title === 'string' ? rec.title : undefined,
            summary: typeof rec.summary === 'string' ? rec.summary : undefined,
            healedAt: typeof rec.healedAt === 'string' ? rec.healedAt : new Date().toISOString(),
          };
        }
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveHealedLink(id: string, record: HealedLinkRecord): void {
  if (typeof window === 'undefined' || !isSafeHttpUrl(record.url)) return;
  try {
    const current = readHealedLinksFromStorage();
    const next: HealedLinksMap = {
      ...current,
      [id]: {
        ...record,
        healedAt: record.healedAt || new Date().toISOString(),
      },
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function useHealedLinks() {
  const [healedMap, setHealedMap] = useState<HealedLinksMap>(() => readHealedLinksFromStorage());

  useEffect(() => {
    const sync = () => setHealedMap(readHealedLinksFromStorage());
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const setHealedLink = useCallback((id: string, record: HealedLinkRecord) => {
    saveHealedLink(id, record);
    setHealedMap(readHealedLinksFromStorage());
  }, []);

  return { healedMap, setHealedLink };
}

/**
 * Computes the 1-click Parent Official Government Domain Root fallback URL
 * so users are never trapped if a deep sub-path returns a 404.
 */
export function getParentOfficialRoot(urlStr: string): {
  rootUrl: string;
  rootLabel: string;
  hasDeepPath: boolean;
} | null {
  if (!isSafeHttpUrl(urlStr)) return null;
  try {
    const parsed = new URL(urlStr);
    const host = parsed.hostname.toLowerCase();
    const cleanHost = host.replace(/^www\./, '');

    // Map known sub-portals to their primary official root when helpful
    if (cleanHost === 'eportal.incometax.gov.in') {
      return {
        rootUrl: 'https://www.incometax.gov.in/',
        rootLabel: 'incometax.gov.in',
        hasDeepPath: true,
      };
    }

    const rootUrl = `${parsed.protocol}//${parsed.host}/`;
    const hasDeepPath =
      (parsed.pathname !== '/' && parsed.pathname.length > 1) ||
      Boolean(parsed.search) ||
      Boolean(parsed.hash);

    return {
      rootUrl,
      rootLabel: cleanHost,
      hasDeepPath,
    };
  } catch {
    return null;
  }
}

/**
 * Opens a verified URL immediately in a new tab using a safe anchor element.
 */
export function openVerifiedUrlInNewTab(url: string): void {
  if (typeof document === 'undefined' || !isSafeHttpUrl(url)) return;
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

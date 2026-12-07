import React, { useMemo, useState } from 'react';
import { Sparkles, Search, RefreshCw, ExternalLink, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { INITIAL_SCHEMES } from '../data/portalData';
import { GovtSchemeItem } from '../types/portal';
import {
  buildGoogleSearchUrl,
  fetchLiveSchemes,
  isSafeHttpUrl,
  verifyLiveLink,
} from '../services/liveApi';
import {
  getParentOfficialRoot,
  openVerifiedUrlInNewTab,
  useHealedLinks,
} from '../utils/healedLinksStore';

const SCOPES = ['All', 'West Bengal', 'Central Govt'] as const;

export const SchemesFinder: React.FC = () => {
  const { healedMap, setHealedLink } = useHealedLinks();
  const [scope, setScope] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [liveSchemes, setLiveSchemes] = useState<GovtSchemeItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [fallbackSearchUrl, setFallbackSearchUrl] = useState<string | null>(null);

  const displayedSchemes = useMemo(() => {
    const source = liveSchemes ?? INITIAL_SCHEMES;
    const q = query.trim().toLowerCase();
    return source.filter((s) => {
      const scopeMatch = scope === 'All' || s.scope === scope;
      const queryMatch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.benefit.toLowerCase().includes(q);
      return scopeMatch && queryMatch;
    });
  }, [liveSchemes, scope, query]);

  const loadSchemes = async (nextScope: string, searchText: string, forceRefresh = false) => {
    setLoading(true);
    setFallbackSearchUrl(null);
    const res = await fetchLiveSchemes({
      scope: nextScope,
      query: searchText,
      forceRefresh,
    });
    if (res.schemes.length > 0) {
      setLiveSchemes(res.schemes);
      setFallbackSearchUrl(null);
    } else {
      setLiveSchemes(null);
      setFallbackSearchUrl(res.fallbackSearchUrl);
    }
    setLoading(false);
  };

  const handleScopeChange = (nextScope: string) => {
    setScope(nextScope);
    if (nextScope === 'All' && !query.trim()) {
      setLiveSchemes(null);
      setFallbackSearchUrl(null);
      return;
    }
    loadSchemes(nextScope, query.trim(), false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadSchemes(scope, query.trim(), true);
  };

  const handleAutoHealScheme = async (scheme: GovtSchemeItem, currentActiveUrl: string) => {
    setVerifyingId(scheme.id);
    const res = await verifyLiveLink({
      serviceName: scheme.name,
      category: `${scheme.scope} Welfare Scheme`,
      currentUrl: currentActiveUrl,
      queryHint: `${scheme.name} ${scheme.department} official portal apply`,
      allowInstitutional: false,
      forceRefresh: true,
    });
    if (res.status === 'verified' && isSafeHttpUrl(res.verifiedUrl)) {
      setHealedLink(scheme.id, {
        url: res.verifiedUrl,
        domain: res.domain || scheme.officialDomain,
        title: res.title,
        summary: res.summary,
        healedAt: res.verifiedAt,
      });
      setLiveSchemes((prev) => {
        const base = prev ?? INITIAL_SCHEMES;
        return base.map((s) =>
          s.id === scheme.id
            ? {
                ...s,
                officialApplyUrl: res.verifiedUrl,
                officialDomain: res.domain || s.officialDomain,
              }
            : s
        );
      });
      openVerifiedUrlInNewTab(res.verifiedUrl);
    } else if (res.fallbackSearchUrl) {
      setFallbackSearchUrl(res.fallbackSearchUrl);
    }
    setVerifyingId(null);
  };

  return (
    <section id="schemes" className="py-12 sm:py-16 border-b border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-400">
              Auto-Finder · West Bengal &amp; Central Government Portals
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              New Govt Schemes, Cards &amp; Services
            </h2>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search scheme or welfare card..."
                aria-label="Search government schemes"
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              {loading ? 'Finding Live...' : 'Find Latest Schemes'}
            </button>
          </form>
        </div>

        <div className="flex items-center gap-2">
          {SCOPES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleScopeChange(s)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scope === s
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-emerald-500/50 hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {fallbackSearchUrl && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-900/75 px-4 py-3 text-sm">
            <span className="text-slate-300">
              Looking for a newly announced scheme portal?
            </span>
            <a
              href={fallbackSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
            >
              Open Direct Google Search for this Portal
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {loading
            ? Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="glass-surface h-52 rounded-2xl p-5 animate-pulse border border-slate-800"
                />
              ))
            : displayedSchemes.length === 0
            ? (
                <div className="md:col-span-2 glass-surface rounded-2xl p-6 text-center space-y-3">
                  <p className="text-sm text-slate-300">
                    No matching scheme in the quick directory. Open a live Google Search for &ldquo;{query || scope}&rdquo;.
                  </p>
                  <a
                    href={buildGoogleSearchUrl(`${scope} ${query} West Bengal government scheme gov.in`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    Open Direct Google Search for this Portal
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )
            : displayedSchemes.map((scheme) => {
                const healed = healedMap[scheme.id];
                const activeUrl =
                  healed && isSafeHttpUrl(healed.url) ? healed.url : scheme.officialApplyUrl;
                const activeDomain = healed?.domain || scheme.officialDomain;
                const parentFallback = getParentOfficialRoot(activeUrl);

                return (
                  <article
                    key={scheme.id}
                    className="glass-surface flex flex-col justify-between rounded-2xl p-5 space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-xs text-slate-400">
                          {scheme.scope} · {scheme.department}
                        </p>
                        {healed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                        ) : (
                          <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                        )}
                      </div>

                      <h3 className="font-display text-lg font-semibold text-white">
                        {scheme.name}
                      </h3>
                      <p className="text-sm text-slate-300">{scheme.benefit}</p>

                      <div className="space-y-1.5 border-t border-slate-800 pt-3 text-xs text-slate-400">
                        <p>
                          <strong className="font-medium text-slate-200">Eligibility:</strong>{' '}
                          {scheme.eligibility}
                        </p>
                        <p>
                          <strong className="font-medium text-slate-200">Documents:</strong>{' '}
                          {scheme.documents.join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
                      {isSafeHttpUrl(activeUrl) && (
                        <a
                          href={activeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
                        >
                          Open Direct Portal ({activeDomain})
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleAutoHealScheme(scheme, activeUrl)}
                        disabled={verifyingId === scheme.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400 hover:text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${
                            verifyingId === scheme.id ? 'animate-spin text-cyan-400' : ''
                          }`}
                          aria-hidden="true"
                        />
                        {verifyingId === scheme.id
                          ? 'Finding Latest URL...'
                          : 'Link Changed? Auto-Find Latest Official URL'}
                      </button>

                      {parentFallback && (
                        <a
                          href={parentFallback.rootUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-2 text-xs font-medium text-slate-300 hover:border-emerald-500/60 hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          Parent Root ({parentFallback.rootLabel})
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
        </div>
      </div>
    </section>
  );
};

import React, { useMemo, useState } from 'react';
import { Briefcase, Search, RefreshCw, ExternalLink, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { INITIAL_JOBS, JOB_CATEGORIES } from '../data/portalData';
import { GovtJobItem } from '../types/portal';
import {
  buildGoogleSearchUrl,
  fetchLiveJobs,
  isSafeHttpUrl,
  verifyLiveLink,
} from '../services/liveApi';
import {
  getParentOfficialRoot,
  openVerifiedUrlInNewTab,
  useHealedLinks,
} from '../utils/healedLinksStore';

export const GovtJobsHub: React.FC = () => {
  const { healedMap, setHealedLink } = useHealedLinks();
  const [activeCategory, setActiveCategory] = useState<string>('All Live Jobs');
  const [searchQuery, setSearchQuery] = useState('');
  const [liveJobs, setLiveJobs] = useState<GovtJobItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [fallbackSearchUrl, setFallbackSearchUrl] = useState<string | null>(null);

  const displayedJobs = useMemo(() => {
    const source = liveJobs ?? INITIAL_JOBS;
    const q = searchQuery.trim().toLowerCase();
    return source.filter((job) => {
      const catMatch =
        activeCategory === 'All Live Jobs' ||
        job.category.toLowerCase().includes(activeCategory.toLowerCase());
      const queryMatch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.organization.toLowerCase().includes(q) ||
        job.category.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [liveJobs, activeCategory, searchQuery]);

  const loadLiveJobs = async (category: string, query: string, forceRefresh = false) => {
    setLoading(true);
    setFallbackSearchUrl(null);
    const res = await fetchLiveJobs({ category, query, forceRefresh });
    if (res.jobs.length > 0) {
      setLiveJobs(res.jobs);
      setFallbackSearchUrl(null);
    } else {
      setLiveJobs(null);
      setFallbackSearchUrl(res.fallbackSearchUrl);
    }
    setLoading(false);
  };

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    if (cat === 'All Live Jobs' && !searchQuery.trim()) {
      setLiveJobs(null);
      setFallbackSearchUrl(null);
      return;
    }
    loadLiveJobs(cat, searchQuery.trim(), false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadLiveJobs(activeCategory, searchQuery.trim(), true);
  };

  const handleAutoHealJob = async (job: GovtJobItem, currentActiveUrl: string) => {
    setVerifyingId(job.id);
    const res = await verifyLiveLink({
      serviceName: `${job.title} (${job.organization})`,
      category: job.category,
      currentUrl: currentActiveUrl,
      queryHint: `${job.organization} ${job.title} official apply online notification`,
      allowInstitutional: false,
      forceRefresh: true,
    });
    if (res.status === 'verified' && isSafeHttpUrl(res.verifiedUrl)) {
      setHealedLink(job.id, {
        url: res.verifiedUrl,
        domain: res.domain || job.officialDomain,
        title: res.title,
        summary: res.summary,
        healedAt: res.verifiedAt,
      });
      setLiveJobs((prev) => {
        const base = prev ?? INITIAL_JOBS;
        return base.map((j) =>
          j.id === job.id
            ? {
                ...j,
                officialApplyUrl: res.verifiedUrl,
                officialDomain: res.domain || j.officialDomain,
                summary: res.summary || j.summary,
              }
            : j
        );
      });
      openVerifiedUrlInNewTab(res.verifiedUrl);
    } else if (res.fallbackSearchUrl) {
      setFallbackSearchUrl(res.fallbackSearchUrl);
    }
    setVerifyingId(null);
  };

  return (
    <section id="govt-jobs" className="py-12 sm:py-16 border-b border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              Live Latest Govt Jobs Hub · Form Photo &amp; Signature KB Specs Included
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              Active Government Recruitments &amp; Exam Portals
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
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search exam, post, or board..."
                aria-label="Search government jobs"
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              {loading ? 'Fetching Live...' : 'Fetch Live Vacancies'}
            </button>
          </form>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {JOB_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-cyan-500/50 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {fallbackSearchUrl && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-900/75 px-4 py-3 text-sm">
            <span className="text-slate-300">
              Showing official recruitment boards. Need real-time notification search?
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

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="glass-surface h-64 rounded-2xl p-5 animate-pulse border border-slate-800"
                />
              ))
            : displayedJobs.length === 0
            ? (
                <div className="md:col-span-2 lg:col-span-3 glass-surface rounded-2xl p-6 text-center space-y-3">
                  <p className="text-sm text-slate-300">
                    No matching job board in the quick directory. Open a live Google Search for &ldquo;{searchQuery || activeCategory}&rdquo;.
                  </p>
                  <a
                    href={buildGoogleSearchUrl(`${activeCategory} ${searchQuery} official recruitment gov.in`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    Open Direct Google Search for this Portal
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )
            : displayedJobs.map((job) => {
                const healed = healedMap[job.id];
                const activeUrl =
                  healed && isSafeHttpUrl(healed.url) ? healed.url : job.officialApplyUrl;
                const activeDomain = healed?.domain || job.officialDomain;
                const parentFallback = getParentOfficialRoot(activeUrl);

                return (
                  <article
                    key={job.id}
                    className="glass-surface flex flex-col justify-between rounded-2xl p-5 space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-xs text-slate-400">
                          {job.category} · <span className="text-emerald-400">{activeDomain}</span>
                        </p>
                        {healed ? (
                          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 shrink-0" aria-hidden="true" />
                        ) : (
                          <Briefcase className="h-4.5 w-4.5 text-cyan-400 shrink-0" aria-hidden="true" />
                        )}
                      </div>

                      <div>
                        <h3 className="font-display text-lg font-semibold text-white leading-snug">
                          {job.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-cyan-300">{job.organization}</p>
                      </div>

                      <p className="text-sm text-slate-300 leading-relaxed">{job.summary}</p>

                      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-slate-800 pt-3 text-xs">
                        <div>
                          <dt className="text-slate-500">Vacancies</dt>
                          <dd className="font-medium text-slate-200 tabular-nums">{job.vacancies}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Last Date</dt>
                          <dd className="font-medium text-amber-300 tabular-nums">{job.lastDate}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Photo Size</dt>
                          <dd className="font-mono text-slate-200">{job.photoSpec}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Signature Size</dt>
                          <dd className="font-mono text-slate-200">{job.signatureSpec}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="space-y-2 border-t border-slate-800 pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {isSafeHttpUrl(activeUrl) && (
                          <a
                            href={activeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0"
                          >
                            Open Direct Portal
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}

                        {parentFallback && (
                          <a
                            href={parentFallback.rootUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-2 text-xs font-medium text-slate-300 hover:border-emerald-500/60 hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0"
                          >
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            Parent Root
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAutoHealJob(job, activeUrl)}
                        disabled={verifyingId === job.id}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400 hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${
                            verifyingId === job.id ? 'animate-spin text-cyan-400' : ''
                          }`}
                          aria-hidden="true"
                        />
                        {verifyingId === job.id
                          ? 'Finding Latest Official URL...'
                          : 'Link Changed? Auto-Find Latest Official URL'}
                      </button>
                    </div>
                  </article>
                );
              })}
        </div>
      </div>
    </section>
  );
};

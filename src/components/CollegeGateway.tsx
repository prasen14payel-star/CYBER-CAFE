import React, { useMemo, useState } from 'react';
import {
  GraduationCap,
  Search,
  RefreshCw,
  ExternalLink,
  Globe,
  BookOpen,
  Wallet,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { INITIAL_COLLEGES } from '../data/portalData';
import { CollegeItem } from '../types/portal';
import {
  buildGoogleSearchUrl,
  fetchLiveColleges,
  isSafeHttpUrl,
  verifyLiveLink,
} from '../services/liveApi';
import {
  getParentOfficialRoot,
  openVerifiedUrlInNewTab,
  useHealedLinks,
} from '../utils/healedLinksStore';

const QUICK_CITIES = ['Barasat', 'Krishnanagar', 'Kolkata', 'Burdwan', 'Kalyani'];

export const CollegeGateway: React.FC = () => {
  const { healedMap, setHealedLink } = useHealedLinks();
  const [query, setQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [liveColleges, setLiveColleges] = useState<CollegeItem[]>([]);
  const [activeCollegeId, setActiveCollegeId] = useState<string>(INITIAL_COLLEGES[0].id);
  const [loading, setLoading] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [fallbackSearchUrl, setFallbackSearchUrl] = useState<string | null>(null);

  const filteredOffline = useMemo(() => {
    const q = query.trim().toLowerCase();
    const c = selectedCity.trim().toLowerCase();

    return INITIAL_COLLEGES.filter((col) => {
      const matchesCity =
        !c || col.city.toLowerCase().includes(c) || col.name.toLowerCase().includes(c);
      const matchesQuery =
        !q ||
        col.name.toLowerCase().includes(q) ||
        col.city.toLowerCase().includes(q) ||
        col.affiliatedTo.toLowerCase().includes(q) ||
        col.type.toLowerCase().includes(q) ||
        col.verifiedDomain.toLowerCase().includes(q);
      return matchesCity && matchesQuery;
    });
  }, [query, selectedCity]);

  const displayedColleges = useMemo(() => {
    const merged: CollegeItem[] = [];
    const seen = new Set<string>();

    for (const col of [...liveColleges, ...filteredOffline]) {
      const key = `${col.name.toLowerCase()}-${col.verifiedDomain.toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(col);
      }
    }
    return merged;
  }, [liveColleges, filteredOffline]);

  const runLiveSearch = async (searchText: string, cityText: string, forceRefresh = false) => {
    setLoading(true);
    setFallbackSearchUrl(null);
    const res = await fetchLiveColleges({
      query: searchText,
      city: cityText,
      forceRefresh,
    });
    if (res.colleges.length > 0) {
      setLiveColleges(res.colleges);
      setActiveCollegeId(res.colleges[0].id);
      setFallbackSearchUrl(null);
    } else {
      setLiveColleges([]);
      setFallbackSearchUrl(res.fallbackSearchUrl);
      if (filteredOffline.length > 0) {
        setActiveCollegeId(filteredOffline[0].id);
      }
    }
    setLoading(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLiveSearch(query.trim(), selectedCity, true);
  };

  const handleCityClick = (city: string) => {
    const nextCity = selectedCity === city ? '' : city;
    setSelectedCity(nextCity);
    if (!nextCity && !query.trim()) {
      setLiveColleges([]);
      setFallbackSearchUrl(null);
      setActiveCollegeId(INITIAL_COLLEGES[0].id);
      return;
    }
    runLiveSearch(query.trim(), nextCity, false);
  };

  const handleAutoHealCollege = async (college: CollegeItem, currentUrl: string) => {
    setVerifyingId(college.id);
    const res = await verifyLiveLink({
      serviceName: `${college.name} (${college.city}) Official Website & Admission Portal`,
      category: 'Higher Education College Portal',
      currentUrl,
      queryHint: `${college.name} ${college.city} official website admission portal ac.in edu.in`,
      allowInstitutional: true,
      forceRefresh: true,
    });
    if (res.status === 'verified' && isSafeHttpUrl(res.verifiedUrl)) {
      setHealedLink(college.id, {
        url: res.verifiedUrl,
        domain: res.domain || college.verifiedDomain,
        title: res.title,
        summary: res.summary,
        healedAt: res.verifiedAt,
      });
      setLiveColleges((prev) => {
        const exists = prev.some((c) => c.id === college.id);
        const updated: CollegeItem = {
          ...college,
          officialWebsite: res.verifiedUrl,
          verifiedDomain: res.domain || college.verifiedDomain,
          summary: res.summary || college.summary,
        };
        return exists
          ? prev.map((c) => (c.id === college.id ? updated : c))
          : [updated, ...prev];
      });
      openVerifiedUrlInNewTab(res.verifiedUrl);
    } else if (res.fallbackSearchUrl) {
      setFallbackSearchUrl(res.fallbackSearchUrl);
    }
    setVerifyingId(null);
  };

  const selectedCollege =
    displayedColleges.find((c) => c.id === activeCollegeId) ?? displayedColleges[0] ?? null;

  const selectedHealed = selectedCollege ? healedMap[selectedCollege.id] : undefined;
  const selectedWebsiteUrl = selectedCollege
    ? selectedHealed && isSafeHttpUrl(selectedHealed.url)
      ? selectedHealed.url
      : selectedCollege.officialWebsite
    : '';
  const selectedDomain = selectedCollege
    ? selectedHealed?.domain || selectedCollege.verifiedDomain
    : '';
  const selectedParentRoot = getParentOfficialRoot(selectedWebsiteUrl);

  const directSearchHref =
    fallbackSearchUrl ||
    buildGoogleSearchUrl(
      `${[query.trim(), selectedCity].filter(Boolean).join(' ') || 'West Bengal'} college official website admission fees portal`
    );

  return (
    <section id="colleges" className="py-12 sm:py-16 border-b border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-400">
              Live College &amp; Admission Direct Gateway · Built-in WB Directory + Auto-Heal
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              West Bengal Colleges &amp; University Portals
            </h2>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-80">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (!e.target.value.trim() && !selectedCity) {
                    setLiveColleges([]);
                    setFallbackSearchUrl(null);
                  }
                }}
                placeholder="Type college or city (e.g. barasat college, makaut, cu)..."
                aria-label="Search college by name or city"
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              {loading ? 'Searching...' : 'Search Live Portals'}
            </button>
          </form>
        </div>

        {/* City Segmented Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">Quick Cities:</span>
            {QUICK_CITIES.map((city) => {
              const active = selectedCity === city;
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => handleCityClick(city)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-cyan-500 text-slate-950'
                      : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-cyan-500/50 hover:text-white'
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-slate-400 tabular-nums">
            Showing {displayedColleges.length} institution{displayedColleges.length === 1 ? '' : 's'}
          </span>
        </div>

        {fallbackSearchUrl && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-900/75 px-4 py-3 text-sm">
            <span className="text-slate-300">
              Need an unlisted local college or direct admission notice?
            </span>
            <a
              href={directSearchHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
            >
              Open Direct Google Search for this Portal
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}

        {/* Master-Detail College Browser */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* College List with Direct-Entry Action Links */}
          <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2">
            {displayedColleges.length === 0 ? (
              <div className="sm:col-span-2 glass-surface rounded-2xl p-6 text-center space-y-3">
                <p className="text-sm text-slate-300">
                  No offline directory entry matched &ldquo;{query}&rdquo;. Click Search Live Portals or open Google Search directly.
                </p>
                <a
                  href={directSearchHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
                >
                  Open Direct Google Search for this Portal
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            ) : (
              displayedColleges.map((college) => {
                const isSelected = selectedCollege?.id === college.id;
                const healed = healedMap[college.id];
                const siteUrl =
                  healed && isSafeHttpUrl(healed.url) ? healed.url : college.officialWebsite;
                const siteDomain = healed?.domain || college.verifiedDomain;

                return (
                  <div
                    key={college.id}
                    onClick={() => setActiveCollegeId(college.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveCollegeId(college.id);
                      }
                    }}
                    className={`glass-surface rounded-xl p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isSelected ? 'border-cyan-400 bg-slate-900/95' : 'hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <p className="text-xs text-slate-400">
                        {college.city} · {college.type}
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-white line-clamp-2">
                        {college.name}
                      </h3>
                      <p className="mt-1 text-xs font-mono text-emerald-400 truncate">
                        {siteDomain}
                      </p>
                    </div>

                    <div
                      className="flex flex-wrap items-center gap-1.5 border-t border-slate-800/80 pt-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isSafeHttpUrl(siteUrl) && (
                        <a
                          href={siteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 transition-colors whitespace-nowrap"
                        >
                          Official Website
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                      {isSafeHttpUrl(college.admissionPortal) && (
                        <a
                          href={college.admissionPortal}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition-colors whitespace-nowrap"
                        >
                          Admission Portal
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                      {isSafeHttpUrl(college.feesOrLoginPortal) && (
                        <a
                          href={college.feesOrLoginPortal}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-sky-300 hover:bg-sky-500 hover:text-slate-950 transition-colors whitespace-nowrap"
                        >
                          Fees / Login
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Selected College Direct Official Links Panel */}
          {selectedCollege && (
            <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-5 lg:sticky lg:top-20">
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-medium text-cyan-400">
                      {selectedCollege.city} · {selectedCollege.type}
                    </p>
                    {selectedHealed && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Auto-Healed
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 font-display text-xl font-bold text-white">
                    {selectedCollege.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Affiliated: {selectedCollege.affiliatedTo}
                  </p>
                </div>
                <GraduationCap className="h-6 w-6 text-cyan-400 shrink-0" aria-hidden="true" />
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">{selectedCollege.summary}</p>

              <div className="space-y-2.5">
                {isSafeHttpUrl(selectedWebsiteUrl) && (
                  <a
                    href={selectedWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Globe className="h-4 w-4" aria-hidden="true" />
                      Open Direct Portal ({selectedDomain})
                    </span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                {isSafeHttpUrl(selectedCollege.admissionPortal) && (
                  <a
                    href={selectedCollege.admissionPortal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm font-medium text-white hover:border-emerald-400 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <BookOpen className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      Admission Portal
                    </span>
                    <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </a>
                )}

                {isSafeHttpUrl(selectedCollege.feesOrLoginPortal) && (
                  <a
                    href={selectedCollege.feesOrLoginPortal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm font-medium text-white hover:border-sky-400 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Wallet className="h-4 w-4 text-sky-400" aria-hidden="true" />
                      Fees Payment / Student Portal
                    </span>
                    <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleAutoHealCollege(selectedCollege, selectedWebsiteUrl)}
                  disabled={verifyingId === selectedCollege.id}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400 hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      verifyingId === selectedCollege.id ? 'animate-spin text-cyan-400' : ''
                    }`}
                    aria-hidden="true"
                  />
                  {verifyingId === selectedCollege.id
                    ? 'Finding Latest Official URL...'
                    : 'Link Changed? Auto-Find Latest Official URL'}
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  {selectedParentRoot && (
                    <a
                      href={selectedParentRoot.rootUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Parent Official Root ({selectedParentRoot.rootLabel})
                    </a>
                  )}
                  <a
                    href={buildGoogleSearchUrl(`${selectedCollege.name} ${selectedCollege.city} admission official portal`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-cyan-300 inline-flex items-center gap-1"
                  >
                    Google Search
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

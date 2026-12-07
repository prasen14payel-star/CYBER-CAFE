import React, { useState } from 'react';
import {
  GraduationCap,
  Search,
  RefreshCw,
  ExternalLink,
  Globe,
  BookOpen,
  Wallet,
} from 'lucide-react';
import { INITIAL_COLLEGES } from '../data/portalData';
import { CollegeItem } from '../types/portal';
import { fetchLiveColleges, isSafeHttpUrl, verifyLiveLink } from '../services/liveApi';

const QUICK_CITIES = ['Barasat', 'Krishnanagar', 'Kolkata', 'Burdwan', 'Kalyani'];

export const CollegeGateway: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [colleges, setColleges] = useState<CollegeItem[]>(INITIAL_COLLEGES);
  const [activeCollegeId, setActiveCollegeId] = useState<string>(INITIAL_COLLEGES[0].id);
  const [loading, setLoading] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async (searchText: string, cityText: string, forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchLiveColleges({
        query: searchText,
        city: cityText,
        forceRefresh,
      });
      if (res.colleges.length > 0) {
        setColleges(res.colleges);
        setActiveCollegeId(res.colleges[0].id);
      } else {
        setError('No official .ac.in / .edu.in college portals matched that query. Try a nearby city or full college name.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch colleges.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query.trim(), selectedCity, true);
  };

  const handleCityClick = (city: string) => {
    const nextCity = selectedCity === city ? '' : city;
    setSelectedCity(nextCity);
    runSearch(query.trim(), nextCity, false);
  };

  const handleVerifyCollege = async (college: CollegeItem) => {
    setVerifyingId(college.id);
    setError(null);
    try {
      const res = await verifyLiveLink({
        serviceName: `${college.name} (${college.city}) Official Website & Admission Portal`,
        category: 'Higher Education College Portal',
        currentUrl: college.officialWebsite,
        queryHint: `${college.name} ${college.city} official website admission portal ac.in edu.in`,
        allowInstitutional: true,
        forceRefresh: true,
      });
      if (isSafeHttpUrl(res.verifiedUrl)) {
        setColleges((prev) =>
          prev.map((c) =>
            c.id === college.id
              ? {
                  ...c,
                  officialWebsite: res.verifiedUrl,
                  verifiedDomain: res.domain || c.verifiedDomain,
                  summary: res.summary || c.summary,
                }
              : c
          )
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify college link.');
    } finally {
      setVerifyingId(null);
    }
  };

  const selectedCollege = colleges.find((c) => c.id === activeCollegeId) ?? colleges[0];

  return (
    <section id="colleges" className="py-12 sm:py-16 border-b border-slate-800/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-400">
              Live College &amp; Admission Direct Gateway · Google Search Grounded
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              West Bengal Colleges &amp; University Portals
            </h2>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search college or city..."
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

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* Master-Detail College Browser */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* College List */}
          <div className="lg:col-span-7 grid gap-3 sm:grid-cols-2">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="glass-surface h-32 rounded-xl p-4 animate-pulse border border-slate-800"
                  />
                ))
              : colleges.map((college) => {
                  const isSelected = selectedCollege?.id === college.id;
                  return (
                    <button
                      key={college.id}
                      type="button"
                      onClick={() => setActiveCollegeId(college.id)}
                      className={`glass-surface rounded-xl p-4 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-cyan-400 bg-slate-900/95'
                          : 'hover:border-slate-600'
                      }`}
                    >
                      <p className="text-xs text-slate-400">
                        {college.city} · {college.type}
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-white line-clamp-2">
                        {college.name}
                      </h3>
                      <p className="mt-1.5 text-xs font-mono text-emerald-400 truncate">
                        {college.verifiedDomain}
                      </p>
                    </button>
                  );
                })}
          </div>

          {/* Selected College Direct Official Links Panel */}
          {selectedCollege && (
            <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <p className="text-xs font-medium text-cyan-400">
                    {selectedCollege.city} · {selectedCollege.type}
                  </p>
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
                {isSafeHttpUrl(selectedCollege.officialWebsite) && (
                  <a
                    href={selectedCollege.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm font-medium text-white hover:border-cyan-400 transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Globe className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                      Official Website ({selectedCollege.verifiedDomain})
                    </span>
                    <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden="true" />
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
                      Latest Admission Portal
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
                      Online Fees Payment / Student Login
                    </span>
                    <ExternalLink className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  Domain verified (.ac.in / .edu.in / .gov.in)
                </span>
                <button
                  type="button"
                  onClick={() => handleVerifyCollege(selectedCollege)}
                  disabled={verifyingId === selectedCollege.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400 hover:text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${
                      verifyingId === selectedCollege.id ? 'animate-spin text-cyan-400' : ''
                    }`}
                    aria-hidden="true"
                  />
                  {verifyingId === selectedCollege.id
                    ? 'Verifying...'
                    : 'Verify / Refresh Live Link'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

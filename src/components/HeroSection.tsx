import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  IndianRupee,
  MessageSquareShare,
  Clock,
  ExternalLink,
  RefreshCw,
  ArrowRight,
  X,
  ShieldCheck,
} from 'lucide-react';
import {
  CAFE_CONTACT,
  INITIAL_COLLEGES,
  INITIAL_JOBS,
  INITIAL_SCHEMES,
  SERVICE_CATEGORIES,
} from '../data/portalData';
import { ServiceCategory, ServiceTask, SmartToolId, VerifiedLinkResponse } from '../types/portal';
import { buildGoogleSearchUrl, isSafeHttpUrl, verifyLiveLink } from '../services/liveApi';
import {
  getParentOfficialRoot,
  openVerifiedUrlInNewTab,
  useHealedLinks,
} from '../utils/healedLinksStore';

interface HeroSectionProps {
  onOpenRateCard: () => void;
  onOpenWhatsApp: () => void;
  onSelectCategory: (category: ServiceCategory) => void;
  onSelectTool: (toolId: SmartToolId) => void;
}

const TOOL_INDEX: { id: SmartToolId; name: string; desc: string }[] = [
  { id: 'photo-resizer', name: 'Photo Resizer & KB Compressor', desc: '3.5x4.5 cm, 20KB-50KB / 50KB-100KB' },
  { id: 'signature-crop', name: 'Signature Crop & Resizer', desc: 'White BG boost, 3.5x1.5 cm, 10KB-20KB' },
  { id: 'passport-sheet', name: 'Passport Photo Sheet Maker', desc: 'A4 / 4x6 print sheet with 6, 8, 12, 30 copies' },
  { id: 'img-to-pdf', name: 'Image to Multi-Page PDF Maker', desc: 'Convert JPG/PNG documents to PDF' },
  { id: 'pdf-compressor', name: 'PDF Size Reducer / Compressor', desc: 'Target <100KB, <200KB, <500KB' },
  { id: 'pdf-merge-split', name: 'PDF Merge & Split', desc: 'Combine or extract specific PDF pages' },
  { id: 'id-card-merger', name: 'ID Card Front-Back Print Merger', desc: 'Aadhaar, Voter, PAN print sheet' },
  { id: 'age-biodata', name: 'Age Calculator & Bio-Data PDF Maker', desc: 'Cutoff date age & instant resume PDF' },
  { id: 'bg-remove', name: 'JIT Background Remove', desc: 'Instant AI photo background remover' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenRateCard,
  onOpenWhatsApp,
  onSelectCategory,
  onSelectTool,
}) => {
  const { healedMap, setHealedLink } = useHealedLinks();
  const [now, setNow] = useState<Date>(() => new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [aiVerifying, setAiVerifying] = useState(false);
  const [aiResult, setAiResult] = useState<
    (VerifiedLinkResponse & { fallbackSearchUrl?: string }) | null
  >(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const formattedTime = useMemo(
    () =>
      now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }),
    [now]
  );

  const formattedDate = useMemo(
    () =>
      now.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    [now]
  );

  const localMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const tasks: { category: ServiceCategory; task: ServiceTask }[] = [];
    for (const cat of SERVICE_CATEGORIES) {
      for (const task of cat.tasks) {
        if (
          task.title.toLowerCase().includes(q) ||
          task.description.toLowerCase().includes(q) ||
          cat.title.toLowerCase().includes(q)
        ) {
          tasks.push({ category: cat, task });
        }
      }
    }

    const colleges = INITIAL_COLLEGES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.affiliatedTo.toLowerCase().includes(q)
    );

    const jobs = INITIAL_JOBS.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.organization.toLowerCase().includes(q) ||
        j.category.toLowerCase().includes(q)
    );

    const schemes = INITIAL_SCHEMES.filter(
      (s) => s.name.toLowerCase().includes(q) || s.department.toLowerCase().includes(q)
    );

    const tools = TOOL_INDEX.filter(
      (t) => t.name.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q)
    );

    return { tasks, colleges, jobs, schemes, tools };
  }, [searchQuery]);

  const handleLiveVerifySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setAiVerifying(true);
    setAiResult(null);
    const res = await verifyLiveLink({
      serviceName: q,
      category: 'Global Citizen Portal Search',
      currentUrl: '',
      queryHint: `${q} official government or university portal India West Bengal`,
      allowInstitutional: true,
      forceRefresh: true,
    });
    setAiResult(res);
    if (res.status === 'verified' && isSafeHttpUrl(res.verifiedUrl)) {
      setHealedLink(`search:${q.toLowerCase()}`, {
        url: res.verifiedUrl,
        domain: res.domain,
        title: res.title,
        summary: res.summary,
        healedAt: res.verifiedAt,
      });
      openVerifiedUrlInNewTab(res.verifiedUrl);
    }
    setAiVerifying(false);
  };

  const directGoogleFallback = buildGoogleSearchUrl(`${searchQuery.trim()} official portal India`);
  const aiParentFallback = aiResult?.verifiedUrl
    ? getParentOfficialRoot(aiResult.verifiedUrl)
    : null;

  return (
    <section id="top" className="relative border-b border-slate-800/80 pt-10 pb-12 sm:pt-14 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Hero Column */}
          <div className="lg:col-span-8 space-y-5">
            <div className="space-y-2">
              <p className="text-sm font-medium text-cyan-400">
                {CAFE_CONTACT.subtitle}
              </p>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-[1.12]">
                {CAFE_CONTACT.brandName}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-300">
              <span>{CAFE_CONTACT.location}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-mono tabular-nums text-slate-200">
                Phone &amp; WhatsApp: {CAFE_CONTACT.phone}
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <a
                href={`mailto:${CAFE_CONTACT.email}`}
                className="text-cyan-300 hover:text-cyan-200 transition-colors"
              >
                {CAFE_CONTACT.email}
              </a>
            </div>

            {/* Global Search Bar + Live AI Grounding Lookup */}
            <form onSubmit={handleLiveVerifySearch} className="relative pt-1">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      if (!e.target.value.trim()) {
                        setAiResult(null);
                      }
                    }}
                    placeholder="Search Voter, Aadhaar, PAN, Banglarbhumi, College, Govt Job, or Smart Tool..."
                    aria-label="Global portal search"
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 py-3 pl-10 pr-10 text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setAiResult(null);
                      }}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={!searchQuery.trim() || aiVerifying}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${aiVerifying ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  {aiVerifying ? 'Finding Official URL...' : 'Auto-Find Official URL'}
                </button>
              </div>
            </form>

            {/* Live AI Grounded Search Result or Clean Google Search Fallback */}
            {aiResult && (
              <div className="glass-surface rounded-xl p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-emerald-400">
                      {aiResult.status === 'verified'
                        ? `Live Search Verified · ${aiResult.domain || 'Official Portal'}`
                        : 'Direct Search Helper'}
                    </p>
                    <h3 className="font-display text-base font-semibold text-white">
                      {aiResult.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isSafeHttpUrl(aiResult.verifiedUrl) ? (
                      <>
                        <a
                          href={aiResult.verifiedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0"
                        >
                          Open Direct Portal
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        {aiParentFallback && (
                          <a
                            href={aiParentFallback.rootUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-emerald-400 whitespace-nowrap shrink-0"
                          >
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            Parent Root
                          </a>
                        )}
                      </>
                    ) : (
                      <a
                        href={aiResult.fallbackSearchUrl || directGoogleFallback}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
                      >
                        Open Direct Google Search for this Portal
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
                <p className="text-sm text-slate-300">{aiResult.summary}</p>
                {aiResult.requiredDocuments.length > 0 && (
                  <p className="text-xs text-slate-400">
                    Documents: {aiResult.requiredDocuments.join(' · ')}
                  </p>
                )}
              </div>
            )}

            {/* Instant Local Filter Results (reflecting auto-healed links from localStorage) */}
            {localMatches && (
              <div className="glass-surface rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    Instant Matches ({localMatches.tasks.length} services · {localMatches.colleges.length}{' '}
                    colleges · {localMatches.tools.length} tools · {localMatches.jobs.length} jobs)
                  </span>
                  <a
                    href={directGoogleFallback}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1"
                  >
                    Open Direct Google Search for this Portal
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                {localMatches.tasks.length === 0 &&
                localMatches.tools.length === 0 &&
                localMatches.colleges.length === 0 &&
                localMatches.jobs.length === 0 &&
                localMatches.schemes.length === 0 ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-slate-300">
                      Click &ldquo;Auto-Find Official URL&rdquo; or open a direct Google Search for &ldquo;{searchQuery.trim()}&rdquo;.
                    </p>
                    <a
                      href={directGoogleFallback}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-cyan-300 hover:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      Open Direct Google Search for this Portal
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {localMatches.tasks.slice(0, 4).map(({ category, task }) => {
                      const healed = healedMap[task.id];
                      const activeUrl =
                        healed && isSafeHttpUrl(healed.url) ? healed.url : task.officialUrl;
                      const activeDomain = healed?.domain || task.officialDomain;
                      return (
                        <a
                          key={task.id}
                          href={activeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-left hover:border-cyan-500/50 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">{task.title}</p>
                            <p className="truncate text-xs text-cyan-400">
                              {category.title} · {activeDomain}
                            </p>
                          </div>
                          <ExternalLink className="h-4 w-4 text-cyan-400 shrink-0" />
                        </a>
                      );
                    })}

                    {localMatches.colleges.slice(0, 4).map((college) => {
                      const healed = healedMap[college.id];
                      const activeUrl =
                        healed && isSafeHttpUrl(healed.url)
                          ? healed.url
                          : college.officialWebsite;
                      const activeDomain = healed?.domain || college.verifiedDomain;
                      return (
                        <a
                          key={college.id}
                          href={activeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-left hover:border-emerald-500/50 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">{college.name}</p>
                            <p className="truncate text-xs text-emerald-400">
                              {college.city} · {activeDomain}
                            </p>
                          </div>
                          <ExternalLink className="h-4 w-4 text-emerald-400 shrink-0" />
                        </a>
                      );
                    })}

                    {localMatches.tools.slice(0, 4).map((tool) => (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => {
                          if (tool.id === 'bg-remove') {
                            document.getElementById('smart-tools')?.scrollIntoView({ behavior: 'smooth' });
                          } else {
                            onSelectTool(tool.id);
                          }
                        }}
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-left hover:border-emerald-500/50 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">{tool.name}</p>
                          <p className="truncate text-xs text-emerald-400">In-App Smart Tool</p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-emerald-400 shrink-0" />
                      </button>
                    ))}

                    {localMatches.tasks.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onSelectCategory(localMatches.tasks[0].category)}
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-left hover:border-cyan-500/50 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            View Full {localMatches.tasks[0].category.title} Checklist
                          </p>
                          <p className="truncate text-xs text-slate-400">Required documents &amp; links</p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-cyan-400 shrink-0" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenWhatsApp}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquareShare className="h-4 w-4" aria-hidden="true" />
                Send Files for Print / Form Fill-up (WhatsApp)
              </button>
              <button
                type="button"
                onClick={onOpenRateCard}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-100 hover:border-cyan-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <IndianRupee className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Transparent Rate Card
              </button>
            </div>
          </div>

          {/* Right Desk Clock & Quick Center Info */}
          <div className="lg:col-span-4">
            <div className="glass-panel rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4.5 w-4.5 text-cyan-400" aria-hidden="true" />
                  <span className="text-sm font-medium text-slate-300">Live Center Clock</span>
                </div>
                <span className="text-xs font-mono text-emerald-400">IST</span>
              </div>

              <div>
                <p className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums">
                  {formattedTime}
                </p>
                <p className="mt-1 text-sm text-slate-400 tabular-nums">{formattedDate}</p>
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">B&amp;W / Color Print</span>
                  <span className="font-mono font-medium text-white tabular-nums">₹2 / ₹10</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Scan / Lamination</span>
                  <span className="font-mono font-medium text-white tabular-nums">₹5 / ₹20</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Passport Photo (8 pcs)</span>
                  <span className="font-mono font-medium text-emerald-400 tabular-nums">₹40</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

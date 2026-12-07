import React, { useState } from 'react';
import { X, ExternalLink, RefreshCw, CheckCircle2, FileText } from 'lucide-react';
import { ServiceCategory, VerifiedLinkResponse } from '../types/portal';
import { buildGoogleSearchUrl, isSafeHttpUrl, verifyLiveLink } from '../services/liveApi';

interface ServiceSubmenuModalProps {
  category: ServiceCategory | null;
  onClose: () => void;
}

export const ServiceSubmenuModal: React.FC<ServiceSubmenuModalProps> = ({
  category,
  onClose,
}) => {
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [verifiedMap, setVerifiedMap] = useState<
    Record<string, VerifiedLinkResponse & { fallbackSearchUrl?: string }>
  >({});

  if (!category) return null;

  const handleVerifyTask = async (
    taskId: string,
    title: string,
    currentUrl: string,
    queryHint: string
  ) => {
    setVerifyingId(taskId);
    const res = await verifyLiveLink({
      serviceName: title,
      category: category.title,
      currentUrl,
      queryHint,
      allowInstitutional: false,
      forceRefresh: true,
    });
    setVerifiedMap((prev) => ({ ...prev, [taskId]: res }));
    setVerifyingId(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submenu-title"
    >
      <div className="glass-panel flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-5">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              Official Citizen Service Menu · Direct Action Deep-Links
            </p>
            <h2 id="submenu-title" className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-white">
              {category.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service menu"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Tasks List */}
        <div className="overflow-y-auto divide-y divide-slate-800/80 px-6 py-2">
          {category.tasks.map((task) => {
            const live = verifiedMap[task.id];
            const activeUrl =
              live && isSafeHttpUrl(live.verifiedUrl) ? live.verifiedUrl : task.officialUrl;
            const activeDomain = live?.domain || task.officialDomain;
            const docs = live?.requiredDocuments?.length
              ? live.requiredDocuments
              : task.requiredDocs;
            const isVerifying = verifyingId === task.id;
            const googleFallbackUrl =
              live?.fallbackSearchUrl ||
              buildGoogleSearchUrl(`${task.title} ${task.queryHint} official portal`);

            return (
              <div key={task.id} className="py-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="font-display text-base sm:text-lg font-semibold text-white">
                      {task.title}
                    </h3>
                    <p className="text-sm text-slate-300">{task.description}</p>
                    <p className="text-xs font-mono text-slate-400">
                      Direct Action Domain:{' '}
                      <span className="text-emerald-400">{activeDomain}</span>
                      {live?.status === 'verified' && (
                        <span className="ml-2 inline-flex items-center gap-1 text-cyan-300">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Live Verified
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleVerifyTask(task.id, task.title, task.officialUrl, task.queryHint)
                      }
                      disabled={isVerifying}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400 hover:text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isVerifying ? 'animate-spin text-cyan-400' : ''}`}
                        aria-hidden="true"
                      />
                      {isVerifying ? 'Verifying...' : 'Verify / Refresh Live Link'}
                    </button>

                    {isSafeHttpUrl(activeUrl) && (
                      <a
                        href={activeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0"
                      >
                        Go to Official Portal (Direct Action)
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                {live && live.status === 'fallback' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs text-slate-300">
                    <span>{live.summary}</span>
                    <a
                      href={googleFallbackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-400 hover:text-emerald-300 whitespace-nowrap shrink-0"
                    >
                      Open Direct Google Search for this Portal
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                )}

                {live?.status === 'verified' && live.summary && (
                  <p className="text-xs text-cyan-200/90 bg-cyan-950/30 border border-cyan-500/20 rounded-lg px-3 py-2">
                    {live.summary}
                  </p>
                )}

                <div className="flex items-start gap-2 text-xs text-slate-400">
                  <FileText className="h-3.5 w-3.5 text-slate-500 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="font-medium text-slate-300">Required Documents:</strong>{' '}
                    {docs.join(' · ')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { X, MessageSquareShare } from 'lucide-react';
import { CAFE_CONTACT, RATE_CARD_ITEMS } from '../data/portalData';

interface RateCardModalProps {
  open: boolean;
  onClose: () => void;
  onOpenWhatsApp: () => void;
}

export const RateCardModal: React.FC<RateCardModalProps> = ({
  open,
  onClose,
  onOpenWhatsApp,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rate-card-title"
    >
      <div className="glass-panel w-full max-w-2xl rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 id="rate-card-title" className="font-display text-xl font-bold text-white">
              Transparent Service Rate Card
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {CAFE_CONTACT.brandName} · Honest &amp; fixed counter pricing
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rate card"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-medium text-slate-400">
                <th className="py-2.5 pr-4">Service</th>
                <th className="py-2.5 pr-4">Unit</th>
                <th className="py-2.5 text-right">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {RATE_CARD_ITEMS.map((item) => (
                <tr key={item.service} className="hover:bg-slate-900/50">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-white">{item.service}</p>
                    <p className="text-xs text-slate-400">{item.notes}</p>
                  </td>
                  <td className="py-3 pr-4 text-slate-300 whitespace-nowrap">{item.unit}</td>
                  <td className="py-3 text-right font-mono font-semibold text-emerald-400 tabular-nums whitespace-nowrap">
                    {item.rate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
          <p className="text-xs text-slate-400">
            Govt / University exam fees are charged strictly as per official portal receipt.
          </p>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenWhatsApp();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <MessageSquareShare className="h-4 w-4" aria-hidden="true" />
            Send Files on WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
};

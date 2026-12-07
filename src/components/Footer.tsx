import React from 'react';
import { Share2, Phone, Mail, MapPin } from 'lucide-react';
import { CAFE_CONTACT } from '../data/portalData';

export const Footer: React.FC = () => {
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `Check out ${CAFE_CONTACT.brandName} (${CAFE_CONTACT.subtitle}) — Live Govt & College portals, Govt Jobs & Free Photo/PDF Form Tools: ${shareUrl}`;
  const waShareHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <footer className="bg-[#050810] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-800/80 pb-8">
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-white">
              {CAFE_CONTACT.brandName}
            </h2>
            <p className="text-sm text-cyan-400">{CAFE_CONTACT.subtitle}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                {CAFE_CONTACT.location}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-300">
                <Phone className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                {CAFE_CONTACT.phone}
              </span>
              <a
                href={`mailto:${CAFE_CONTACT.email}`}
                className="inline-flex items-center gap-1.5 hover:text-cyan-300 transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                {CAFE_CONTACT.email}
              </a>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={waShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Share Portal on WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} {CAFE_CONTACT.brandName}. All citizen portals link directly to official domains.
          </p>
          <p>Instant Client-Side Document Utilities</p>
        </div>
      </div>
    </footer>
  );
};

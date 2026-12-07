import React from 'react';
import { Send } from 'lucide-react';
import { CAFE_CONTACT } from '../data/portalData';

interface NavbarProps {
  onOpenWhatsApp: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenWhatsApp }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B14]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
        >
          {CAFE_CONTACT.shortBrand}
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
        >
          <a
            href="#services"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Services
          </a>
          <a
            href="#colleges"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Colleges
          </a>
          <a
            href="#govt-jobs"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Govt Jobs
          </a>
          <a
            href="#schemes"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Schemes
          </a>
          <a
            href="#smart-tools"
            className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            Smart Tools
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenWhatsApp}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            Send Files
          </button>
        </div>
      </div>
    </header>
  );
};

import React from 'react';
import { SmartToolId } from '../../types/portal';

export const ToolSvgIcon: React.FC<{ toolId: SmartToolId; className?: string }> = ({
  toolId,
  className = 'h-9 w-9',
}) => {
  switch (toolId) {
    case 'photo-resizer':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="30" height="30" rx="8" fill="#0E2238" stroke="#22D3EE" strokeWidth="1.5" />
          <circle cx="18" cy="14" r="4" stroke="#22D3EE" strokeWidth="1.6" />
          <path d="M11 26c1.5-3.5 4-5 7-5s5.5 1.5 7 5" stroke="#10B981" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M7 10V7h3M29 10V7h-3M7 26v3h3M29 26v3h-3" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'signature-crop':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="30" height="30" rx="8" fill="#0E2238" stroke="#10B981" strokeWidth="1.5" />
          <rect x="7" y="11" width="22" height="14" rx="2" fill="#F8FAFC" fillOpacity="0.1" stroke="#64748B" strokeDasharray="2.5 2" />
          <path d="M10 21c2-5 4-6 5-2 1 3 3-4 5-3 2 1 2 4 6 2" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'passport-sheet':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="30" height="30" rx="8" fill="#0E2238" stroke="#38BDF8" strokeWidth="1.5" />
          <rect x="8" y="8" width="8.5" height="9" rx="1.2" stroke="#22D3EE" strokeWidth="1.4" />
          <rect x="19.5" y="8" width="8.5" height="9" rx="1.2" stroke="#22D3EE" strokeWidth="1.4" />
          <rect x="8" y="19" width="8.5" height="9" rx="1.2" stroke="#10B981" strokeWidth="1.4" />
          <rect x="19.5" y="19" width="8.5" height="9" rx="1.2" stroke="#10B981" strokeWidth="1.4" />
        </svg>
      );
    case 'img-to-pdf':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="30" height="30" rx="8" fill="#0E2238" stroke="#22D3EE" strokeWidth="1.5" />
          <path d="M11 8h10l6 6v14a1.5 1.5 0 0 1-1.5 1.5h-14.5A1.5 1.5 0 0 1 9.5 28V9.5A1.5 1.5 0 0 1 11 8z" stroke="#E2E8F0" strokeWidth="1.4" />
          <path d="M21 8v6h6" stroke="#22D3EE" strokeWidth="1.4" />
          <path d="M13 23l3.5-4 2.5 2.5 2-2 3 3.5" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'pdf-compressor':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="30" height="30" rx="8" fill="#0E2238" stroke="#10B981" strokeWidth="1.5" />
          <path d="M18 7v7m0 0l-3-3m3 3l3-3M18 29v-7m0 0l-3 3m3-3l3 3" stroke="#10B981" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="10" y="16" width="16" height="4" rx="1.2" stroke="#22D3EE" strokeWidth="1.4" />
        </svg>
      );
    case 'pdf-merge-split':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="30" height="30" rx="8" fill="#0E2238" stroke="#38BDF8" strokeWidth="1.5" />
          <rect x="8" y="10" width="9" height="12" rx="1.5" stroke="#22D3EE" strokeWidth="1.4" />
          <rect x="19" y="14" width="9" height="12" rx="1.5" stroke="#10B981" strokeWidth="1.4" />
          <path d="M15 16h6" stroke="#F8FAFC" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'id-card-merger':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="30" height="30" rx="8" fill="#0E2238" stroke="#22D3EE" strokeWidth="1.5" />
          <rect x="7" y="9" width="22" height="8" rx="1.5" stroke="#22D3EE" strokeWidth="1.4" />
          <rect x="7" y="19" width="22" height="8" rx="1.5" stroke="#10B981" strokeWidth="1.4" />
          <line x1="11" y1="13" x2="17" y2="13" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="11" y1="23" x2="21" y2="23" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'age-biodata':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="30" height="30" rx="8" fill="#0E2238" stroke="#10B981" strokeWidth="1.5" />
          <rect x="8" y="9" width="20" height="18" rx="2" stroke="#E2E8F0" strokeWidth="1.4" />
          <path d="M13 7v4M23 7v4M8 14h20" stroke="#22D3EE" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M13 20h10M13 23.5h6" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'bg-remove':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="30" height="30" rx="8" fill="#0E2238" stroke="#22D3EE" strokeWidth="1.5" />
          <path d="M10 26L24 12" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" />
          <path d="M21 9l1.5 3L25 13.5 22 15l-1 3-1.5-3-3-1.5 3-1.5L21 9z" fill="#10B981" />
          <circle cx="12" cy="13" r="1.5" fill="#38BDF8" />
        </svg>
      );
  }
};

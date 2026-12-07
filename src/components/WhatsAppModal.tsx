import React, { useMemo, useState } from 'react';
import { X, MessageSquareShare, Copy, Check } from 'lucide-react';
import { CAFE_CONTACT } from '../data/portalData';

interface WhatsAppModalProps {
  open: boolean;
  onClose: () => void;
}

const SERVICE_TYPES = [
  'B&W Print (₹2/page)',
  'Color Print (₹10/page)',
  'Document Scan (₹5/page)',
  'Lamination (₹20)',
  'Passport Photo - 8 Copies (₹40)',
  'Online Govt / Job Form Fill-up',
  'College Admission / Scholarship Form',
  'Voter / Aadhaar / PAN / Ration / Land Service',
];

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({ open, onClose }) => {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [serviceType, setServiceType] = useState(SERVICE_TYPES[0]);
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);

  const digitsOnly = mobile.replace(/\D/g, '').slice(0, 10);
  const isFormValid = name.trim().length >= 2 && digitsOnly.length === 10;

  const formattedMessage = useMemo(() => {
    return [
      `Hello ${CAFE_CONTACT.brandName},`,
      `I want to request a service:`,
      `• Name: ${name.trim() || '-'}`,
      `• Mobile: ${digitsOnly || '-'}`,
      `• Service: ${serviceType}`,
      `• Notes / File Details: ${notes.trim() || 'Sending documents shortly'}`,
    ].join('\n');
  }, [name, digitsOnly, serviceType, notes]);

  const whatsappUrl = useMemo(() => {
    return `https://wa.me/${CAFE_CONTACT.whatsappNumber}?text=${encodeURIComponent(formattedMessage)}`;
  }, [formattedMessage]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
    >
      <div className="glass-panel w-full max-w-lg rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 id="wa-modal-title" className="font-display text-xl font-bold text-white">
              Send Files for Print / Form Fill-up
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Direct WhatsApp Desk · {CAFE_CONTACT.phone}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close WhatsApp modal"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="wa-name" className="block text-xs font-medium text-slate-300 mb-1.5">
              Your Full Name *
            </label>
            <input
              id="wa-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Rahul Chatterjee"
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wa-mobile" className="block text-xs font-medium text-slate-300 mb-1.5">
              10-Digit Mobile Number *
            </label>
            <input
              id="wa-mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={digitsOnly}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="10-digit WhatsApp / Contact number"
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 font-mono text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none tabular-nums"
            />
            {mobile.length > 0 && digitsOnly.length !== 10 && (
              <p className="mt-1 text-xs text-amber-400">
                Please enter a valid 10-digit Indian mobile number ({digitsOnly.length}/10).
              </p>
            )}
          </div>

          <div>
            <label htmlFor="wa-service" className="block text-xs font-medium text-slate-300 mb-1.5">
              Service Type
            </label>
            <select
              id="wa-service"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            >
              {SERVICE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="wa-notes" className="block text-xs font-medium text-slate-300 mb-1.5">
              Notes / Print Copies / Form Details
            </label>
            <textarea
              id="wa-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., 4 pages color print back-to-back, or SSC form fill-up inquiry..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>

            {isFormValid ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquareShare className="h-4 w-4" aria-hidden="true" />
                Open WhatsApp Chat
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-500 cursor-not-allowed whitespace-nowrap shrink-0"
              >
                <MessageSquareShare className="h-4 w-4" aria-hidden="true" />
                Enter Name &amp; 10-Digit Mobile
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

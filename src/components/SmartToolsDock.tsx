import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import { CAFE_CONTACT } from '../data/portalData';
import { SmartToolId } from '../types/portal';
import { ToolSvgIcon } from './tools/ToolIcons';
import { PhotoResizerTool } from './tools/PhotoResizerTool';
import { SignatureCropTool } from './tools/SignatureCropTool';
import { PassportSheetTool } from './tools/PassportSheetTool';
import { ImageToPdfTool } from './tools/ImageToPdfTool';
import { PdfCompressorTool } from './tools/PdfCompressorTool';
import { PdfMergeSplitTool } from './tools/PdfMergeSplitTool';
import { IdCardMergerTool } from './tools/IdCardMergerTool';
import { AgeBioDataTool } from './tools/AgeBioDataTool';

interface SmartToolsDockProps {
  activeTool: SmartToolId | null;
  onSelectTool: (id: SmartToolId | null) => void;
}

interface ToolDefinition {
  id: SmartToolId;
  title: string;
  subtitle: string;
  externalUrl?: string;
}

const TOOLS: ToolDefinition[] = [
  {
    id: 'photo-resizer',
    title: 'Photo Resizer & KB Compressor',
    subtitle: '3.5×4.5 cm, 20KB–50KB / 50KB–100KB',
  },
  {
    id: 'signature-crop',
    title: 'Signature Crop & Resizer',
    subtitle: 'White BG Boost, 3.5×1.5 cm, 10KB–20KB',
  },
  {
    id: 'passport-sheet',
    title: 'Passport Photo Sheet Maker',
    subtitle: 'A4 / 4×6 print sheet (6, 8, 12, 30 copies)',
  },
  {
    id: 'img-to-pdf',
    title: 'Image to Multi-Page PDF Maker',
    subtitle: 'Combine JPG/PNG scans into one PDF',
  },
  {
    id: 'pdf-compressor',
    title: 'PDF Size Reducer / Compressor',
    subtitle: 'Compress PDF to <100KB, <200KB, <500KB',
  },
  {
    id: 'pdf-merge-split',
    title: 'PDF Merge & Split',
    subtitle: 'Combine multiple PDFs or extract pages',
  },
  {
    id: 'id-card-merger',
    title: 'ID Card Front-Back Print Merger',
    subtitle: 'Aadhaar / Voter / PAN side-by-side A4',
  },
  {
    id: 'age-biodata',
    title: 'Age Calculator & Bio-Data PDF',
    subtitle: 'Cutoff age exact Y/M/D + Instant CV PDF',
  },
  {
    id: 'bg-remove',
    title: 'JIT Background Remove',
    subtitle: 'Instant AI photo background remover',
    externalUrl: CAFE_CONTACT.bgRemoveUrl,
  },
];

export const SmartToolsDock: React.FC<SmartToolsDockProps> = ({
  activeTool,
  onSelectTool,
}) => {
  const activeDef = TOOLS.find((t) => t.id === activeTool && !t.externalUrl) ?? null;

  return (
    <section
      id="smart-tools"
      className="py-14 sm:py-18 bg-gradient-to-b from-[#081021] to-[#060A13] border-b border-slate-800/80"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              100% In-Browser Processing · Zero File Upload to External Servers
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              Form Fill-up Smart Tools (100% In-App)
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-md">
            Instant photo, signature, PDF, ID card, and bio-data tools tuned for Indian exam &amp; scholarship portals.
          </p>
        </div>

        {/* 9-Tool Utility Dock Grid */}
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool, index) => {
            const isSelected = activeTool === tool.id;
            const numLabel = String(index + 1).padStart(2, '0');

            if (tool.externalUrl) {
              return (
                <a
                  key={tool.id}
                  href={tool.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group glass-surface flex items-center gap-4 rounded-2xl p-4 transition-all hover:border-emerald-400/60 hover:-translate-y-0.5"
                >
                  <ToolSvgIcon toolId={tool.id} className="h-10 w-10 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-emerald-400">{numLabel}.</span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-400 shrink-0" />
                    </div>
                    <h3 className="font-display text-base font-semibold text-white group-hover:text-emerald-300 truncate">
                      {tool.title}
                    </h3>
                    <p className="text-xs text-slate-400 truncate">{tool.subtitle}</p>
                  </div>
                </a>
              );
            }

            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onSelectTool(isSelected ? null : tool.id)}
                className={`group glass-surface flex items-center gap-4 rounded-2xl p-4 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-cyan-400 bg-slate-900/95'
                    : 'hover:border-cyan-400/50 hover:-translate-y-0.5'
                }`}
              >
                <ToolSvgIcon toolId={tool.id} className="h-10 w-10 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-cyan-400">{numLabel}.</span>
                    <span className="text-xs font-medium text-slate-400 group-hover:text-cyan-300">
                      {isSelected ? 'Close' : 'Open Tool'}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-white group-hover:text-cyan-300 truncate">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-slate-400 truncate">{tool.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Tool Workspace Modal */}
        {activeDef && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="active-tool-title"
          >
            <div
              className={`glass-panel flex max-h-[92vh] w-full flex-col rounded-2xl shadow-2xl ${
                activeDef.id === 'age-biodata' ? 'max-w-6xl' : 'max-w-3xl'
              }`}
            >
              <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-6 py-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <ToolSvgIcon toolId={activeDef.id} className="h-9 w-9 shrink-0" />
                  <div className="min-w-0">
                    <h3
                      id="active-tool-title"
                      className="font-display text-lg sm:text-xl font-bold text-white truncate"
                    >
                      {activeDef.title}
                    </h3>
                    <p className="text-xs text-slate-400 truncate">{activeDef.subtitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTool(null)}
                  aria-label="Close tool workspace"
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="overflow-y-auto p-6">
                {activeDef.id === 'photo-resizer' && <PhotoResizerTool />}
                {activeDef.id === 'signature-crop' && <SignatureCropTool />}
                {activeDef.id === 'passport-sheet' && <PassportSheetTool />}
                {activeDef.id === 'img-to-pdf' && <ImageToPdfTool />}
                {activeDef.id === 'pdf-compressor' && <PdfCompressorTool />}
                {activeDef.id === 'pdf-merge-split' && <PdfMergeSplitTool />}
                {activeDef.id === 'id-card-merger' && <IdCardMergerTool />}
                {activeDef.id === 'age-biodata' && <AgeBioDataTool />}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

import React from 'react';
import { CvTemplateId } from './cvTypes';

export const CvTemplateThumbnail: React.FC<{ templateId: CvTemplateId }> = ({ templateId }) => {
  switch (templateId) {
    case 'classic-indian':
      return (
        <div className="h-28 w-20 rounded border border-slate-600 bg-white p-1.5 flex flex-col justify-between shadow-sm">
          <div>
            <div className="h-2 w-10 bg-slate-800 mx-auto mb-1 rounded-[1px]" />
            <div className="flex justify-between gap-1 items-start">
              <div className="flex-1 space-y-1">
                <div className="h-1 w-full bg-slate-300" />
                <div className="h-1 w-4/5 bg-slate-300" />
                <div className="h-1 w-full bg-slate-300" />
              </div>
              <div className="h-5 w-4 border border-slate-500 bg-slate-200 shrink-0" />
            </div>
            <div className="mt-2 border border-slate-400 p-0.5 space-y-0.5">
              <div className="h-1 bg-slate-700" />
              <div className="h-1 bg-slate-200" />
              <div className="h-1 bg-slate-200" />
            </div>
          </div>
          <div className="flex justify-between items-end">
            <div className="h-1 w-5 bg-slate-300" />
            <div className="h-1 w-6 bg-slate-500" />
          </div>
        </div>
      );

    case 'modern-executive':
      return (
        <div className="h-28 w-20 rounded border border-slate-600 bg-white flex overflow-hidden shadow-sm">
          <div className="w-7 bg-slate-900 p-1 flex flex-col items-center gap-1.5">
            <div className="h-4 w-4 rounded-full bg-cyan-400/70 border border-white/60" />
            <div className="h-1 w-full bg-slate-500" />
            <div className="h-1 w-4/5 bg-slate-600" />
            <div className="h-1 w-full bg-slate-500 mt-1" />
            <div className="h-1 w-4/5 bg-slate-600" />
          </div>
          <div className="flex-1 p-1.5 space-y-1.5">
            <div className="h-2 w-10 bg-slate-800 rounded-[1px]" />
            <div className="h-1 w-full bg-cyan-600/70" />
            <div className="h-1 w-full bg-slate-300" />
            <div className="h-1 w-5/6 bg-slate-300" />
            <div className="h-1.5 w-8 bg-slate-700 mt-1" />
            <div className="h-1 w-full bg-slate-200" />
            <div className="h-1 w-4/5 bg-slate-200" />
          </div>
        </div>
      );

    case 'minimalist-ats':
      return (
        <div className="h-28 w-20 rounded border border-slate-600 bg-white p-2 flex flex-col gap-1.5 shadow-sm">
          <div className="h-2 w-11 bg-slate-900" />
          <div className="h-1 w-14 bg-slate-400" />
          <div className="h-[1px] w-full bg-slate-800 my-0.5" />
          <div className="h-1 w-7 bg-slate-700" />
          <div className="h-1 w-full bg-slate-200" />
          <div className="h-1 w-5/6 bg-slate-200" />
          <div className="h-[1px] w-full bg-slate-300 my-0.5" />
          <div className="h-1 w-8 bg-slate-700" />
          <div className="h-1 w-full bg-slate-200" />
          <div className="h-1 w-4/5 bg-slate-200" />
        </div>
      );

    case 'creative-accent':
      return (
        <div className="h-28 w-20 rounded border border-slate-600 bg-white overflow-hidden flex flex-col shadow-sm">
          <div className="h-8 bg-gradient-to-r from-emerald-600 to-cyan-600 p-1.5 flex items-center gap-1.5">
            <div className="h-4 w-4 rounded-full bg-white/90 shrink-0" />
            <div className="flex-1 space-y-1">
              <div className="h-1.5 w-9 bg-white rounded-[1px]" />
              <div className="h-1 w-7 bg-white/70" />
            </div>
          </div>
          <div className="p-1.5 space-y-1.5">
            <div className="flex gap-1">
              <div className="h-1.5 w-5 rounded bg-emerald-100 border border-emerald-400" />
              <div className="h-1.5 w-5 rounded bg-cyan-100 border border-cyan-400" />
            </div>
            <div className="h-1 w-full bg-slate-200" />
            <div className="h-1 w-4/5 bg-slate-200" />
            <div className="h-1 w-full bg-slate-200" />
          </div>
        </div>
      );

    case 'fresher-smart':
      return (
        <div className="h-28 w-20 rounded border border-slate-600 bg-white p-1.5 flex flex-col gap-1.5 shadow-sm">
          <div className="border-b-2 border-cyan-600 pb-1 flex justify-between items-center">
            <div className="space-y-0.5">
              <div className="h-2 w-10 bg-slate-900" />
              <div className="h-1 w-8 bg-cyan-700" />
            </div>
            <div className="h-4 w-4 rounded bg-slate-200 border border-slate-400" />
          </div>
          <div className="bg-cyan-50 p-1 rounded-[2px]">
            <div className="h-1 w-full bg-cyan-700/40" />
            <div className="h-1 w-4/5 bg-cyan-700/30 mt-0.5" />
          </div>
          <div className="border border-slate-300 p-0.5 space-y-0.5">
            <div className="h-1 bg-cyan-700" />
            <div className="h-1 bg-slate-200" />
          </div>
          <div className="flex gap-1">
            <div className="h-1.5 w-6 bg-slate-800 rounded-[1px]" />
            <div className="h-1.5 w-6 bg-slate-800 rounded-[1px]" />
          </div>
        </div>
      );

    case 'elegant-monochrome':
      return (
        <div className="h-28 w-20 rounded border border-slate-600 bg-white p-2 flex flex-col justify-between shadow-sm">
          <div>
            <div className="text-center border-b border-double border-slate-800 pb-1">
              <div className="h-2 w-11 bg-slate-900 mx-auto" />
              <div className="h-1 w-12 bg-slate-400 mx-auto mt-1" />
            </div>
            <div className="mt-2 space-y-1">
              <div className="h-1 w-8 bg-slate-800" />
              <div className="h-1 w-full bg-slate-200" />
              <div className="h-1 w-5/6 bg-slate-200" />
              <div className="h-1 w-8 bg-slate-800 mt-1" />
              <div className="h-1 w-full bg-slate-200" />
            </div>
          </div>
          <div className="border-t border-slate-400 pt-1 flex justify-end">
            <div className="h-1 w-6 bg-slate-700" />
          </div>
        </div>
      );
  }
};

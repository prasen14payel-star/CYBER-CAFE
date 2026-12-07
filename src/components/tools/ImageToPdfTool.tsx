import React, { useState } from 'react';
import { Upload, Download, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { loadImageFromFile } from '../../utils/canvasAndPdfHelpers';

export const ImageToPdfTool: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [pageMode, setPageMode] = useState<'a4' | 'fit'>('a4');
  const [generating, setGenerating] = useState(false);

  const handleAddFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    if (picked.length > 0) {
      setFiles((prev) => [...prev, ...picked]);
    }
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= files.length) return;
    setFiles((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const handleBuildPdf = async () => {
    if (files.length === 0) return;
    setGenerating(true);
    try {
      let pdf: jsPDF | null = null;

      for (let i = 0; i < files.length; i++) {
        const img = await loadImageFromFile(files[i]);
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, img.width, img.height);
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);

        if (pageMode === 'fit') {
          const wMm = Math.max(40, (img.width * 25.4) / 150);
          const hMm = Math.max(40, (img.height * 25.4) / 150);
          const orientation = wMm > hMm ? 'landscape' : 'portrait';
          if (!pdf) {
            pdf = new jsPDF({ orientation, unit: 'mm', format: [wMm, hMm] });
          } else {
            pdf.addPage([wMm, hMm], orientation);
          }
          pdf.addImage(dataUrl, 'JPEG', 0, 0, wMm, hMm);
        } else {
          if (!pdf) {
            pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
          } else {
            pdf.addPage('a4', 'portrait');
          }
          const pageW = pdf.internal.pageSize.getWidth();
          const pageH = pdf.internal.pageSize.getHeight();
          const margin = 10;
          const availW = pageW - margin * 2;
          const availH = pageH - margin * 2;
          const ratio = Math.min(availW / img.width, availH / img.height);
          const drawW = img.width * ratio;
          const drawH = img.height * ratio;
          const dx = (pageW - drawW) / 2;
          const dy = (pageH - drawH) / 2;
          pdf.addImage(dataUrl, 'JPEG', dx, dy, drawW, drawH);
        }
      }

      if (pdf) {
        pdf.save(`jit-images-combined-${files.length}pages.pdf`);
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-cyan-500/60 bg-slate-900/70 px-4 py-3 text-sm font-medium text-cyan-300 hover:bg-slate-900 cursor-pointer">
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>Add Images (JPG / PNG)</span>
          <input type="file" accept="image/*" multiple onChange={handleAddFiles} className="hidden" />
        </label>

        <select
          value={pageMode}
          onChange={(e) => setPageMode(e.target.value as 'a4' | 'fit')}
          aria-label="Page layout mode"
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white"
        >
          <option value="a4">A4 Page (Centered with Margin)</option>
          <option value="fit">Fit Page to Each Image</option>
        </select>
      </div>

      {files.length > 0 && (
        <ul className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900/60">
          {files.map((f, idx) => (
            <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              <span className="truncate text-slate-200">
                <span className="font-mono text-xs text-cyan-400 mr-2">#{idx + 1}</span>
                {f.name}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => moveItem(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move up"
                  className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(idx, 1)}
                  disabled={idx === files.length - 1}
                  aria-label="Move down"
                  className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Remove image"
                  className="p-1.5 text-rose-400 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleBuildPdf}
          disabled={files.length === 0 || generating}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {generating ? 'Creating PDF...' : `Create Multi-Page PDF (${files.length})`}
        </button>
      </div>
    </div>
  );
};

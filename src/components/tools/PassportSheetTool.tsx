import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { canvasToBlob, downloadBlob, loadImageFromFile } from '../../utils/canvasAndPdfHelpers';

export const PassportSheetTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [paper, setPaper] = useState<'4x6' | 'A4'>('4x6');
  const [copies, setCopies] = useState<6 | 8 | 12 | 30>(8);
  const [showBorders, setShowBorders] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sheetBlob, setSheetBlob] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);

  const handlePaperChange = (nextPaper: '4x6' | 'A4') => {
    setPaper(nextPaper);
    if (nextPaper === '4x6' && copies > 12) {
      setCopies(8);
    } else if (nextPaper === 'A4' && copies < 12) {
      setCopies(30);
    }
  };

  const handleBuildSheet = async () => {
    if (!file) return;
    setProcessing(true);
    try {
      const img = await loadImageFromFile(file);
      // 300 DPI canvas dimensions: 4x6 = 1800x1200 (landscape), A4 = 2480x3508 (portrait)
      const canvasW = paper === '4x6' ? 1800 : 2480;
      const canvasH = paper === '4x6' ? 1200 : 3508;

      const canvas = document.createElement('canvas');
      canvas.width = canvasW;
      canvas.height = canvasH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvasW, canvasH);

      // Standard Indian passport photo ~ 3.5cm x 4.5cm (413 x 531 px at 300 DPI)
      const photoW = copies === 12 && paper === '4x6' ? 390 : 413;
      const photoH = copies === 12 && paper === '4x6' ? 500 : 531;

      const cols =
        paper === '4x6'
          ? copies === 6
            ? 3
            : 4
          : 5;
      const rows = Math.ceil(copies / cols);

      const gapX = Math.max(18, Math.floor((canvasW - cols * photoW) / (cols + 1)));
      const gapY = Math.max(20, Math.floor((canvasH - rows * photoH) / (rows + 1)));

      const startX = Math.floor((canvasW - (cols * photoW + (cols - 1) * gapX)) / 2);
      const startY = Math.floor((canvasH - (rows * photoH + (rows - 1) * gapY)) / 2);

      // Compute centered aspect crop
      const srcRatio = img.width / img.height;
      const dstRatio = photoW / photoH;
      let sx = 0,
        sy = 0,
        sw = img.width,
        sh = img.height;
      if (srcRatio > dstRatio) {
        sw = img.height * dstRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / dstRatio;
        sy = (img.height - sh) / 2;
      }

      let drawn = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (drawn >= copies) break;
          const x = startX + c * (photoW + gapX);
          const y = startY + r * (photoH + gapY);
          ctx.drawImage(img, sx, sy, sw, sh, x, y, photoW, photoH);
          if (showBorders) {
            ctx.strokeStyle = '#334155';
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, photoW, photoH);
          }
          drawn++;
        }
      }

      const blob = await canvasToBlob(canvas, 'image/jpeg', 0.95);
      setSheetBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!previewUrl) return;
    const isLandscape = paper === '4x6';
    const pdf = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: paper === '4x6' ? [152.4, 101.6] : 'a4',
    });
    const w = pdf.internal.pageSize.getWidth();
    const h = pdf.internal.pageSize.getHeight();
    pdf.addImage(previewUrl, 'JPEG', 0, 0, w, h);
    pdf.save(`jit-passport-sheet-${paper}-${copies}copies.pdf`);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Paper Size</label>
          <select
            value={paper}
            onChange={(e) => handlePaperChange(e.target.value as '4x6' | 'A4')}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white"
          >
            <option value="4x6">4 × 6 inch Photo Paper</option>
            <option value="A4">A4 Full Sheet</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Number of Copies</label>
          <select
            value={copies}
            onChange={(e) => setCopies(Number(e.target.value) as 6 | 8 | 12 | 30)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white"
          >
            <option value={6}>6 Copies</option>
            <option value={8}>8 Copies (Standard)</option>
            <option value={12}>12 Copies</option>
            <option value={30}>30 Copies (A4 Sheet)</option>
          </select>
        </div>

        <div className="flex items-end pb-2">
          <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showBorders}
              onChange={(e) => setShowBorders(e.target.checked)}
              className="h-4 w-4 accent-cyan-500"
            />
            Draw Cutting Borders
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-cyan-500/60 bg-slate-900/70 px-4 py-3 text-sm font-medium text-cyan-300 hover:bg-slate-900 cursor-pointer">
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>{file ? file.name : 'Choose 1 Passport Photo'}</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                setPreviewUrl(null);
                setSheetBlob(null);
              }
            }}
            className="hidden"
          />
        </label>

        {file && (
          <button
            type="button"
            onClick={handleBuildSheet}
            disabled={processing}
            className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {processing ? 'Arranging Sheet...' : 'Generate Print Sheet'}
          </button>
        )}
      </div>

      {previewUrl && sheetBlob && (
        <div className="space-y-4 rounded-xl border border-emerald-500/30 bg-slate-900/80 p-4">
          <img
            src={previewUrl}
            alt="Passport photo print sheet preview"
            className="max-h-72 mx-auto rounded border border-slate-700 bg-white"
          />
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => downloadBlob(sheetBlob, `jit-passport-${paper}-${copies}.jpg`)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download JPG
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-500 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-cyan-300 hover:bg-slate-800 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Print PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

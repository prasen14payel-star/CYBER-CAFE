import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { canvasToBlob, downloadBlob, loadImageFromFile } from '../../utils/canvasAndPdfHelpers';

export const IdCardMergerTool: React.FC = () => {
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [layout, setLayout] = useState<'side-by-side' | 'top-bottom'>('side-by-side');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mergedBlob, setMergedBlob] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleMerge = async () => {
    if (!frontFile || !backFile) return;
    setProcessing(true);
    try {
      const [frontImg, backImg] = await Promise.all([
        loadImageFromFile(frontFile),
        loadImageFromFile(backFile),
      ]);

      // Standard A4 @ 150 DPI = 1240 x 1754 px; Standard CR80 ID card = 85.6mm x 54mm (~505 x 319 px @ 150 DPI)
      const canvasW = 1240;
      const canvasH = 1754;
      const cardW = 520;
      const cardH = 330;

      const canvas = document.createElement('canvas');
      canvas.width = canvasW;
      canvas.height = canvasH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvasW, canvasH);

      const drawCard = (img: HTMLImageElement, x: number, y: number) => {
        ctx.drawImage(img, x, y, cardW, cardH);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, cardW, cardH);
      };

      if (layout === 'side-by-side') {
        const gap = 48;
        const startX = Math.floor((canvasW - (cardW * 2 + gap)) / 2);
        const startY = 160;
        drawCard(frontImg, startX, startY);
        drawCard(backImg, startX + cardW + gap, startY);
      } else {
        const startX = Math.floor((canvasW - cardW) / 2);
        const startY = 160;
        const gap = 64;
        drawCard(frontImg, startX, startY);
        drawCard(backImg, startX, startY + cardH + gap);
      }

      const blob = await canvasToBlob(canvas, 'image/jpeg', 0.94);
      setMergedBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!previewUrl) return;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    pdf.addImage(previewUrl, 'JPEG', 0, 0, 210, 297);
    pdf.save('jit-id-card-front-back-a4.pdf');
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-cyan-500/60 bg-slate-900/70 p-4 text-center cursor-pointer hover:bg-slate-900">
          <Upload className="h-5 w-5 text-cyan-400 mb-1.5" aria-hidden="true" />
          <span className="text-sm font-medium text-white">
            {frontFile ? frontFile.name : '1. Upload Card Front Side'}
          </span>
          <span className="text-xs text-slate-400 mt-0.5">Aadhaar / Voter / PAN Front</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFrontFile(f);
                setPreviewUrl(null);
              }
            }}
            className="hidden"
          />
        </label>

        <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-emerald-500/60 bg-slate-900/70 p-4 text-center cursor-pointer hover:bg-slate-900">
          <Upload className="h-5 w-5 text-emerald-400 mb-1.5" aria-hidden="true" />
          <span className="text-sm font-medium text-white">
            {backFile ? backFile.name : '2. Upload Card Back Side'}
          </span>
          <span className="text-xs text-slate-400 mt-0.5">Aadhaar / Voter / PAN Back</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setBackFile(f);
                setPreviewUrl(null);
              }
            }}
            className="hidden"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLayout('side-by-side')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer ${
              layout === 'side-by-side'
                ? 'bg-cyan-500 text-slate-950'
                : 'border border-slate-700 bg-slate-900 text-slate-300'
            }`}
          >
            Side-by-Side (A4 Top)
          </button>
          <button
            type="button"
            onClick={() => setLayout('top-bottom')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium cursor-pointer ${
              layout === 'top-bottom'
                ? 'bg-cyan-500 text-slate-950'
                : 'border border-slate-700 bg-slate-900 text-slate-300'
            }`}
          >
            Top &amp; Bottom
          </button>
        </div>

        <button
          type="button"
          onClick={handleMerge}
          disabled={!frontFile || !backFile || processing}
          className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
        >
          {processing ? 'Merging...' : 'Merge Front & Back'}
        </button>
      </div>

      {previewUrl && mergedBlob && (
        <div className="space-y-4 rounded-xl border border-emerald-500/30 bg-slate-900/80 p-4">
          <img
            src={previewUrl}
            alt="Merged ID card sheet preview"
            className="max-h-72 mx-auto rounded border border-slate-700 bg-white"
          />
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => downloadBlob(mergedBlob, 'jit-id-card-print.jpg')}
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
              Download A4 Print PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

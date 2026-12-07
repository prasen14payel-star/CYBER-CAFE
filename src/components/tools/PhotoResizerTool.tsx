import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import {
  compressCanvasToTargetKb,
  downloadBlob,
  loadImageFromFile,
} from '../../utils/canvasAndPdfHelpers';

interface DimensionPreset {
  id: string;
  label: string;
  widthPx: number;
  heightPx: number;
}

const DIMENSION_PRESETS: DimensionPreset[] = [
  { id: '3.5x4.5', label: '3.5cm × 4.5cm (Passport / SSC / WBPSC)', widthPx: 413, heightPx: 531 },
  { id: '4.5x3.5', label: '4.5cm × 3.5cm (IBPS / Bank)', widthPx: 531, heightPx: 413 },
  { id: '200x230', label: '200 × 230 px (Standard Portal)', widthPx: 200, heightPx: 230 },
  { id: 'custom', label: 'Custom Pixels', widthPx: 400, heightPx: 500 },
];

const KB_PRESETS = [
  { id: '20-50', label: '20KB – 50KB (SSC / WBPSC / Bank)', min: 20, max: 49 },
  { id: '50-100', label: '50KB – 100KB (UPSC / College)', min: 50, max: 98 },
  { id: '10-20', label: '10KB – 20KB (Small Avatar)', min: 10, max: 19 },
  { id: 'custom', label: 'Custom Max KB', min: 5, max: 80 },
];

export const PhotoResizerTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [origKb, setOrigKb] = useState<number>(0);
  const [dimId, setDimId] = useState('3.5x4.5');
  const [customW, setCustomW] = useState(413);
  const [customH, setCustomH] = useState(531);
  const [kbId, setKbId] = useState('20-50');
  const [customMaxKb, setCustomMaxKb] = useState(50);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{
    blob: Blob;
    dataUrl: string;
    kb: number;
    w: number;
    h: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setOrigKb(f.size / 1024);
    setResult(null);
    setError(null);
  };

  const handleProcess = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const img = await loadImageFromFile(file);
      const preset = DIMENSION_PRESETS.find((p) => p.id === dimId) ?? DIMENSION_PRESETS[0];
      const targetW = dimId === 'custom' ? Math.max(50, customW) : preset.widthPx;
      const targetH = dimId === 'custom' ? Math.max(50, customH) : preset.heightPx;

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable.');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);

      // Cover crop centered
      const srcRatio = img.width / img.height;
      const dstRatio = targetW / targetH;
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
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

      const kbPreset = KB_PRESETS.find((k) => k.id === kbId) ?? KB_PRESETS[0];
      const maxKb = kbId === 'custom' ? Math.max(5, customMaxKb) : kbPreset.max;
      const minKb = kbId === 'custom' ? Math.max(3, Math.round(maxKb * 0.4)) : kbPreset.min;

      const compressed = await compressCanvasToTargetKb(canvas, minKb, maxKb);
      setResult({
        blob: compressed.blob,
        dataUrl: compressed.dataUrl,
        kb: compressed.kb,
        w: targetW,
        h: targetH,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Processing failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Target Dimensions (300 DPI)
          </label>
          <select
            value={dimId}
            onChange={(e) => setDimId(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
          >
            {DIMENSION_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Target File Size (KB)
          </label>
          <select
            value={kbId}
            onChange={(e) => setKbId(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
          >
            {KB_PRESETS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {dimId === 'custom' && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Width (px)</label>
            <input
              type="number"
              min={50}
              max={2000}
              value={customW}
              onChange={(e) => setCustomW(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Height (px)</label>
            <input
              type="number"
              min={50}
              max={2000}
              value={customH}
              onChange={(e) => setCustomH(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white"
            />
          </div>
        </div>
      )}

      {kbId === 'custom' && (
        <div>
          <label className="block text-xs text-slate-400 mb-1">Max Size (KB)</label>
          <input
            type="number"
            min={5}
            max={2000}
            value={customMaxKb}
            onChange={(e) => setCustomMaxKb(Number(e.target.value))}
            className="w-40 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-white"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-cyan-500/60 bg-slate-900/70 px-4 py-3 text-sm font-medium text-cyan-300 hover:bg-slate-900 cursor-pointer">
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>{file ? file.name : 'Choose Photo (JPG / PNG)'}</span>
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>

        {file && (
          <button
            type="button"
            onClick={handleProcess}
            disabled={processing}
            className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {processing ? 'Compressing...' : 'Resize & Compress Photo'}
          </button>
        )}
      </div>

      {error && <p className="text-sm text-rose-300">{error}</p>}

      {result && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-slate-900/80 p-4">
          <div className="flex items-center gap-4">
            <img
              src={result.dataUrl}
              alt="Resized photo preview"
              className="h-24 w-auto rounded-lg border border-slate-700 object-contain bg-white"
            />
            <div className="space-y-1 text-xs">
              <p className="font-mono text-emerald-400 font-semibold tabular-nums">
                Output: {result.kb.toFixed(1)} KB ({result.w} × {result.h} px)
              </p>
              <p className="font-mono text-slate-400 tabular-nums">
                Original: {origKb.toFixed(1)} KB
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => downloadBlob(result.blob, `jit-photo-${Math.round(result.kb)}kb.jpg`)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download JPG
          </button>
        </div>
      )}
    </div>
  );
};

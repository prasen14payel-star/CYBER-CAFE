import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import {
  compressCanvasToTargetKb,
  downloadBlob,
  loadImageFromFile,
} from '../../utils/canvasAndPdfHelpers';

export const SignatureCropTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [whiteBoost, setWhiteBoost] = useState(true);
  const [threshold, setThreshold] = useState(165);
  const [trimPercent, setTrimPercent] = useState(4);
  const [targetPreset, setTargetPreset] = useState<'3.5x1.5' | '4.0x2.0'>('3.5x1.5');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ blob: Blob; dataUrl: string; kb: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setResult(null);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    try {
      const img = await loadImageFromFile(file);
      const targetW = targetPreset === '3.5x1.5' ? 413 : 472;
      const targetH = targetPreset === '3.5x1.5' ? 177 : 236;

      // Trim edges slightly to eliminate dark border shadows
      const marginX = Math.round((img.width * trimPercent) / 100);
      const marginY = Math.round((img.height * trimPercent) / 100);
      const sx = marginX;
      const sy = marginY;
      const sw = Math.max(20, img.width - marginX * 2);
      const sh = Math.max(20, img.height - marginY * 2);

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable.');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);

      // Fit signature cleanly inside box while keeping aspect ratio
      const scale = Math.min(targetW / sw, targetH / sh);
      const drawW = sw * scale;
      const drawH = sh * scale;
      const dx = (targetW - drawW) / 2;
      const dy = (targetH - drawH) / 2;
      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, drawW, drawH);

      if (whiteBoost) {
        const imgData = ctx.getImageData(0, 0, targetW, targetH);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          if (lum >= threshold) {
            data[i] = 255;
            data[i + 1] = 255;
            data[i + 2] = 255;
          } else {
            // Boost ink darkness slightly for crisp scan look
            data[i] = Math.max(0, Math.round(data[i] * 0.65));
            data[i + 1] = Math.max(0, Math.round(data[i + 1] * 0.65));
            data[i + 2] = Math.max(0, Math.round(data[i + 2] * 0.65));
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }

      const compressed = await compressCanvasToTargetKb(canvas, 10, 19.5);
      setResult({
        blob: compressed.blob,
        dataUrl: compressed.dataUrl,
        kb: compressed.kb,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signature processing failed.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Signature Size (10KB – 20KB)
          </label>
          <select
            value={targetPreset}
            onChange={(e) => setTargetPreset(e.target.value as '3.5x1.5' | '4.0x2.0')}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
          >
            <option value="3.5x1.5">3.5cm × 1.5cm (413 × 177 px)</option>
            <option value="4.0x2.0">4.0cm × 2.0cm (SSC / RRB)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Edge Border Trim ({trimPercent}%)
          </label>
          <input
            type="range"
            min={0}
            max={20}
            value={trimPercent}
            onChange={(e) => setTrimPercent(Number(e.target.value))}
            className="w-full accent-emerald-400 mt-2"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <label className="inline-flex items-center gap-2 text-sm text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={whiteBoost}
            onChange={(e) => setWhiteBoost(e.target.checked)}
            className="h-4 w-4 accent-emerald-500 rounded"
          />
          Auto White-Background Contrast Boost
        </label>

        {whiteBoost && (
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <span>Paper Cleanup Sensitivity:</span>
            <input
              type="range"
              min={110}
              max={220}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-32 accent-cyan-400"
            />
            <span className="font-mono tabular-nums">{threshold}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-emerald-500/60 bg-slate-900/70 px-4 py-3 text-sm font-medium text-emerald-300 hover:bg-slate-900 cursor-pointer">
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>{file ? file.name : 'Upload Signature Photo'}</span>
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>

        {file && (
          <button
            type="button"
            onClick={handleGenerate}
            disabled={processing}
            className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {processing ? 'Enhancing...' : 'Clean & Resize Signature'}
          </button>
        )}
      </div>

      {error && <p className="text-sm text-rose-300">{error}</p>}

      {result && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-slate-900/80 p-4">
          <div className="flex items-center gap-4">
            <img
              src={result.dataUrl}
              alt="Processed signature preview"
              className="h-16 w-auto rounded border border-slate-700 bg-white p-1"
            />
            <div className="text-xs space-y-1">
              <p className="font-mono font-semibold text-emerald-400 tabular-nums">
                Ready: {result.kb.toFixed(1)} KB
              </p>
              <p className="text-slate-400">Pure white background · 10KB–20KB compliant</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => downloadBlob(result.blob, `jit-signature-${Math.round(result.kb)}kb.jpg`)}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors cursor-pointer shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download JPG
          </button>
        </div>
      )}
    </div>
  );
};

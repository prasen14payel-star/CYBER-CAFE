import React, { useState } from 'react';
import { Upload, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { PDFDocument } from 'pdf-lib';
import {
  downloadBlob,
  ensurePdfJsWorker,
  pdfjsLib,
} from '../../utils/canvasAndPdfHelpers';

export const PdfCompressorTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [targetKb, setTargetKb] = useState<number>(200);
  const [customKb, setCustomKb] = useState<number>(150);
  const [useCustom, setUseCustom] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [result, setResult] = useState<{ blob: Blob; kb: number; pages: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCompress = async () => {
    if (!file) return;
    setProcessing(true);
    setError(null);
    setResult(null);

    try {
      const budgetKb = useCustom ? Math.max(30, customKb) : targetKb;
      const arrayBuf = await file.arrayBuffer();

      // Quick structural optimization via pdf-lib first
      try {
        const srcDoc = await PDFDocument.load(arrayBuf, { ignoreEncryption: true });
        srcDoc.setTitle('');
        srcDoc.setAuthor('');
        srcDoc.setSubject('');
        const optimizedBytes = await srcDoc.save({ useObjectStreams: true });
        if (optimizedBytes.byteLength / 1024 <= budgetKb) {
          const cleanBytes = new Uint8Array(optimizedBytes);
          const blob = new Blob([cleanBytes], { type: 'application/pdf' });
          setResult({
            blob,
            kb: blob.size / 1024,
            pages: srcDoc.getPageCount(),
          });
          setProcessing(false);
          return;
        }
      } catch {
        // Proceed with rasterized re-encoding via pdfjs-dist
      }

      ensurePdfJsWorker();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuf.slice(0) });
      const pdfDoc = await loadingTask.promise;
      const numPages = pdfDoc.numPages;

      // Try progressive DPI scale + JPEG quality profiles until <= budgetKb
      const profiles = [
        { scale: 1.35, quality: 0.72 },
        { scale: 1.15, quality: 0.58 },
        { scale: 1.0, quality: 0.48 },
        { scale: 0.85, quality: 0.38 },
        { scale: 0.72, quality: 0.3 },
        { scale: 0.6, quality: 0.22 },
      ];

      let bestBlob: Blob | null = null;

      for (const profile of profiles) {
        setProgressText(`Optimizing ${numPages} page(s) at ${Math.round(profile.quality * 100)}% quality...`);
        let outPdf: jsPDF | null = null;

        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
          const page = await pdfDoc.getPage(pageNum);
          const viewport = page.getViewport({ scale: profile.scale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(100, Math.floor(viewport.width));
          canvas.height = Math.max(100, Math.floor(viewport.height));
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          await page.render({ canvas, canvasContext: ctx, viewport }).promise;
          const imgData = canvas.toDataURL('image/jpeg', profile.quality);

          const wMm = (viewport.width / profile.scale) * (25.4 / 72);
          const hMm = (viewport.height / profile.scale) * (25.4 / 72);
          const orientation = wMm > hMm ? 'landscape' : 'portrait';

          if (!outPdf) {
            outPdf = new jsPDF({
              orientation,
              unit: 'mm',
              format: [wMm, hMm],
              compress: true,
            });
          } else {
            outPdf.addPage([wMm, hMm], orientation);
          }
          outPdf.addImage(imgData, 'JPEG', 0, 0, wMm, hMm, undefined, 'FAST');
        }

        if (outPdf) {
          const blob = outPdf.output('blob');
          bestBlob = blob;
          if (blob.size / 1024 <= budgetKb) {
            break;
          }
        }
      }

      if (!bestBlob) throw new Error('Unable to compress PDF.');
      setResult({
        blob: bestBlob,
        kb: bestBlob.size / 1024,
        pages: numPages,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not compress this PDF. Ensure it is not password-locked.'
      );
    } finally {
      setProcessing(false);
      setProgressText('');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {[100, 200, 500].map((kb) => (
          <button
            key={kb}
            type="button"
            onClick={() => {
              setUseCustom(false);
              setTargetKb(kb);
            }}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              !useCustom && targetKb === kb
                ? 'bg-emerald-500 text-slate-950'
                : 'border border-slate-700 bg-slate-900 text-slate-200 hover:border-emerald-400'
            }`}
          >
            Target &lt; {kb} KB
          </button>
        ))}

        <button
          type="button"
          onClick={() => setUseCustom(true)}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            useCustom
              ? 'bg-emerald-500 text-slate-950'
              : 'border border-slate-700 bg-slate-900 text-slate-200 hover:border-emerald-400'
          }`}
        >
          Custom KB
        </button>

        {useCustom && (
          <input
            type="number"
            min={30}
            max={5000}
            value={customKb}
            onChange={(e) => setCustomKb(Number(e.target.value))}
            aria-label="Custom target KB"
            className="w-28 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm text-white"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-emerald-500/60 bg-slate-900/70 px-4 py-3 text-sm font-medium text-emerald-300 hover:bg-slate-900 cursor-pointer">
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>
            {file ? `${file.name} (${(file.size / 1024).toFixed(0)} KB)` : 'Choose PDF File'}
          </span>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                setResult(null);
                setError(null);
              }
            }}
            className="hidden"
          />
        </label>

        {file && (
          <button
            type="button"
            onClick={handleCompress}
            disabled={processing}
            className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {processing ? 'Compressing PDF...' : 'Reduce PDF Size'}
          </button>
        )}
      </div>

      {progressText && <p className="text-xs font-mono text-cyan-300">{progressText}</p>}
      {error && <p className="text-sm text-rose-300">{error}</p>}

      {result && file && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-slate-900/80 p-4">
          <div className="space-y-1 text-xs">
            <p className="font-mono text-emerald-400 font-semibold tabular-nums">
              Compressed Size: {result.kb.toFixed(1)} KB ({result.pages} page{result.pages > 1 ? 's' : ''})
            </p>
            <p className="font-mono text-slate-400 tabular-nums">
              Original: {(file.size / 1024).toFixed(1)} KB · Saved{' '}
              {Math.max(0, Math.round(((file.size - result.blob.size) / file.size) * 100))}%
            </p>
          </div>

          <button
            type="button"
            onClick={() => downloadBlob(result.blob, `jit-compressed-${Math.round(result.kb)}kb.pdf`)}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PDF
          </button>
        </div>
      )}
    </div>
  );
};

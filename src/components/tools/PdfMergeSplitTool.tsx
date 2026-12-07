import React, { useState } from 'react';
import { Upload, Download, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { downloadBlob, parsePageRanges } from '../../utils/canvasAndPdfHelpers';

export const PdfMergeSplitTool: React.FC = () => {
  const [mode, setMode] = useState<'merge' | 'split'>('merge');

  // Merge state
  const [mergeFiles, setMergeFiles] = useState<File[]>([]);
  const [merging, setMerging] = useState(false);

  // Split state
  const [splitFile, setSplitFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [pageRange, setPageRange] = useState('1');
  const [splitting, setSplitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMergeAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    if (picked.length > 0) {
      setMergeFiles((prev) => [...prev, ...picked]);
      setError(null);
    }
  };

  const moveMergeFile = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= mergeFiles.length) return;
    setMergeFiles((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const handleMergeRun = async () => {
    if (mergeFiles.length < 2) return;
    setMerging(true);
    setError(null);
    try {
      const mergedPdf = await PDFDocument.create();
      for (const f of mergeFiles) {
        const bytes = await f.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const copiedPages = await mergedPdf.copyPages(doc, doc.getPageIndices());
        copiedPages.forEach((p) => mergedPdf.addPage(p));
      }
      const outBytes = await mergedPdf.save();
      downloadBlob(
        new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }),
        `jit-merged-${mergeFiles.length}files.pdf`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDFs.');
    } finally {
      setMerging(false);
    }
  };

  const handleSplitSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setError(null);
    try {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const count = doc.getPageCount();
      setSplitFile(f);
      setTotalPages(count);
      setPageRange(count > 1 ? `1-${Math.min(2, count)}` : '1');
    } catch {
      setError('Could not read PDF file. Ensure it is not password protected.');
    }
  };

  const handleSplitRun = async () => {
    if (!splitFile || totalPages === 0) return;
    setSplitting(true);
    setError(null);
    try {
      const indices = parsePageRanges(pageRange, totalPages);
      if (indices.length === 0) {
        setError(`Enter valid page numbers between 1 and ${totalPages} (e.g., 1-2, 4).`);
        setSplitting(false);
        return;
      }
      const bytes = await splitFile.arrayBuffer();
      const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(srcDoc, indices);
      copied.forEach((p) => outDoc.addPage(p));
      const outBytes = await outDoc.save();
      downloadBlob(
        new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }),
        `jit-extracted-pages-${indices.map((i) => i + 1).join('_')}.pdf`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract pages.');
    } finally {
      setSplitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('merge');
            setError(null);
          }}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'merge'
              ? 'bg-cyan-500 text-slate-950'
              : 'border border-slate-700 bg-slate-900 text-slate-300'
          }`}
        >
          Merge Multiple PDFs
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('split');
            setError(null);
          }}
          className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'split'
              ? 'bg-cyan-500 text-slate-950'
              : 'border border-slate-700 bg-slate-900 text-slate-300'
          }`}
        >
          Split / Extract PDF Pages
        </button>
      </div>

      {mode === 'merge' ? (
        <div className="space-y-4">
          <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-cyan-500/60 bg-slate-900/70 px-4 py-3 text-sm font-medium text-cyan-300 hover:bg-slate-900 cursor-pointer">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Add PDF Files (2 or more)</span>
            <input
              type="file"
              accept="application/pdf"
              multiple
              onChange={handleMergeAdd}
              className="hidden"
            />
          </label>

          {mergeFiles.length > 0 && (
            <ul className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900/60">
              {mergeFiles.map((f, idx) => (
                <li
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                >
                  <span className="truncate text-slate-200">
                    <span className="font-mono text-xs text-cyan-400 mr-2">#{idx + 1}</span>
                    {f.name}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveMergeFile(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move up"
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMergeFile(idx, 1)}
                      disabled={idx === mergeFiles.length - 1}
                      aria-label="Move down"
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMergeFiles((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove PDF"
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
              onClick={handleMergeRun}
              disabled={mergeFiles.length < 2 || merging}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {merging ? 'Merging...' : `Merge & Download PDF (${mergeFiles.length})`}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-cyan-500/60 bg-slate-900/70 px-4 py-3 text-sm font-medium text-cyan-300 hover:bg-slate-900 cursor-pointer">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>
              {splitFile ? `${splitFile.name} (${totalPages} pages)` : 'Choose PDF to Split'}
            </span>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleSplitSelect}
              className="hidden"
            />
          </label>

          {splitFile && totalPages > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Pages to Extract (1 to {totalPages}, e.g., 1-3, 5)
                </label>
                <input
                  type="text"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  placeholder="1-2, 4"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-sm text-white"
                />
              </div>

              <button
                type="button"
                onClick={handleSplitRun}
                disabled={splitting}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {splitting ? 'Extracting...' : 'Extract & Download PDF'}
              </button>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-sm text-rose-300">{error}</p>}
    </div>
  );
};

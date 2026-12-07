import * as pdfjsLib from 'pdfjs-dist';

let pdfWorkerInitialized = false;

export function ensurePdfJsWorker(): void {
  if (pdfWorkerInitialized) return;
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();
  pdfWorkerInitialized = true;
}

export { pdfjsLib };

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not decode image file.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType = 'image/jpeg',
  quality = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas export failed.'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

export async function compressCanvasToTargetKb(
  sourceCanvas: HTMLCanvasElement,
  minKb: number,
  maxKb: number
): Promise<{ blob: Blob; dataUrl: string; kb: number; quality: number }> {
  let workingCanvas = sourceCanvas;
  let bestBlob: Blob | null = null;
  let bestQuality = 0.9;

  for (let scaleAttempt = 0; scaleAttempt < 4; scaleAttempt++) {
    let low = 0.08;
    let high = 0.96;

    for (let iter = 0; iter < 9; iter++) {
      const mid = (low + high) / 2;
      const blob = await canvasToBlob(workingCanvas, 'image/jpeg', mid);
      const kb = blob.size / 1024;
      bestBlob = blob;
      bestQuality = mid;

      if (kb >= minKb && kb <= maxKb) {
        return {
          blob,
          dataUrl: URL.createObjectURL(blob),
          kb,
          quality: mid,
        };
      }
      if (kb > maxKb) {
        high = mid;
      } else {
        low = mid;
      }
    }

    // Check closest under maxKb at low
    const lowBlob = await canvasToBlob(workingCanvas, 'image/jpeg', low);
    if (lowBlob.size / 1024 <= maxKb) {
      return {
        blob: lowBlob,
        dataUrl: URL.createObjectURL(lowBlob),
        kb: lowBlob.size / 1024,
        quality: low,
      };
    }

    // Downscale slightly if even lowest quality exceeds maxKb
    const scaled = document.createElement('canvas');
    scaled.width = Math.max(80, Math.round(workingCanvas.width * 0.8));
    scaled.height = Math.max(80, Math.round(workingCanvas.height * 0.8));
    const ctx = scaled.getContext('2d');
    if (!ctx) break;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, scaled.width, scaled.height);
    ctx.drawImage(workingCanvas, 0, 0, scaled.width, scaled.height);
    workingCanvas = scaled;
  }

  const finalBlob = bestBlob ?? (await canvasToBlob(workingCanvas, 'image/jpeg', 0.6));
  return {
    blob: finalBlob,
    dataUrl: URL.createObjectURL(finalBlob),
    kb: finalBlob.size / 1024,
    quality: bestQuality,
  };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function parsePageRanges(rangeStr: string, totalPages: number): number[] {
  const indices = new Set<number>();
  const parts = rangeStr
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [startRaw, endRaw] = part.split('-').map((n) => parseInt(n.trim(), 10));
      if (!Number.isNaN(startRaw) && !Number.isNaN(endRaw)) {
        const start = Math.max(1, Math.min(startRaw, endRaw));
        const end = Math.min(totalPages, Math.max(startRaw, endRaw));
        for (let p = start; p <= end; p++) {
          indices.add(p - 1);
        }
      }
    } else {
      const single = parseInt(part, 10);
      if (!Number.isNaN(single) && single >= 1 && single <= totalPages) {
        indices.add(single - 1);
      }
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

/**
 * Lightweight color helpers used for ambient glow extraction and gradients.
 */

export type RGB = { r: number; g: number; b: number };

export function rgbToString({ r, g, b }: RGB, alpha = 1): string {
  return alpha === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function clamp(n: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, n));
}

export function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const k = clamp(t);
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k),
  };
}

export const FLAME: RGB = { r: 255, g: 106, b: 0 };
export const INK: RGB = { r: 6, g: 7, b: 11 };

/**
 * Extract a single dominant RGB color from an <img> element by averaging
 * pixels on a downscaled canvas. Falls back to FLAME on any failure.
 */
export async function extractDominantColor(src: string): Promise<RGB> {
  return new Promise((resolve) => {
    if (!src) return resolve(FLAME);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 32;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(FLAME);
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let r = 0,
          g = 0,
          b = 0,
          count = 0;
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 200) continue;
          // de-emphasise low-saturation samples
          const cr = data[i],
            cg = data[i + 1],
            cb = data[i + 2];
          const max = Math.max(cr, cg, cb),
            min = Math.min(cr, cg, cb);
          const sat = max === 0 ? 0 : (max - min) / max;
          const w = 0.4 + sat * 1.6;
          r += cr * w;
          g += cg * w;
          b += cb * w;
          count += w;
        }
        if (!count) return resolve(FLAME);
        resolve({
          r: Math.round(r / count),
          g: Math.round(g / count),
          b: Math.round(b / count),
        });
      } catch {
        resolve(FLAME);
      }
    };
    img.onerror = () => resolve(FLAME);
    img.src = src;
  });
}

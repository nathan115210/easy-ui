/** Color helpers shared by the token build, the contrast check and the Figma payload. */

/**
 * Parse #RRGGBB / rgb() / rgba() into 0–255 channels and a 0–1 alpha.
 * @param {string} value
 */
export function parseColor(value) {
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }
  const m = /^rgba?\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})(?:,\s*(\d*\.?\d+))?\s*\)$/i.exec(value);
  const color = m && { r: +m[1], g: +m[2], b: +m[3], a: +(m[4] ?? 1) };
  if (!color || Math.max(color.r, color.g, color.b) > 255 || color.a > 1)
    throw new Error(`Unsupported color value: ${value}`);
  return color;
}

/** @param {{ r: number, g: number, b: number }} color */
export const toHex = ({ r, g, b }) =>
  '#' +
  [r, g, b]
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

/**
 * sRGB color → CSS `oklch()` (OKLab, Björn Ottosson). Derived, never hand-written, so it cannot drift from hex.
 * @param {string} value
 */
export function toOklch(value) {
  const { r, g, b, a } = parseColor(value);
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const Bk = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, Bk);
  const h = C < 0.0001 ? 0 : ((Math.atan2(Bk, A) * 180) / Math.PI + 360) % 360;
  const alpha = a < 1 ? ` / ${+a.toFixed(3)}` : '';
  return `oklch(${+(L * 100).toFixed(2)}% ${+C.toFixed(4)} ${+h.toFixed(2)}${alpha})`;
}

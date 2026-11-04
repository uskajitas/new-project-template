// Any CSS colour the picker writes (hex with 3, 4, 6 or 8 digits, rgb/rgba, hsl/hsla) as red,
// green and blue (0-255) and alpha (0-1). Null when the text is not one of those.

export function toRgba(text: string): [number, number, number, number] | null {
  const value = text.trim();
  const hex = value.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hex) {
    let digits = hex[1];
    if (digits.length <= 4) digits = [...digits].map((d) => d + d).join('');
    const n = (i: number) => parseInt(digits.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), digits.length === 8 ? n(6) / 255 : 1];
  }
  const fn = value.match(/^(rgba?|hsla?)\(\s*([^)]*)\)$/i);
  if (!fn) return null;
  const parts = fn[2].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const num = (part: string) => parseFloat(part);
  const alpha = parts[3] === undefined ? 1 : part01(parts[3]);
  if (fn[1].toLowerCase().startsWith('rgb')) {
    const [r, g, b] = parts
      .slice(0, 3)
      .map((part) => (part.endsWith('%') ? (num(part) / 100) * 255 : num(part)));
    if ([r, g, b].some(Number.isNaN)) return null;
    return [clamp255(r), clamp255(g), clamp255(b), alpha];
  }
  const h = ((num(parts[0]) % 360) + 360) % 360;
  const s = Math.max(0, Math.min(1, num(parts[1]) / 100));
  const l = Math.max(0, Math.min(1, num(parts[2]) / 100));
  if ([h, s, l].some(Number.isNaN)) return null;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [clamp255(f(0) * 255), clamp255(f(8) * 255), clamp255(f(4) * 255), alpha];
}

const clamp255 = (n: number) => Math.round(Math.max(0, Math.min(255, n)));
const part01 = (part: string) => {
  const n = part.endsWith('%') ? parseFloat(part) / 100 : parseFloat(part);
  return Number.isNaN(n) ? 1 : Math.max(0, Math.min(1, n));
};

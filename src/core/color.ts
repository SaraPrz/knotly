// Color utilities: sRGB <-> linear <-> OKLab, distances, readable text colors.
export type RGB = [number, number, number];
export type Lab = [number, number, number];

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hexToRgb(hex: string): RGB {
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(rgb: RGB): string {
  return (
    '#' +
    rgb
      .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function isHex(s: string): boolean {
  return /^#?[0-9a-fA-F]{6}$/.test(s.trim()) || /^#?[0-9a-fA-F]{3}$/.test(s.trim());
}

export function normHex(s: string): string {
  return rgbToHex(hexToRgb(s));
}

const LIN = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
export function srgbToLinear8(v: number): number {
  return LIN[clamp(Math.round(v), 0, 255)];
}
export function linearToSrgb8(v: number): number {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(Math.max(v, 0), 1 / 2.4) - 0.055;
  return clamp(Math.round(c * 255), 0, 255);
}

export function linearToOklab(r: number, g: number, b: number): Lab {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function oklabToLinear(L: number, a: number, b: number): RGB {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function rgbToOklab(rgb: RGB): Lab {
  return linearToOklab(srgbToLinear8(rgb[0]), srgbToLinear8(rgb[1]), srgbToLinear8(rgb[2]));
}

export function oklabToRgb(lab: Lab): RGB {
  const lin = oklabToLinear(lab[0], lab[1], lab[2]);
  return [linearToSrgb8(lin[0]), linearToSrgb8(lin[1]), linearToSrgb8(lin[2])];
}

export function hexToLab(hex: string): Lab {
  return rgbToOklab(hexToRgb(hex));
}

export function labDist(a: Lab, b: Lab): number {
  const dl = a[0] - b[0];
  const da = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dl * dl + da * da + db * db);
}

export function hexDist(a: string, b: string): number {
  return labDist(hexToLab(a), hexToLab(b));
}

export function relLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * srgbToLinear8(r) + 0.7152 * srgbToLinear8(g) + 0.0722 * srgbToLinear8(b);
}

export function contrastRatio(a: string, b: string): number {
  const la = relLuminance(a);
  const lb = relLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Black-ish or white text, whichever reads better on the given color. */
export function inkOn(hex: string): string {
  return contrastRatio(hex, '#1f1712') >= contrastRatio(hex, '#ffffff') ? '#1f1712' : '#ffffff';
}

/** Lighten (amt>0) or darken (amt<0) in OKLab lightness. */
export function shade(hex: string, amt: number): string {
  const lab = hexToLab(hex);
  lab[0] = clamp(lab[0] + amt, 0, 1);
  return rgbToHex(oklabToRgb(lab));
}

export function mixHex(a: string, b: string, t: number): string {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
}

/** Approximate embroidery-floss style palette (generic names, colors are approximations). */
export const THREAD_COLORS: { hex: string; en: string; fa: string }[] = [
  { hex: '#ffffff', en: 'White', fa: 'سفید' },
  { hex: '#f3ead8', en: 'Cream', fa: 'کرم' },
  { hex: '#e8d3b0', en: 'Sand', fa: 'شنی' },
  { hex: '#c9a27a', en: 'Tan', fa: 'نخودی تیره' },
  { hex: '#8b5a3c', en: 'Cinnamon', fa: 'دارچینی' },
  { hex: '#5a3a28', en: 'Chocolate', fa: 'شکلاتی' },
  { hex: '#2b2220', en: 'Espresso', fa: 'قهوه‌ای تیره' },
  { hex: '#111111', en: 'Black', fa: 'مشکی' },
  { hex: '#6e6e6e', en: 'Steel grey', fa: 'طوسی' },
  { hex: '#b9b9b9', en: 'Pearl grey', fa: 'طوسی روشن' },
  { hex: '#fff3a6', en: 'Lemon', fa: 'لیمویی' },
  { hex: '#f6d13a', en: 'Sunflower', fa: 'آفتابگردانی' },
  { hex: '#e9a23b', en: 'Mustard', fa: 'خردلی' },
  { hex: '#f28c28', en: 'Tangerine', fa: 'نارنجی' },
  { hex: '#e8673c', en: 'Coral', fa: 'مرجانی' },
  { hex: '#c4452f', en: 'Brick', fa: 'آجری' },
  { hex: '#d7262e', en: 'Red', fa: 'قرمز' },
  { hex: '#8c1c2b', en: 'Wine', fa: 'زرشکی' },
  { hex: '#f7c6cf', en: 'Blush', fa: 'صورتی روشن' },
  { hex: '#ef8fa8', en: 'Rose', fa: 'گلبهی' },
  { hex: '#e0457b', en: 'Fuchsia', fa: 'سرخابی' },
  { hex: '#c9a7e0', en: 'Lavender', fa: 'یاسی' },
  { hex: '#8a5cb8', en: 'Violet', fa: 'بنفش' },
  { hex: '#4b2e6f', en: 'Plum', fa: 'بادمجانی' },
  { hex: '#bfe0f2', en: 'Ice blue', fa: 'آبی یخی' },
  { hex: '#6fb7e0', en: 'Sky', fa: 'آسمانی' },
  { hex: '#2f7fc1', en: 'Cobalt', fa: 'آبی' },
  { hex: '#1f3f7a', en: 'Navy', fa: 'سرمه‌ای' },
  { hex: '#43b7a8', en: 'Turquoise', fa: 'فیروزه‌ای' },
  { hex: '#1f7a73', en: 'Teal', fa: 'سبز کله‌غازی' },
  { hex: '#cfe8b0', en: 'Mint', fa: 'نعنایی' },
  { hex: '#86c35a', en: 'Lime', fa: 'سبز روشن' },
  { hex: '#3f8f45', en: 'Leaf', fa: 'سبز برگی' },
  { hex: '#2a5a35', en: 'Forest', fa: 'سبز جنگلی' },
  { hex: '#8a9a5b', en: 'Olive', fa: 'زیتونی' },
  { hex: '#a7b8a0', en: 'Sage', fa: 'سبز مریمی' },
];

export function nearestThread(hex: string): { hex: string; en: string; fa: string } {
  const lab = hexToLab(hex);
  let best = THREAD_COLORS[0];
  let bd = Infinity;
  for (const t of THREAD_COLORS) {
    const d = labDist(lab, hexToLab(t.hex));
    if (d < bd) {
      bd = d;
      best = t;
    }
  }
  return best;
}

export function colorName(hex: string, lang: 'en' | 'fa'): string {
  const t = nearestThread(hex);
  const d = hexDist(hex, t.hex);
  const name = lang === 'fa' ? t.fa : t.en;
  return d < 0.03 ? name : lang === 'fa' ? `نزدیک به ${name}` : `${name}-ish`;
}

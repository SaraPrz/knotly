// PNG pattern sheets, printable PDF (pages rasterised so Persian text renders correctly),
// and JSON project import/export.
import type { Plan, Project, WeaveGrid } from './types';
import type { Measurements } from './calc';
import { inkOn, colorName } from './color';
import { letter, rowSummary, type Lang } from './instructions';
import { renderBracelet } from './render';

const FONT = (lang: Lang, size: number, weight = 400) =>
  `${weight} ${size}px ${lang === 'fa' ? '"Vazirmatn","Vazir",Tahoma,"Noto Naskh Arabic","DejaVu Sans",sans-serif' : '"DM Sans","Helvetica Neue",Arial,sans-serif'}`;

/** Numbered weaving grid: rows top->bottom, base strings left->right with direction arrows and edge knot types. */
export function drawPatternGrid(ctx: CanvasRenderingContext2D, grid: WeaveGrid, plan: Plan, x0: number, y0: number, cell: number, aspect: number, rowFrom: number, rowTo: number, lang: Lang) {
  const W = grid.cols;
  const ch = cell * aspect;
  const nf = new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US').format;
  ctx.save();
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // column numbers
  ctx.font = FONT(lang, Math.max(8, cell * 0.42), 600);
  ctx.fillStyle = '#5b4a3c';
  for (let c = 0; c < W; c++) ctx.fillText(nf(c + 1), x0 + c * cell + cell / 2, y0 - cell * 0.45);
  for (let r = rowFrom; r <= rowTo; r++) {
    const y = y0 + (r - rowFrom) * ch;
    const dir = r % 2 ? 'R' : 'L';
    ctx.fillStyle = '#5b4a3c';
    ctx.font = FONT(lang, Math.max(8, ch * 0.5), 600);
    ctx.textAlign = 'right';
    ctx.fillText(nf(r), x0 - cell * 0.9, y + ch / 2);
    ctx.textAlign = 'center';
    ctx.fillText(dir === 'R' ? '→' : '←', x0 - cell * 0.45, y + ch / 2);
    for (let c = 0; c < W; c++) {
      const v = grid.cells[(r - 1) * W + c];
      const hex = grid.palette[v];
      ctx.fillStyle = hex;
      ctx.fillRect(x0 + c * cell, y, cell, ch);
      ctx.strokeStyle = 'rgba(60,40,30,.35)';
      ctx.lineWidth = 0.6;
      ctx.strokeRect(x0 + c * cell, y, cell, ch);
      if (cell >= 11) {
        ctx.fillStyle = inkOn(hex);
        ctx.globalAlpha = 0.75;
        ctx.font = FONT(lang, Math.max(7, cell * 0.36), 600);
        const k = plan.knots[plan.rowStart[r - 1] + (dir === 'R' ? c : W - 1 - c)];
        const label = k.type === 'BF' || k.type === 'FB' ? k.type : letter(v);
        ctx.fillText(label, x0 + c * cell + cell / 2, y + ch / 2 + 0.5);
        ctx.globalAlpha = 1;
      }
    }
    if (r % 5 === 0) {
      ctx.strokeStyle = 'rgba(60,40,30,.8)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x0, y + ch);
      ctx.lineTo(x0 + W * cell, y + ch);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function patternPNG(grid: WeaveGrid, plan: Plan, aspect: number, lang: Lang, title: string): HTMLCanvasElement {
  const cell = 22;
  const W = grid.cols;
  const legendH = 40 + Math.ceil(plan.threads.length / 3) * 30;
  const c = document.createElement('canvas');
  c.width = Math.max(520, W * cell + 140);
  c.height = Math.ceil(grid.rows * cell * aspect + 110 + legendH);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fbf7f0';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#2b2118';
  ctx.font = FONT(lang, 20, 700);
  ctx.textAlign = lang === 'fa' ? 'right' : 'left';
  ctx.direction = lang === 'fa' ? 'rtl' : 'ltr';
  ctx.fillText(title, lang === 'fa' ? c.width - 20 : 20, 32);
  legend(ctx, plan, 20, 52, c.width - 40, lang);
  drawPatternGrid(ctx, grid, plan, 80, 60 + legendH + 10, cell, aspect, 1, grid.rows, lang);
  return c;
}

function legend(ctx: CanvasRenderingContext2D, plan: Plan, x: number, y: number, w: number, lang: Lang) {
  const colsN = 3;
  const cw = w / colsN;
  ctx.save();
  ctx.direction = lang === 'fa' ? 'rtl' : 'ltr';
  const items = [{ c: plan.baseColor, base: true }, ...plan.threads.map((t) => ({ c: t.color, base: false }))];
  items.forEach((it, i) => {
    const col = i % colsN, row = Math.floor(i / colsN);
    const xx = lang === 'fa' ? x + w - (col + 1) * cw : x + col * cw;
    const yy = y + row * 30;
    ctx.fillStyle = plan.palette[it.c];
    ctx.fillRect(lang === 'fa' ? xx + cw - 26 : xx, yy, 22, 22);
    ctx.strokeStyle = 'rgba(0,0,0,.3)';
    ctx.strokeRect(lang === 'fa' ? xx + cw - 26 : xx, yy, 22, 22);
    ctx.fillStyle = '#2b2118';
    ctx.font = FONT(lang, 13, 500);
    ctx.textAlign = lang === 'fa' ? 'right' : 'left';
    const label = it.base
      ? lang === 'fa' ? `نخ‌های پایه (${colorName(plan.palette[it.c], lang)})` : `Base strings (${colorName(plan.palette[it.c], lang)})`
      : `${letter(it.c)} · ${colorName(plan.palette[it.c], lang)}`;
    ctx.fillText(label, lang === 'fa' ? xx + cw - 32 : xx + 30, yy + 15);
  });
  ctx.restore();
}

export interface PdfText {
  title: string;
  subtitle: string;
  specs: [string, string][];
  threadsTitle: string;
  threads: [string, string, string][]; // swatch hex, label, length
  gridTitle: string;
  rowsTitle: string;
  notes: string[];
  page: string;
}

/** Build A4 pages on canvas, then pack them into a PDF with pdf-lib. */
export async function buildPDF(grid: WeaveGrid, plan: Plan, aspect: number, lang: Lang, txt: PdfText, previewPx = 6): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const PW = 1240, PH = 1754; // A4 @150dpi
  const M = 80;
  const pages: HTMLCanvasElement[] = [];
  const rtl = lang === 'fa';
  const newPage = () => {
    const c = document.createElement('canvas');
    c.width = PW;
    c.height = PH;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, PW, PH);
    ctx.direction = rtl ? 'rtl' : 'ltr';
    pages.push(c);
    return ctx;
  };
  const text = (ctx: CanvasRenderingContext2D, s: string, y: number, size: number, weight = 400, color = '#2b2118') => {
    ctx.font = FONT(lang, size, weight);
    ctx.fillStyle = color;
    ctx.textAlign = rtl ? 'right' : 'left';
    ctx.fillText(s, rtl ? PW - M : M, y);
  };
  const wrap = (ctx: CanvasRenderingContext2D, s: string, y: number, size: number, maxW: number): number => {
    ctx.font = FONT(lang, size);
    const words = s.split(' ');
    let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) {
        text(ctx, line, y, size);
        y += size * 1.45;
        line = w;
      } else line = t;
    }
    if (line) {
      text(ctx, line, y, size);
      y += size * 1.45;
    }
    return y;
  };

  // Page 1: overview
  let ctx = newPage();
  text(ctx, 'Knotly', M + 10, 26, 700, '#c4623a');
  text(ctx, txt.title, M + 64, 44, 700);
  text(ctx, txt.subtitle, M + 104, 22, 400, '#6b5a4c');
  const prev = renderBracelet(grid, plan, { px: previewPx, aspect, view: 'front', shape: 'flat', closure: 'braids', ends: true, baseColor: plan.palette[plan.baseColor], background: '#ffffff' });
  const pw = PW - 2 * M;
  const ph = Math.min(360, (prev.height * pw) / prev.width);
  const pwS = (prev.width * ph) / prev.height;
  ctx.drawImage(prev, (PW - pwS) / 2, M + 140, pwS, ph);
  let y = M + 140 + ph + 60;
  txt.specs.forEach(([k, v], i) => {
    const col = i % 2;
    const xx = rtl ? PW - M - col * (pw / 2) : M + col * (pw / 2);
    ctx.font = FONT(lang, 20, 400);
    ctx.fillStyle = '#6b5a4c';
    ctx.textAlign = rtl ? 'right' : 'left';
    ctx.fillText(k, xx, y);
    ctx.font = FONT(lang, 24, 700);
    ctx.fillStyle = '#2b2118';
    ctx.fillText(v, xx, y + 30);
    if (col === 1) y += 78;
  });
  if (txt.specs.length % 2) y += 78;
  y += 10;
  text(ctx, txt.threadsTitle, y, 28, 700);
  y += 40;
  for (const [hex, label, len] of txt.threads) {
    ctx.fillStyle = hex;
    const sx = rtl ? PW - M - 36 : M;
    ctx.fillRect(sx, y - 24, 36, 30);
    ctx.strokeStyle = '#999';
    ctx.strokeRect(sx, y - 24, 36, 30);
    ctx.font = FONT(lang, 21);
    ctx.fillStyle = '#2b2118';
    ctx.textAlign = rtl ? 'right' : 'left';
    ctx.fillText(label, rtl ? PW - M - 52 : M + 52, y);
    ctx.textAlign = rtl ? 'left' : 'right';
    ctx.fillText(len, rtl ? M : PW - M, y);
    y += 44;
  }
  y += 16;
  for (const n of txt.notes) y = wrap(ctx, '• ' + n, y, 18, pw) + 4;

  // Grid pages
  const cell = Math.min(36, Math.floor((PW - 2 * M - 120) / grid.cols));
  const ch = cell * aspect;
  const rowsPerPage = Math.floor((PH - 2 * M - 120) / ch);
  for (let r0 = 1; r0 <= grid.rows; r0 += rowsPerPage) {
    ctx = newPage();
    text(ctx, `${txt.gridTitle} — ${r0}–${Math.min(grid.rows, r0 + rowsPerPage - 1)}`, M + 10, 26, 700);
    const gx = (PW - grid.cols * cell) / 2 + 30;
    drawPatternGrid(ctx, grid, plan, gx, M + 80, cell, aspect, r0, Math.min(grid.rows, r0 + rowsPerPage - 1), lang);
  }
  // Written instructions
  ctx = newPage();
  text(ctx, txt.rowsTitle, M + 10, 28, 700);
  y = M + 70;
  for (let r = 1; r <= grid.rows; r++) {
    if (y > PH - M) {
      ctx = newPage();
      y = M + 20;
    }
    const nf = new Intl.NumberFormat(rtl ? 'fa-IR' : 'en-US').format;
    ctx.font = FONT(lang, 19, 700);
    ctx.fillStyle = '#c4623a';
    ctx.textAlign = rtl ? 'right' : 'left';
    ctx.fillText(nf(r), rtl ? PW - M : M, y);
    ctx.font = FONT(lang, 19);
    ctx.fillStyle = '#2b2118';
    // the summary itself is LTR (knot order on the grid)
    ctx.direction = 'ltr';
    ctx.textAlign = rtl ? 'right' : 'left';
    ctx.fillText(rowSummary(plan, r, lang), rtl ? PW - M - 60 : M + 60, y);
    ctx.direction = rtl ? 'rtl' : 'ltr';
    y += 32;
  }
  // page numbers
  pages.forEach((p, i) => {
    const c2 = p.getContext('2d')!;
    c2.font = FONT(lang, 16);
    c2.fillStyle = '#9a8a7c';
    c2.textAlign = 'center';
    c2.fillText(`${txt.page} ${i + 1}/${pages.length}`, PW / 2, PH - 36);
  });

  const pdf = await PDFDocument.create();
  pdf.setTitle(txt.title);
  pdf.setCreator('Knotly');
  for (const p of pages) {
    const data = await new Promise<ArrayBuffer>((res) => p.toBlob((b) => b!.arrayBuffer().then(res), 'image/jpeg', 0.9));
    const img = await pdf.embedJpg(data);
    const page = pdf.addPage([595.28, 841.89]);
    page.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
  }
  const bytes = await pdf.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

// ---------- JSON ----------
export function exportProjectsJSON(projects: Project[]): Blob {
  const data = { app: 'knotly', format: 1, exportedAt: new Date().toISOString(), projects: projects.map((p) => ({ ...p, thumb: undefined })) };
  return new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
}

export function parseProjectsJSON(text: string): Project[] {
  const data = JSON.parse(text);
  const list: any[] = Array.isArray(data) ? data : data.projects ? data.projects : data.motif ? [data] : [];
  if (!list.length) throw new Error('No projects found');
  return list.map((p) => {
    const m = p.motif;
    if (!m || !Number.isInteger(m.w) || !Number.isInteger(m.h) || !Array.isArray(m.cells) || m.cells.length !== m.w * m.h) throw new Error('Invalid motif');
    if (!Array.isArray(m.palette) || !m.palette.length) throw new Error('Invalid palette');
    if (m.cells.some((v: any) => !Number.isInteger(v) || v < 0 || v >= m.palette.length)) throw new Error('Invalid cell colour');
    if (m.w > 200 || m.h > 200) throw new Error('Too large');
    return p as Project;
  });
}

export const _measure = (m: Measurements) => m; // keep type import used

// Lớp KHUÔN (đường bế CutContour, nếp gấp Fold, đường xé Perf) trong SVG thiết kế → vẽ lại thành VECTOR trên PDF in,
// màu pha (Separation) để máy cắt/bế nhận đường, thay vì nằm lẫn trong ảnh raster.
// Quy ước engine Mivy: <g id="CutContour">, <g id="Fold">/<g id="FoldValley">, <g id="Perf">.
import { SPOT_SENTINELS, type SpotName } from './pdf-cmyk';

type M6 = [number, number, number, number, number, number];
type Op = ['M', number, number] | ['L', number, number] | ['C', number, number, number, number, number, number] | ['Z'];
export interface DieLayer { spot: SpotName; dash?: number[]; paths: Op[][] }

const LAYERS: { sel: string; spot: SpotName; dash?: number[] }[] = [
  { sel: '[id^="CutContour"]', spot: 'CutContour' },
  { sel: '#Fold, #FoldValley', spot: 'Crease', dash: [2, 1] },
  { sel: '#Perf', spot: 'Perf', dash: [1, 0.8] },
];

const mul = (A: M6, B: M6): M6 => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
const ap = (m: M6, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

// ma trận từ phần tử lên tới gốc <svg> (không cần layout: đọc thuộc tính transform)
function matrixTo(root: SVGSVGElement, el: Element): M6 | null {
  let m: M6 = [1, 0, 0, 1, 0, 0];
  for (let n: Element | null = el; n && n !== root; n = n.parentElement) {
    if (n.tagName.toLowerCase() === 'svg') return null; // svg lồng nhau: bỏ qua cho an toàn
    const tl = (n as SVGGraphicsElement).transform?.baseVal;
    const t = tl && tl.numberOfItems ? tl.consolidate() : null;
    if (t) { const x = t.matrix; m = mul([x.a, x.b, x.c, x.d, x.e, x.f], m); }
  }
  return m;
}

// ---- path "d" → lệnh tuyệt đối M/L/C/Z (cung A đổi sang bezier) ----
function arcToCubics(x1: number, y1: number, rx: number, ry: number, phi: number, fa: number, fs: number, x2: number, y2: number): number[][] {
  if (!rx || !ry) return [[x1, y1, x2, y2, x2, y2]];
  const sin = Math.sin((phi * Math.PI) / 180), cos = Math.cos((phi * Math.PI) / 180);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
  const x1p = cos * dx + sin * dy, y1p = -sin * dx + cos * dy;
  rx = Math.abs(rx); ry = Math.abs(ry);
  const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const co = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * y1p * y1p + ry * ry * x1p * x1p)));
  const cxp = (co * rx * y1p) / ry, cyp = (-co * ry * x1p) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const ang = (ux: number, uy: number, vx: number, vy: number) => { const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a; };
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!fs && dt > 0) dt -= 2 * Math.PI; else if (fs && dt < 0) dt += 2 * Math.PI;
  const n = Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9);
  const out: number[][] = [];
  const d = dt / n, k = (4 / 3) * Math.tan(d / 4);
  const pt = (t: number) => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos];
  const der = (t: number) => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos];
  for (let i = 0; i < n; i++) {
    const a = t1 + i * d, b = a + d;
    const [ax, ay] = pt(a), [bx, by] = pt(b), [dax, day] = der(a), [dbx, dby] = der(b);
    out.push([ax + k * dax, ay + k * day, bx - k * dbx, by - k * dby, bx, by]);
  }
  return out;
}

export function parsePath(d: string): Op[][] {
  const toks = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || [];
  const subs: Op[][] = [];
  let cur: Op[] = [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, lcx = 0, lcy = 0, lqx = 0, lqy = 0, prev = '';
  const num = () => parseFloat(toks[i++]);
  const isNum = () => i < toks.length && !/^[a-zA-Z]$/.test(toks[i]);
  while (i < toks.length) {
    if (/^[a-zA-Z]$/.test(toks[i])) cmd = toks[i++];
    else if (!cmd) break;
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    const ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === 'Z') { cur.push(['Z']); x = sx; y = sy; prev = 'Z'; if (cur.length) { subs.push(cur); cur = []; } continue; }
    if (!isNum()) { continue; }
    if (C === 'M') {
      if (cur.length) subs.push(cur);
      x = ox + num(); y = oy + num(); sx = x; sy = y; cur = [['M', x, y]];
      cmd = rel ? 'l' : 'L'; prev = 'M'; continue;
    }
    if (!cur.length) cur = [['M', x, y]];
    if (C === 'L') { x = ox + num(); y = oy + num(); cur.push(['L', x, y]); }
    else if (C === 'H') { x = ox + num(); cur.push(['L', x, y]); }
    else if (C === 'V') { y = oy + num(); cur.push(['L', x, y]); }
    else if (C === 'C') { const a = ox + num(), b = oy + num(); lcx = ox + num(); lcy = oy + num(); x = ox + num(); y = oy + num(); cur.push(['C', a, b, lcx, lcy, x, y]); }
    else if (C === 'S') { const a = /[CS]/.test(prev) ? 2 * x - lcx : x, b = /[CS]/.test(prev) ? 2 * y - lcy : y; lcx = ox + num(); lcy = oy + num(); x = ox + num(); y = oy + num(); cur.push(['C', a, b, lcx, lcy, x, y]); }
    else if (C === 'Q' || C === 'T') {
      if (C === 'Q') { lqx = ox + num(); lqy = oy + num(); } else { lqx = /[QT]/.test(prev) ? 2 * x - lqx : x; lqy = /[QT]/.test(prev) ? 2 * y - lqy : y; }
      const nx = ox + num(), ny = oy + num();
      cur.push(['C', x + (2 / 3) * (lqx - x), y + (2 / 3) * (lqy - y), nx + (2 / 3) * (lqx - nx), ny + (2 / 3) * (lqy - ny), nx, ny]); x = nx; y = ny;
    } else if (C === 'A') {
      const rx = num(), ry = num(), phi = num(), fa = num(), fs = num(), nx = ox + num(), ny = oy + num();
      for (const c of arcToCubics(x, y, rx, ry, phi, fa, fs, nx, ny)) cur.push(['C', c[0], c[1], c[2], c[3], c[4], c[5]]);
      x = nx; y = ny;
    } else { i++; continue; }
    prev = C;
  }
  if (cur.length) subs.push(cur);
  return subs;
}

const K = 0.5522847498;
function shapeToD(el: Element): string | null {
  const g = (k: string) => parseFloat(el.getAttribute(k) || '0');
  switch (el.tagName.toLowerCase()) {
    case 'path': return el.getAttribute('d');
    case 'rect': {
      const x = g('x'), y = g('y'), w = g('width'), h = g('height');
      let rx = el.hasAttribute('rx') ? g('rx') : g('ry'), ry = el.hasAttribute('ry') ? g('ry') : rx;
      rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2);
      if (!rx || !ry) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
      return `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`;
    }
    case 'circle': case 'ellipse': {
      const cx = g('cx'), cy = g('cy'), rx = el.tagName.toLowerCase() === 'circle' ? g('r') : g('rx'), ry = el.tagName.toLowerCase() === 'circle' ? g('r') : g('ry');
      const kx = rx * K, ky = ry * K;
      return `M${cx + rx} ${cy}C${cx + rx} ${cy + ky} ${cx + kx} ${cy + ry} ${cx} ${cy + ry}C${cx - kx} ${cy + ry} ${cx - rx} ${cy + ky} ${cx - rx} ${cy}C${cx - rx} ${cy - ky} ${cx - kx} ${cy - ry} ${cx} ${cy - ry}C${cx + kx} ${cy - ry} ${cx + rx} ${cy - ky} ${cx + rx} ${cy}Z`;
    }
    case 'line': return `M${g('x1')} ${g('y1')}L${g('x2')} ${g('y2')}`;
    case 'polyline': case 'polygon': {
      const p = (el.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number);
      if (p.length < 4) return null;
      let d = `M${p[0]} ${p[1]}`;
      for (let i = 2; i + 1 < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`;
      return el.tagName.toLowerCase() === 'polygon' ? d + 'Z' : d;
    }
  }
  return null;
}

/** Đọc các lớp khuôn trong SVG (toạ độ viewBox gốc). */
export function readDieLayers(root: SVGSVGElement): DieLayer[] {
  const out: DieLayer[] = [];
  for (const L of LAYERS) {
    const groups = Array.from(root.querySelectorAll(L.sel));
    if (!groups.length) continue;
    const paths: Op[][] = [];
    for (const g of groups) {
      const shapes = [g, ...Array.from(g.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon'))];
      for (const sh of shapes) {
        const d = shapeToD(sh);
        if (!d) continue;
        const m = matrixTo(root, sh);
        if (!m) continue;
        for (const sub of parsePath(d)) {
          paths.push(sub.map((op): Op => {
            if (op[0] === 'M' || op[0] === 'L') { const [px, py] = ap(m, op[1], op[2]); return [op[0], px, py]; }
            if (op[0] === 'C') { const a = ap(m, op[1], op[2]), b = ap(m, op[3], op[4]), c = ap(m, op[5], op[6]); return ['C', a[0], a[1], b[0], b[1], c[0], c[1]]; }
            return op;
          }));
        }
      }
    }
    if (paths.length) out.push({ spot: L.spot, dash: L.dash, paths });
  }
  return out;
}

/** Bỏ lớp khuôn khỏi bản sao dùng để raster (đường bế chỉ còn dạng vector). */
export function stripDieLayers(svg: SVGSVGElement) {
  for (const L of LAYERS) svg.querySelectorAll(L.sel).forEach((g) => g.remove());
}

type PdfPath = {
  setDrawColor: (r: number, g: number, b: number) => unknown; setLineWidth: (n: number) => unknown;
  setLineDashPattern?: (a: number[], p: number) => unknown;
  moveTo: (x: number, y: number) => unknown; lineTo: (x: number, y: number) => unknown;
  curveTo: (a: number, b: number, c: number, d: number, e: number, f: number) => unknown; close: () => unknown; stroke: () => unknown;
};

/** Vẽ lớp khuôn lên trang PDF hiện tại. viewBox (vx,vy,vw,vh) của SVG được đặt vào khung (x,y,w,h) mm. */
export function drawDieLayers(pdf: PdfPath, layers: DieLayer[], vb: { x: number; y: number; width: number; height: number }, rect: { x: number; y: number; w: number; h: number }) {
  const sx = rect.w / vb.width, sy = rect.h / vb.height;
  const X = (v: number) => rect.x + (v - vb.x) * sx, Y = (v: number) => rect.y + (v - vb.y) * sy;
  for (const L of layers) {
    const [r, g, b] = SPOT_SENTINELS[L.spot];
    pdf.setDrawColor(r, g, b);
    pdf.setLineWidth(0.25);
    pdf.setLineDashPattern?.(L.dash || [], 0);
    for (const sub of L.paths) {
      for (const op of sub) {
        if (op[0] === 'M') pdf.moveTo(X(op[1]), Y(op[2]));
        else if (op[0] === 'L') pdf.lineTo(X(op[1]), Y(op[2]));
        else if (op[0] === 'C') pdf.curveTo(X(op[1]), Y(op[2]), X(op[3]), Y(op[4]), X(op[5]), Y(op[6]));
        else pdf.close();
      }
      pdf.stroke();
    }
    pdf.setLineDashPattern?.([], 0);
  }
}

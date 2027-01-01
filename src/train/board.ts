/** What can stand on the blackboard, drawn as SVG text with chalk colours. Pure: no DOM in here. */
import { t } from '../core/i18n';

export type Fig =
  /** Boxes of ten: `a` red, then `b` yellow; `also` lie outside; the first `cross` are taken away. */
  | { k: 'frames'; a: number; b: number; also?: number; cross?: number }
  | { k: 'bond'; whole: number; parts: (number | null)[] }
  | { k: 'blocks'; tens: number; ones: number }
  | { k: 'places'; heads: string[]; digits: string[] }
  /** Coins and notes; every value in jiao. */
  | { k: 'money'; jiao: number[] }
  /** Column form. `show`: how many digits of the result are there already. */
  | { k: 'column'; a: number; b: number; op: '+' | '−' | '×'; show?: number; places?: number }
  /** Dots in rows. `turn`: columns in two colours. `split`: the rows after this one in another colour. */
  | { k: 'array'; rows: number; cols: number; turn?: boolean; split?: number }
  | { k: 'share'; groups: number; each: number; left: number }
  /** A rectangle cut into parts to multiply them one by one. */
  | { k: 'areas'; cols: number[]; rows: number[]; hide?: boolean }
  | { k: 'rect'; w: number; h: number; unit: string; edge?: boolean; grid?: boolean; wall?: boolean }
  | { k: 'pie'; n: number; d: number }
  | { k: 'bars'; bars: [number, number][] }
  /** Long division. `show`: how many digits of the quotient are there already. */
  | { k: 'divide'; n: number; d: number; show: number }
  /** Angles side by side on a straight line. */
  | { k: 'angle'; parts: number[] }
  | { k: 'triangle'; angles: [number, number, number]; hide?: number }
  /** 100 cells, `n` coloured. `over`: with n full rows, how many percent of each row count double. */
  | { k: 'hundred'; n: number; over?: number }
  | { k: 'scale'; left: string[]; right: string[] }
  | { k: 'shape'; shape: 'parallelogram' | 'triangle' | 'trapezoid'; a?: number; b: number; h: number; cut?: boolean }
  /** a/b of the columns and c/d of the rows. */
  | { k: 'overlap'; a: number; b: number; c: number; d: number }
  | { k: 'ratio'; parts: [name: string, count: number][] }
  | { k: 'circle'; r: number; show: 'r' | 'd' | 'both' | 'slices' }
  | { k: 'solid'; shape: 'cylinder' | 'cone' | 'both'; r: number; h: number; base?: number };

const CHALK = '#f6f3e6', YELLOW = '#ffdc6a', RED = '#ff9a80', BLUE = '#8fd0ff', GREEN = '#b9e58a';
const f = (n: number) => String(Number(n.toFixed(2)));
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = (x: number, y: number, s: string | number, size = 24, color = CHALK, anchor = 'middle') => `<text x="${f(x)}" y="${f(y + size * 0.36)}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${esc(String(s))}</text>`;
const path = (d: string, color = CHALK, width = 3, fill = 'none', more = '') => `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const box = (x: number, y: number, w: number, h: number, color = CHALK, fill = 'none', more = '', width = 3) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="4" stroke="${color}" stroke-width="${width}" fill="${fill}" ${more}/>`;
const dot = (x: number, y: number, r: number, color: string) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${color}"/>`;
const times = (n: number, one: (i: number) => string) => Array.from({ length: n }, (_, i) => one(i)).join('');
const at = (cx: number, cy: number, r: number, deg: number) => [cx + Math.cos((deg * Math.PI) / 180) * r, cy + Math.sin((deg * Math.PI) / 180) * r] as const;
/** A slice of a circle, from one angle to another, clockwise. */
function slice(cx: number, cy: number, r: number, from: number, to: number) {
  const [x0, y0] = at(cx, cy, r, from), [x1, y1] = at(cx, cy, r, to);
  return `M${f(cx)} ${f(cy)}L${f(x0)} ${f(y0)}A${f(r)} ${f(r)} 0 ${to - from > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)}z`;
}
type Picture = [width: number, height: number, body: string];
type Of<K extends Fig['k']> = Extract<Fig, { k: K }>;

function frames({ a, b, also = 0, cross = 0 }: Of<'frames'>): Picture {
  const count = Math.max(1, Math.ceil((a + b) / 10)), S = 44;
  const body = times(count, (k) => box(10 + k * (S * 5 + 30), 20, S * 5, S * 2) + times(10, (i) => {
    const x = 10 + k * (S * 5 + 30) + (i % 5) * S, y = 20 + Math.floor(i / 5) * S, n = k * 10 + i;
    return box(x, y, S, S, '#f6f3e666', 'none', '', 1.5) + (n < a + b ? dot(x + S / 2, y + S / 2, 15, n < a ? RED : YELLOW) : '') + (n < cross ? path(`M${x + 9} ${y + 9}L${x + S - 9} ${y + S - 9}`, CHALK, 5) : '');
  }));
  const from = 10 + count * (S * 5 + 30);
  return [from + (also ? also * 36 + 6 : -10), 128, body + times(also, (i) => dot(from + 16 + i * 36, 64, 15, YELLOW))];
}
function bond({ whole, parts }: Of<'bond'>): Picture {
  const node = (x: number, y: number, n: number | null, c: string) => `<circle cx="${x}" cy="${y}" r="34" stroke="${c}" stroke-width="4" fill="#2d5d50"/>${text(x, y, n ?? '?', 32, n === null ? YELLOW : CHALK)}`;
  return [260, 190, path('M130 44L60 146M130 44L200 146') + node(130, 44, whole, CHALK) + node(60, 146, parts[0], RED) + node(200, 146, parts[1], YELLOW)];
}
function blocks({ tens, ones }: Of<'blocks'>): Picture {
  const S = 16, bar = (x: number) => times(10, (i) => box(x, 12 + i * S, S, S, '#2d5d50', BLUE, '', 1.5));
  const loose = tens * 26 + 30;
  return [loose + Math.max(1, Math.ceil(ones / 5)) * 30 + 6, 184, times(tens, (i) => bar(12 + i * 26)) + times(ones, (i) => box(loose + Math.floor(i / 5) * 30, 150 - (i % 5) * 30, 22, 22, '#2d5d50', YELLOW, '', 1.5))];
}
function places({ heads, digits }: Of<'places'>): Picture {
  const long = Math.max(...heads.map((s) => [...s].length * (/^[\x20-\x7e]*$/.test(s) ? 10 : 18))), W = Math.max(66, long + 14);
  let x = 6;
  const body = heads.map((s, i) => { const w = s === '.' ? 24 : W, mid = x + w / 2; const one = s === '.' ? text(mid, 90, '.', 40, YELLOW) : box(x, 6, w, 44, CHALK, '#ffffff1a') + text(mid, 28, s, 17, YELLOW) + box(x, 50, w, 72) + text(mid, 86, digits[i], 42); x += w; return one; }).join('');
  return [x + 6, 128, body];
}
function money({ jiao }: Of<'money'>): Picture {
  let x = 8, y = 8, right = 0;
  const body = jiao.map((v) => {
    const note = v >= 50, w = note ? 104 : v === 10 ? 62 : 48;
    if (x + w > 520) { x = 8; y += 72; }
    const label = v >= 10 ? t(`${v / 10}元`, `¥${v / 10}`) : t(`${v}角`, `${v} jiao`), cx = x + w / 2, cy = y + 31;
    const one = note ? box(x, y + 2, w, 58, '#2d5d50', v >= 100 ? '#9cc4e8' : '#c9a7dc', '', 2) + text(cx, cy, label, 28, '#2b2a3a')
      : `<circle cx="${cx}" cy="${cy}" r="${w / 2}" fill="${v === 10 ? '#dfe3ea' : '#f0c983'}" stroke="#8d7b55" stroke-width="2"/>${text(cx, cy, label, v === 10 ? 24 : 15, '#2b2a3a')}`;
    x += w + 8; right = Math.max(right, x);
    return one;
  }).join('');
  return [right, y + 70, body];
}
const digitRow = (s: string, right: number, y: number, W: number, color = CHALK) => [...s].reverse().map((c, i) => text(right - i * W - W / 2, y, c, 34, color)).join('');
function column({ a, b, op, show = 0, places: p = 0 }: Of<'column'>): Picture {
  const W = 34, A = a.toFixed(p), B = b.toFixed(p), total = op === '+' ? a + b : op === '−' ? a - b : a * b, R = total.toFixed(p);
  const long = op === '×' && b >= 10, wide = Math.max(A.length, B.length + 1, R.length) + 1, right = wide * W + 20;
  const line = (y: number) => path(`M14 ${y}H${right + 4}`);
  let body = digitRow(A, right, 46, W) + digitRow(B, right, 92, W) + text(30, 92, op, 34, YELLOW) + line(118);
  const small = (place: number, s: string) => text(right - place * W - W / 2, 14, s, 19, YELLOW);
  if (long) {
    const b0 = b % 10, b1 = Math.floor(b / 10);
    body += digitRow(String(a * b0), right, 146, W, RED) + digitRow(String(a * b1), right - W, 190, W, BLUE) + line(214) + digitRow(R, right, 242, W, YELLOW);
    return [right + 20, 268, body];
  }
  // Carried or borrowed ones over the next place; only whole numbers are shown step by step.
  const d = (s: string, i: number) => Number(s[s.length - 1 - i] ?? 0);
  if (!p && show) {
    let over = 0;
    for (let i = 0; i < show; i++) {
      const sum = op === '+' ? d(A, i) + d(B, i) + over : op === '−' ? d(A, i) - d(B, i) - over : d(A, i) * b + over;
      over = op === '−' ? (sum < 0 ? 1 : 0) : Math.floor(sum / 10);
      if (over && i + 1 < A.length) body += small(i + 1, op === '−' ? '−1' : String(over));
    }
    const ready = show >= A.length ? R : R.slice(-show);
    body += digitRow(ready, right, 146, W, YELLOW);
  }
  return [right + 20, 172, body];
}
function dots({ rows, cols, turn, split }: Of<'array'>): Picture {
  const S = rows > 6 ? 26 : 34;
  return [cols * S + 20, rows * S + 20, times(rows * cols, (i) => { const r = Math.floor(i / cols), c = i % cols; return dot(10 + c * S + S / 2, 10 + r * S + S / 2, S * 0.36, split ? (r < split ? RED : YELLOW) : (turn ? c : r) % 2 ? YELLOW : RED); }) + (split ? path(`M4 ${10 + split * S}H${cols * S + 16}`, CHALK, 2, 'none', 'stroke-dasharray="6 6"') : '')];
}
function share({ groups, each, left }: Of<'share'>): Picture {
  const W = 112, wide = Math.max(groups * W, Math.min(left, 14) * 30) + 20, rows = Math.ceil(left / 14), top = groups ? 104 : 8;
  const plate = (i: number) => `<ellipse cx="${10 + i * W + W / 2}" cy="52" rx="50" ry="40" fill="#ffffff1f" stroke="${CHALK}" stroke-width="3"/>` + times(each, (j) => dot(10 + i * W + W / 2 + ((j % 3) - 1) * 26, each > 3 ? 40 + Math.floor(j / 3) * 26 : 52, 11, YELLOW));
  return [wide, top + rows * 30 + 6, times(groups, plate) + times(left, (i) => dot(24 + (i % 14) * 30, top + 14 + Math.floor(i / 14) * 30, 11, RED))];
}
function areas({ cols, rows, hide }: Of<'areas'>): Picture {
  // Not to scale: a small part must stay readable.
  const size = (n: number, big: number) => (n >= 100 ? big * 1.2 : n >= 10 ? big : big * 0.62), fills = ['#ff9a8055', '#8fd0ff55', '#ffdc6a55', '#b9e58a55'];
  let y = 40, body = '', wide = 0;
  rows.forEach((r, j) => {
    let x = 54;
    const h = rows.length === 1 ? 84 : size(r, 84);
    body += text(28, y + h / 2, r, 25, YELLOW);
    cols.forEach((c, i) => {
      const w = Math.max(size(c, 150), 92);
      if (!j) body += text(x + w / 2, 20, c, 25, YELLOW);
      body += box(x, y, w, h, CHALK, fills[(j * 2 + i) % 4]) + text(x + w / 2, y + h / 2, hide ? '?' : c * r, 27);
      x += w;
    });
    wide = x; y += h;
  });
  return [wide + 8, y + 8, body];
}
function rect({ w, h, unit, edge, grid, wall }: Of<'rect'>): Picture {
  const S = Math.min(300 / w, 150 / h, 60), W = w * S, H = h * S, x = 20, y = wall ? 34 : 14;
  let lines = '';
  if (grid) { for (let i = 1; i < w; i++) lines += `M${f(x + i * S)} ${y}v${f(H)}`; for (let i = 1; i < h; i++) lines += `M${x} ${f(y + i * S)}h${f(W)}`; }
  const outline = wall ? path(`M${x} ${y}V${f(y + H)}H${f(x + W)}V${y}`, YELLOW, 6) + `<rect x="4" y="${y - 20}" width="${f(W + 32)}" height="16" fill="#c98a63"/>` : box(x, y, W, H, edge ? YELLOW : CHALK, grid ? '#8fd0ff44' : '#ffffff14', '', edge ? 6 : 3);
  return [W + 130, H + y + 46, (lines ? path(lines, '#f6f3e699', 1.5) : '') + outline + text(x + W / 2, y + H + 26, `${w} ${unit}`, 22) + text(x + W + 14, y + H / 2, `${h} ${unit}`, 22, CHALK, 'start')];
}
function pie({ n, d }: Of<'pie'>): Picture {
  return [200, 200, times(d, (i) => path(slice(100, 100, 90, -90 + (i * 360) / d, -90 + ((i + 1) * 360) / d), CHALK, 3, i < n ? RED : '#ffffff14'))];
}
const stacked = (x: number, y: number, n: number, d: number, color = CHALK) => text(x, y - 14, n, 22, color) + path(`M${x - 15} ${y}h30`, color, 2.5) + text(x, y + 15, d, 22, color);
function bars({ bars: all }: Of<'bars'>): Picture {
  const W = 360, tones = [RED, YELLOW, GREEN];
  return [W + 70, all.length * 64 + 4, all.map(([n, d], j) => stacked(24, 34 + j * 64, n, d, tones[j % 3]) + times(d, (i) => box(54 + (i * W) / d, 10 + j * 64, W / d, 46, CHALK, i < n ? `${tones[j % 3]}cc` : '#ffffff14', '', 2))).join('')];
}
function divide({ n, d, show }: Of<'divide'>): Picture {
  const W = 34, N = String(n), D = String(d), left = D.length * W + 30, x = (i: number) => left + i * W + W / 2;
  let body = text(left - 20 - (D.length * W) / 2, 74, D, 34) + path(`M${left - 14} 100q14 -26 0 -52H${left + N.length * W + 6}`) + [...N].map((c, i) => text(x(i), 74, c, 34)).join('');
  let rest = 0, shown = 0, y = 74;
  for (let i = 0; i < N.length && shown < show; i++) {
    rest = rest * 10 + Number(N[i]);
    if (rest < d && !shown) continue;
    const q = Math.floor(rest / d), part = String(q * d);
    body += text(x(i), 24, q, 34, YELLOW) + [...part].reverse().map((c, j) => text(x(i - j), y + 42, c, 34, RED)).join('') + path(`M${x(i - D.length) + 4} ${y + 64}H${x(i) + 18}`, CHALK, 2.5);
    rest -= q * d; shown++; y += 86;
    const next = i + 1 < N.length ? `${rest || ''}${N[i + 1]}` : String(rest), end = i + 1 < N.length ? i + 1 : i;
    body += [...next].reverse().map((c, j) => text(x(end - j), y, c, 34)).join('');
  }
  return [left + N.length * W + 20, y + 26, body];
}
function angle({ parts }: Of<'angle'>): Picture {
  const fills = ['#ff9a8088', '#8fd0ff88', '#ffdc6a88'];
  let from = 180;
  const body = parts.map((p, i) => { const mid = from + p / 2, one = path(slice(180, 170, 130, from, from + p), CHALK, 3, fills[i % 3]); from += p; const [x, y] = at(180, 170, 86, mid); return one + text(x, y, `${p}°`, 23); }).join('');
  return [360, 186, `${body}${path('M14 170H346', CHALK, 4)}`];
}
function triangle({ angles: [a, b, c], hide }: Of<'triangle'>): Picture {
  // The side at the bottom has length 1; the law of sines gives the top.
  const rad = Math.PI / 180, len = Math.sin(b * rad) / Math.sin(c * rad), px = Math.cos(a * rad) * len, py = Math.sin(a * rad) * len;
  const lo = Math.min(0, px), hi = Math.max(1, px), S = Math.min(330 / (hi - lo), 180 / py), X = (v: number) => 50 + (v - lo) * S, base = 30 + py * S;
  const pts = [[X(0), base], [X(1), base], [X(px), base - py * S]], mid = [(pts[0][0] + pts[1][0] + pts[2][0]) / 3, (pts[0][1] + pts[1][1] + pts[2][1]) / 3];
  const labels = [a, b, c].map((v, i) => { const dx = pts[i][0] - mid[0], dy = pts[i][1] - mid[1], l = Math.hypot(dx, dy) || 1; return text(pts[i][0] + (dx / l) * 24, pts[i][1] + (dy / l) * 18, hide === i ? '?' : `${v}°`, 23, hide === i ? YELLOW : CHALK); }).join('');
  return [(hi - lo) * S + 100, base + 34, path(`M${pts.map((p) => p.map(f).join(' ')).join('L')}z`, CHALK, 4, '#8fd0ff33') + labels];
}
function hundred({ n, over = 0 }: Of<'hundred'>): Picture {
  const S = 20;
  return [S * 10 + 16, S * 10 + 16, times(100, (i) => { const r = Math.floor(i / 10), c = i % 10; return box(8 + c * S, 8 + r * S, S, S, '#f6f3e688', i < n ? (c * 10 < over ? YELLOW : RED) : 'none', '', 1); }) + box(8, 8, S * 10, S * 10)];
}
function scale({ left, right }: Of<'scale'>): Picture {
  const pan = (cx: number, all: string[]) => path(`M${cx - 78} 92h156q-14 24 -78 24q-64 0 -78 -24z`, CHALK, 3, '#ffffff22') + all.map((s, i) => { const x = cx + (i - (all.length - 1) / 2) * 50; return box(x - 22, 46, 44, 44, '#2d5d50', s === 'x' || s === '?' ? YELLOW : BLUE, '', 2) + text(x, 68, s, 22, '#2b2a3a'); }).join('');
  return [420, 196, path('M210 116V176M150 184h120', CHALK, 7) + path('M110 124H310', CHALK, 6) + dot(210, 124, 9, YELLOW) + pan(110, left) + pan(310, right)];
}
function shape({ shape: kind, a = 0, b, h, cut }: Of<'shape'>): Picture {
  const S = Math.min(240 / b, 130 / h, 34), B = b * S, H = h * S, off = kind === 'parallelogram' ? Math.min(B * 0.4, 50) : 0, x = 64, y = 30, low = y + H;
  const dash = 'stroke-dasharray="8 7"', high = (px: number) => path(`M${f(px)} ${y}V${f(low)}`, YELLOW, 3, 'none', dash) + text(px + 10, y + H / 2, `${h} cm`, 20, YELLOW, 'start');
  const base = text(x + B / 2, low + 24, `${b} cm`, 21);
  if (kind === 'parallelogram') return [x + B + off + 60, low + 44, path(`M${x + off} ${y}h${f(B)}l${f(-off)} ${f(H)}h${f(-B)}z`, CHALK, 4, '#8fd0ff44')
    + (cut ? path(`M${x + off} ${y}v${f(H)}h${f(-off)}z`, CHALK, 3, '#ff9a8099') + path(`M${f(x + B + off)} ${y}v${f(H)}h${f(-off)}z`, RED, 3, '#ff9a8044', dash) : '') + high(x + off) + base];
  if (kind === 'triangle') { const top = x + B * 0.35; return [x + B * (cut ? 1.35 : 1) + 50, low + 44, (cut ? path(`M${f(top)} ${y}h${f(B)}L${f(x + B)} ${f(low)}z`, RED, 3, '#ff9a8033', dash) : '') + path(`M${f(top)} ${y}L${f(x + B)} ${f(low)}H${x}z`, CHALK, 4, '#8fd0ff44') + high(top) + base]; }
  const A = a * S, from = (B - A) / 2;
  return [x + B + (cut ? A + from : 0) + 50, low + 44, (cut ? path(`M${f(x + from + A)} ${y}h${f(B)}L${f(x + B + A)} ${f(low)}h${f(-A)}z`, RED, 3, '#ff9a8033', dash) : '') + path(`M${f(x + from)} ${y}h${f(A)}L${f(x + B)} ${f(low)}H${x}z`, CHALK, 4, '#8fd0ff44') + high(x + from) + text(x + from + A / 2, 12, `${a} cm`, 21) + base];
}
function overlap({ a, b, c, d }: Of<'overlap'>): Picture {
  const W = 300, H = 180, x = 64, y = 62, cw = W / b, ch = H / d;
  return [x + W + 12, y + H + 8, times(b * d, (i) => { const col = i % b, row = Math.floor(i / b), l = col < a, t = row < c; return box(x + col * cw, y + row * ch, cw, ch, '#f6f3e6aa', l && t ? YELLOW : l ? '#ff9a8066' : t ? '#8fd0ff66' : 'none', '', 1.5); }) + box(x, y, W, H) + stacked(x + (a * cw) / 2, 30, a, b, RED) + stacked(30, y + (c * ch) / 2, c, d, BLUE)];
}
function ratio({ parts }: Of<'ratio'>): Picture {
  const fills = [BLUE, YELLOW], W = 42, long = Math.max(...parts.map(([, n]) => n));
  return [110 + long * W, parts.length * 58 + 6, parts.map(([name, n], j) => text(84, 31 + j * 58, name, 23, CHALK, 'end') + times(n, (i) => box(100 + i * W, 10 + j * 58, W, 42, '#2d5d50', fills[j % 2], '', 2))).join('')];
}
function circle({ r, show }: Of<'circle'>): Picture {
  if (show === 'slices') {
    const n = 8, w = 30, half = w / 2;
    return [500, 190, times(n * 2, (i) => path(slice(95, 95, 80, (i * 360) / (n * 2), ((i + 1) * 360) / (n * 2)), CHALK, 1.5, i < n ? RED : BLUE)) + text(200, 95, '→', 34, YELLOW)
      + times(n * 2, (i) => { const x = 236 + i * half, up = i % 2; return path(up ? `M${x} 55h${w}l${-half} 80z` : `M${x} 135h${w}l${-half} -80z`, CHALK, 1.5, up ? BLUE : RED); }) + text(236 + (n * w) / 2, 162, 'π × r', 22, YELLOW) + text(222, 95, '', 20)];
  }
  const line = show === 'r' ? path('M110 110H200', YELLOW, 4) + text(155, 92, `r = ${r} cm`, 19, YELLOW) : path('M20 110H200', YELLOW, 4) + text(110, 90, `d = ${r * 2} cm`, 21, YELLOW) + (show === 'both' ? path('M110 110L173 173', RED, 4) + text(116, 158, `r = ${r}`, 20, RED) : '');
  return [220, 220, `<circle cx="110" cy="110" r="90" stroke="${CHALK}" stroke-width="4" fill="#8fd0ff33"/>${line}${dot(110, 110, 6, CHALK)}`];
}
function solid({ shape: kind, r, h, base }: Of<'solid'>): Picture {
  const RX = 70, RY = 20, H = 140, top = 28, low = top + H, dash = 'stroke-dasharray="7 6"';
  const label = (cx: number) => path(`M${cx + RX + 14} ${top}V${low}`, YELLOW, 2.5) + text(cx + RX + 22, top + H / 2, `${h} cm`, 20, YELLOW, 'start') + (base ? text(cx, low, `${base} cm²`, 19, CHALK) : path(`M${cx} ${low}h${RX}`, RED, 3) + text(cx, low + RY + 16, `r = ${r} cm`, 19, RED));
  const cylinder = (cx: number) => path(`M${cx - RX} ${top}V${low}A${RX} ${RY} 0 0 0 ${cx + RX} ${low}V${top}`, CHALK, 4, '#8fd0ff33') + `<ellipse cx="${cx}" cy="${top}" rx="${RX}" ry="${RY}" stroke="${CHALK}" stroke-width="4" fill="#8fd0ff55"/>` + path(`M${cx - RX} ${low}A${RX} ${RY} 0 0 1 ${cx + RX} ${low}`, CHALK, 2, 'none', dash);
  const cone = (cx: number) => path(`M${cx} ${top}L${cx - RX} ${low}A${RX} ${RY} 0 0 0 ${cx + RX} ${low}z`, CHALK, 4, '#ff9a8044') + path(`M${cx - RX} ${low}A${RX} ${RY} 0 0 1 ${cx + RX} ${low}`, CHALK, 2, 'none', dash);
  if (kind === 'both') return [430, 220, cone(84) + text(190, 100, '× 3 =', 28, YELLOW) + cylinder(310)];
  return [250, 220, (kind === 'cone' ? cone : cylinder)(84) + label(84)];
}

function picture(fig: Fig): Picture {
  switch (fig.k) {
    case 'frames': return frames(fig);
    case 'bond': return bond(fig);
    case 'blocks': return blocks(fig);
    case 'places': return places(fig);
    case 'money': return money(fig);
    case 'column': return column(fig);
    case 'array': return dots(fig);
    case 'share': return share(fig);
    case 'areas': return areas(fig);
    case 'rect': return rect(fig);
    case 'pie': return pie(fig);
    case 'bars': return bars(fig);
    case 'divide': return divide(fig);
    case 'angle': return angle(fig);
    case 'triangle': return triangle(fig);
    case 'hundred': return hundred(fig);
    case 'scale': return scale(fig);
    case 'shape': return shape(fig);
    case 'overlap': return overlap(fig);
    case 'ratio': return ratio(fig);
    case 'circle': return circle(fig);
    case 'solid': return solid(fig);
  }
}
/** A complete SVG file. */
export function drawFig(fig: Fig): { svg: string; width: number; height: number } {
  const [w, h, body] = picture(fig), width = Math.ceil(w), height = Math.ceil(h);
  return { width, height, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="system-ui, 'PingFang SC', 'Microsoft YaHei', sans-serif" font-weight="700">${body}</svg>` };
}

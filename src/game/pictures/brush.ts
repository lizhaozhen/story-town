/** Shared drawing tools: gradients, fur, straw. Random-looking, but the same on every start. */
let seed = 7;
export const startRandom = (s: number) => { seed = s; };
export const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
export const between = (a: number, b: number) => a + rnd() * (b - a);
export const pick = <T>(all: readonly T[]) => all[Math.floor(rnd() * all.length)];
export const f = (n: number) => n.toFixed(1);

export const stop = (o: number, c: string, a = 1) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`;
/** Lit from the top left, like everything in the town. */
export const radial = (id: string, stops: string, at = 'cx=".38" cy=".25" r=".85"') => `<radialGradient id="${id}" ${at}>${stops}</radialGradient>`;
export const linear = (id: string, stops: string, at = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${at}>${stops}</linearGradient>`;
export const SOFT = '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter><filter id="soft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>';
export const SHADOW = radial('shadow', stop(0, '#22331c', 0.5) + stop(0.6, '#22331c', 0.26) + stop(1, '#22331c', 0), '');

/** Many small strokes, grouped by colour to keep the picture small. */
export function strokes(count: number, colors: readonly string[], width: number, opacity: number, one: () => string): string {
  const paths = new Map<string, string>();
  for (let i = 0; i < count; i++) { const c = pick(colors); paths.set(c, (paths.get(c) ?? '') + one()); }
  return [...paths].map(([c, d]) => `<path d="${d}" stroke="${c}" stroke-width="${width}" stroke-linecap="round" fill="none" opacity="${opacity}"/>`).join('');
}

/** An ellipse whose edge is made of small tufts of fur, pointing slightly downwards. */
export function furry(cx: number, cy: number, rx: number, ry: number, tufts: number, depth: number): string {
  let d = `M${f(cx)} ${f(cy - ry)}`;
  for (let i = 1; i <= tufts; i++) {
    const a = (i / tufts) * Math.PI * 2 - Math.PI / 2;
    const m = a - Math.PI / tufts;
    const k = depth * between(0.55, 1.15);
    d += `Q${f(cx + Math.cos(m) * (rx + k))} ${f(cy + Math.sin(m) * (ry + k) + k * 0.6)} ${f(cx + Math.cos(a) * rx)} ${f(cy + Math.sin(a) * ry)}`;
  }
  return `${d}z`;
}

/** Short hairs inside an ellipse, flowing away from the top centre. */
export const hairs = (cx: number, cy: number, rx: number, ry: number, count: number, length: number, colors: readonly string[], opacity = 0.5) =>
  strokes(count, colors, 1.3, opacity, () => {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.95;
    const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
    const flow = Math.atan2(y - (cy - ry * 1.3), (x - cx) * 1.3) + between(-0.25, 0.25);
    const l = length * between(0.6, 1.2);
    return `M${f(x)} ${f(y)}q${f(Math.cos(flow) * l * 0.5 + 1)} ${f(Math.sin(flow) * l * 0.5)} ${f(Math.cos(flow) * l)} ${f(Math.sin(flow) * l)}`;
  });

/** Filled blades of grass growing upwards. */
export function blades(count: number, x0: number, x1: number, y0: number, y1: number, h: number, colors: readonly string[]): string {
  const paths = new Map<string, string>();
  for (let i = 0; i < count; i++) {
    const x = between(x0, x1), y = between(y0, y1), l = h * between(0.5, 1.2), c = pick(colors), tip = between(-9, 9);
    paths.set(c, `${paths.get(c) ?? ''}M${f(x)} ${f(y)}q${f(between(-3, 3))} ${f(-l * 0.6)} ${f(tip)} ${f(-l)}q${f(-tip * 0.6 + 1)} ${f(l * 0.4)} ${f(3.4 - tip)} ${f(l)}z`);
  }
  return [...paths].map(([c, d]) => `<path d="${d}" fill="${c}"/>`).join('');
}

export const shine = (x: number, y: number, r: number) =>
  `<circle cx="${x - r * 0.3}" cy="${y - r * 0.38}" r="${r * 0.32}" fill="#fff"/><circle cx="${x + r * 0.35}" cy="${y + r * 0.35}" r="${r * 0.15}" fill="#fff" opacity=".7"/>`;

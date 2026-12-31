/** Shapes, clocks and shape drawings as pictures for the page. */
import { h } from '../ui/dom';
import { pic } from '../ui/ui';
import { DRAWINGS, type Color, type Pic, type Shape } from './questions';

const TONES: Record<Color, [light: string, dark: string]> = { red: ['#f4836c', '#b43a31'], yellow: ['#ffd95e', '#b98415'], blue: ['#72b5ea', '#2f6fae'], green: ['#92cf6e', '#3f8442'] };
const polygon = (n: number, start = -90, cy = 50, r = 44) => `M${Array.from({ length: n }, (_, i) => { const a = ((start + (i * 360) / n) * Math.PI) / 180; return `${(50 + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`; }).join('L')}z`;
const star = `M${Array.from({ length: 10 }, (_, i) => { const a = ((-90 + i * 36) * Math.PI) / 180, r = i % 2 ? 21 : 47; return `${(50 + Math.cos(a) * r).toFixed(1)} ${(53 + Math.sin(a) * r).toFixed(1)}`; }).join('L')}z`;
/** Each fills a box of 100 x 100. */
const PATHS: Record<Shape, string> = {
  circle: 'M50 5a45 45 0 1 0 .01 0z', triangle: 'M50 6L96 92H4z', square: 'M8 8h84v84H8z', rect: 'M4 25h92v50H4z', star, heart: 'M50 92C-14 48 14 4 50 28C86 4 114 48 50 92z', pentagon: polygon(5, -90, 53, 47), hexagon: polygon(6, 0),
};
const image = (box: string, body: string, className = '') => h('img', { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`)}`, alt: '', className, draggable: false });
const paint = (shape: Shape, color: Color) => `<path d="${PATHS[shape]}" fill="${TONES[color][0]}" stroke="${TONES[color][1]}" stroke-width="5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;

function drawing(i: number) {
  return image('0 0 200 160', DRAWINGS[i].parts.map(([shape, x, y, w, height, color, turn = 0]) => {
    // Shapes that do not fill their box are stretched a little more, so the sizes in the list are what is seen.
    const tall = shape === 'rect' ? 2 : 1;
    return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${w / 100} ${(height * tall) / 100}) translate(-50 -50)"><path d="${PATHS[shape]}" fill="${TONES[color][0]}" stroke="${TONES[color][1]}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></g>`;
  }).join(''), 'drawing');
}

function clock(minutes: number) {
  const hand = (turn: number, length: number, width: number, color: string) => `<path d="M100 100v-${length}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" transform="rotate(${turn} 100 100)"/>`;
  const numbers = Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * Math.PI) / 6; return `<text x="${(100 + Math.sin(a) * 70).toFixed(1)}" y="${(100 - Math.cos(a) * 70 + 7).toFixed(1)}">${i + 1}</text>`; }).join('');
  return image('0 0 200 200', `<circle cx="100" cy="100" r="92" fill="#fffdf4" stroke="#b9501f" stroke-width="10"/><g font-family="system-ui, sans-serif" font-size="21" font-weight="700" text-anchor="middle" fill="#4d3327">${numbers}</g>
    ${hand(minutes / 2, 38, 10, '#b9501f')}${hand((minutes % 60) * 6, 58, 6, '#2f6fae')}<circle cx="100" cy="100" r="8" fill="#4d3327"/>`, 'clock');
}

/** One picture, wrapped so it can carry its number while counting. */
export function figure(p: Pic): HTMLElement {
  if ('text' in p) return h('span', { className: 'thing number' }, p.text);
  const img = 'shape' in p ? image('0 0 100 100', paint(p.shape, p.color)) : 'clock' in p ? clock(p.clock) : 'drawing' in p ? drawing(p.drawing) : pic(p.art, p.dark ? 'dark' : '');
  if (p.turn) img.style.rotate = `${p.turn}deg`;
  const box = h('span', { className: 'thing' }, img);
  if (p.size) box.style.setProperty('--size', String(p.size));
  return box;
}

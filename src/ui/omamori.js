// Reuse the same stitched pouch and knot in the lesson, album and results.
const designs = [
  ['一七日山', 'red', 'mountain'],
  ['二八水川飲', 'blue', 'sea'],
  ['三九月時今', 'violet', 'night'],
  ['四十木本田', 'pine', 'grove'],
  ['五百金円万', 'gold', 'coins'],
  ['六千火人行食', 'red', 'lanterns'],
  ['女私見', 'rose', 'blossom'],
  ['中土上男', 'pine', 'mountain'],
  ['天気下元', 'blue', 'clouds'],
  ['半曜', 'violet', 'lanterns'],
];
const marks = { 日: 'day', 水: 'water', 月: 'moon' };
function svg(tag, props) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(props)) node.setAttribute(key, value);
  return node;
}
function use(id, props) {
  return svg('use', { href: '#nj-' + id, ...props });
}

function glyph(symbol) {
  if (marks[symbol]) return use('glyph-' + marks[symbol], { fill: '#fff9df' });
  const strokes = window.TANGO_STROKES[symbol];
  return svg('path', {
    d: strokes.join(' '),
    transform: 'translate(42 74) scale(.99)',
    fill: 'none',
    stroke: '#fff9df',
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
    'stroke-width': strokes.length > 8 ? 6.6 : strokes.length > 5 ? 7.8 : 9,
  });
}

export function omamoriArt(symbol, reverse = false) {
  const [, color, scene] = designs.find(([symbols]) => symbols.includes(symbol)) || designs[0];
  const art = svg('svg', { viewBox: '0 0 192 258', 'aria-hidden': 'true', focusable: 'false' });
  const layer = svg('g', { 'clip-path': 'url(#nj-mask)' });
  layer.append(use('weave'), use(scene), use('silk-edge'));
  art.append(use('base'), use('shape', { fill: 'url(#nj-' + color + ')' }), layer, use('hem'));
  if (!reverse) art.append(glyph(symbol));
  art.append(use('knot'));
  return art;
}

import * as THREE from '../../server/static/vendor/three.module.min.js';

const tau = 2 * Math.PI;
const charcoal = '#352d3b';
const cream = '#fff2e9';

// The face and its accessories use the original ellipsoid's local coordinates.
const rx = 1.08;
const ry = 0.9;
const roundness = rx / ry;

// Paint the two-tone coat directly on the head. The texture seam is at the back.
function coat() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = canvas.width / 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width, canvas.height);
  ctx.fillStyle = charcoal;
  ctx.fillRect(0, 0, 1, 1);
  const edge = [
    [0, 0.36],
    [0.07, 0.22],
    [0.055, 0.23],
    [0.12, 0.12],
    [0.1, 0.13],
    [0.16, 0.02],
    [0.3, -0.08],
    [0.36, -0.135],
    [0.33, -0.125],
    [0.405, -0.2],
    [0.38, -0.19],
    [0.47, -0.33],
    [0.44, -0.31],
    [0.525, -0.48],
    [0.49, -0.455],
    [0.58, -0.58],
    [0.55, -0.57],
    [0.625, -0.62],
    [0.6, -0.615],
    [0.69, -0.67],
  ];
  const project = (side, [x, y]) => {
    const latitude = Math.asin(y / ry);
    return [0.5 + (side * Math.asin(x / (rx * Math.cos(latitude)))) / tau, 0.5 - latitude / Math.PI];
  };
  ctx.beginPath();
  edge.forEach((p) => ctx.lineTo(...project(1, p)));
  // Wrap the bib under the chin, keeping the bottom pole a single colour.
  ctx.bezierCurveTo(0.77, 0.815, 0.81, 0.9, 1, 0.9);
  ctx.lineTo(1, 1);
  ctx.lineTo(0, 1);
  ctx.lineTo(0, 0.9);
  ctx.bezierCurveTo(0.19, 0.9, 0.23, 0.815, ...project(-1, edge.at(-1)));
  edge.reverse().forEach((p) => ctx.lineTo(...project(-1, p)));
  ctx.closePath();
  ctx.fillStyle = cream;
  ctx.fill();
  const shade = ctx.createLinearGradient(0, 0, 0, 1);
  shade.addColorStop(0.35, 'rgba(39, 23, 49, .6)');
  shade.addColorStop(0.4, 'rgba(39, 23, 49, 0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1, 1);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

// Each row is a closed cross section. Reuse vertices at the join to keep the lighting smooth.
function loft(segments, rows, point) {
  const positions = [];
  const colors = [];
  const indices = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < segments; i++) {
      const [x, y, z, color] = point((i / segments) * tau, j, i);
      positions.push(x, y, z);
      if (color) colors.push(color.r, color.g, color.b);
      if (!j) continue;
      const a = (j - 1) * segments + i;
      const b = (j - 1) * segments + ((i + 1) % segments);
      indices.push(a, b, a + segments, b, b + segments, a + segments);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  if (colors.length) geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function earShell() {
  const curve = new THREE.Path();
  curve.moveTo(-0.34, 0.01);
  curve.bezierCurveTo(-0.41, 0.32, -0.018, 0.72, 0.15, 0.72);
  curve.bezierCurveTo(0.33, 0.72, 0.35, 0.26, 0.23, -0.06);
  curve.bezierCurveTo(0.17, -0.23, -0.33, -0.16, -0.34, 0.01);
  const outline = curve.getSpacedPoints(48);
  const rings = [
    [0, 0.11, '#ffb1b5'],
    [0.33, 0.13, '#f88b9e'],
    [0.52, 0.17, '#d25373'],
    [0.62, 0.205, '#a23252'],
    [0.63, 0.208, '#251b2b'],
    [0.72, 0.235, charcoal],
    [0.82, 0.215, charcoal],
    [0.96, 0.13, charcoal],
    [1, 0.01, charcoal],
    [0.94, -0.105, charcoal],
    [0.7, -0.18, charcoal],
    [0.33, -0.21, charcoal],
    [0, -0.22, charcoal],
  ].map(([r, z, tint]) => [r, z, new THREE.Color(tint)]);
  return loft(48, rings.length, (_, j, i) => {
    const { x, y } = outline[i];
    const [r, z, color] = rings[j];
    const height = 0.26 + r * (y - 0.26);
    return [0.04 + r * (x - 0.04) - 0.16 * (0.72 - height), height, z - y * r * 0.085, color];
  });
}

function hachimaki(head, mesh, vinyl) {
  const white = vinyl('#ede8fa');
  const profile = [
    [0.386, -0.015],
    [0.382, 0.02],
    [0.39, 0.041],
    [0.4, 0.047],
    [0.425, 0.039],
    [0.49, 0.046],
    [0.57, 0.044],
    [0.64, 0.038],
    [0.67, 0.041],
    [0.69, 0.043],
    [0.703, 0.032],
    [0.707, -0.018],
  ];
  const surface = (angle, y, lift) => {
    const sides = Math.sin(angle) ** 10;
    const gather = Math.max(0, Math.sin(angle)) ** 12;
    const height = y + (0.53 - y) * gather * 0.55 - 0.025 * sides;
    const radius = Math.sqrt(1 - (height / ry) ** 2) + lift + sides * (height - 0.4) * 0.88;
    return [rx * Math.sin(angle) * radius, height, ry * Math.cos(angle) * radius];
  };
  const band = loft(96, profile.length, (angle, j) => surface(angle, ...profile[j]));
  mesh(head, band, white);
  // The sun follows the curved fabric, so it remains flush even in profile.
  const sun = loft(48, 9, (angle, j) => {
    const r = (0.136 * j) / 8;
    const y = 0.545 - (r * Math.sin(angle)) / roundness;
    const x = r * Math.cos(angle);
    const radius = Math.sqrt(1 - (y / ry) ** 2) + 0.047;
    return [x, y, ry * Math.sqrt(radius ** 2 - (x / rx) ** 2)];
  });
  mesh(head, sun, vinyl('#fa2438'));
  const knot = new THREE.Group();
  knot.position.set(1.02, 0.485, 0.03);
  knot.scale.set(0.68, 0.74, 1);
  head.add(knot);
  const fold = new THREE.SphereGeometry(1, 24, 16);
  mesh(knot, fold, white).scale.set(0.115, 0.12, 0.155);
  for (const side of [-1, 1]) {
    const ribbon = loft(32, 17, (angle, j) => {
      const t = j / 16;
      const width = 0.05 + 0.115 * Math.sin(t * 1.9);
      const c = Math.cos(angle);
      const edge = j === 16 ? 0.02 : 1;
      const x = 0.465 * t - 0.045 * t * c * c - (1 - edge) * 0.02;
      const y = side * (0.205 * t + 0.035 * Math.sin(Math.PI * t)) + c * width;
      const z = Math.sin(angle) * 0.036 * edge + 0.04 * Math.cos(c * 4) - 0.085 * t * t;
      return [x, y, z];
    });
    mesh(knot, ribbon, white).rotation.x = side * 0.32;
  }
  return knot;
}

export function createTosya() {
  const vinyl = (color, props) => new THREE.MeshStandardMaterial({ color, roughness: 0.54, ...props });
  function mesh(parent, geometry, material) {
    const item = new THREE.Mesh(geometry, material);
    parent.add(item);
    return item;
  }
  const root = new THREE.Group();
  const head = new THREE.Group();
  root.add(head);
  // Round the whole head to a sphere without separating the features from the coat.
  head.scale.set(1, roundness, roundness);
  const round = new THREE.SphereGeometry(1, 72, 48).rotateY(-Math.PI / 2);
  mesh(head, round, vinyl('white', { map: coat() })).scale.set(rx, ry, ry);
  const shell = earShell();
  const innerEar = vinyl('white', { vertexColors: true });
  function ear(side) {
    const item = mesh(head, shell, innerEar);
    item.position.set(side * 0.67, 0.49, -0.06);
    item.scale.set(side, 0.81, 1);
    return item;
  }
  const leftEar = ear(-1);
  const rightEar = ear(1);
  const knot = hachimaki(head, mesh, vinyl);

  return { root, head, leftEar, rightEar, knot };
}

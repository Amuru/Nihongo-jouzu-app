import * as THREE from '../../server/static/vendor/three.module.min.js';

const tau = 2 * Math.PI;
const charcoal = '#352d3b';
const cream = '#fff2e9';

// Paint the two-tone coat directly on the ellipsoids. The centre seam is at the back.
function coat(face) {
  const canvas = document.createElement('canvas');
  canvas.width = face ? 1024 : 512;
  canvas.height = canvas.width / 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width, canvas.height);
  ctx.fillStyle = charcoal;
  ctx.fillRect(0, 0, 1, 1);
  const edge = face
    ? [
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
      ]
    : [
        [0.36, 0.45],
        [0.35, 0.24],
        [0.41, 0.28],
        [0.36, 0.12],
        [0.405, 0.16],
        [0.36, -0.02],
        [0.38, 0.02],
        [0.4, -0.34],
      ];
  const [rx, ry] = face ? [1.08, 0.9] : [0.76, 0.59];
  const line = (side, [x, y]) => {
    const latitude = Math.asin(y / ry);
    ctx.lineTo(0.5 + (side * Math.asin(x / (rx * Math.cos(latitude)))) / tau, 0.5 - latitude / Math.PI);
  };
  ctx.beginPath();
  edge.forEach((p) => line(1, p));
  ctx.lineTo(0.78, 1);
  ctx.lineTo(0.22, 1);
  edge.reverse().forEach((p) => line(-1, p));
  ctx.closePath();
  ctx.fillStyle = cream;
  ctx.fill();
  const shade = ctx.createLinearGradient(0, 0, 0, 1);
  if (face) {
    shade.addColorStop(0.35, 'rgba(39, 23, 49, .6)');
    shade.addColorStop(0.4, 'rgba(39, 23, 49, 0)');
  } else {
    shade.addColorStop(0.27, 'rgba(39, 23, 49, .9)');
    shade.addColorStop(0.46, 'rgba(39, 23, 49, .32)');
    shade.addColorStop(0.67, 'rgba(39, 23, 49, 0)');
  }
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
    const radius = Math.sqrt(1 - (height / 0.9) ** 2) + lift + sides * (height - 0.4) * 0.88;
    return [1.08 * Math.sin(angle) * radius, height, 0.9 * Math.cos(angle) * radius];
  };
  const band = loft(96, profile.length, (angle, j) => surface(angle, ...profile[j]));
  mesh(head, band, white);
  // The sun follows the curved fabric, so it remains flush even in profile.
  const sun = loft(48, 9, (angle, j) => {
    const y = 0.545 - (0.123 * j * Math.sin(angle)) / 8;
    const x = (0.125 * j * Math.cos(angle)) / 8;
    const radius = Math.sqrt(1 - (y / 0.9) ** 2) + 0.047;
    return [x, y, 0.9 * Math.sqrt(radius ** 2 - (x / 1.08) ** 2)];
  });
  mesh(head, sun, vinyl('#fa2438'));
  const knot = new THREE.Group();
  knot.position.set(1.02, 0.485, 0.03);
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
}

export function createTosya() {
  const vinyl = (color, props) => new THREE.MeshStandardMaterial({ color, roughness: 0.54, ...props });
  function group(parent, x, y, z) {
    const item = new THREE.Group();
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }
  function mesh(parent, geometry, material) {
    const item = new THREE.Mesh(geometry, material);
    parent.add(item);
    return item;
  }
  const root = new THREE.Group();
  const dark = vinyl(charcoal);
  const light = vinyl(cream);
  const sphere = new THREE.SphereGeometry(1, 24, 16);
  const ball = (parent, material, x, y, z, rx, ry, rz) => {
    const item = mesh(parent, sphere, material);
    item.position.set(x, y, z);
    item.scale.set(rx, ry, rz);
    return item;
  };
  const head = group(root, 0, 0.11, 0);
  head.scale.setScalar(1.12);
  head.rotation.z = 0.17;
  const round = new THREE.SphereGeometry(1, 72, 48).rotateY(-Math.PI / 2);
  mesh(head, round, vinyl('white', { map: coat(true) })).scale.set(1.08, 0.9, 0.9);
  const shell = earShell();
  const innerEar = vinyl('white', { vertexColors: true });
  function ear(side) {
    const item = group(head, side * 0.69, 0.49, -0.06);
    mesh(item, shell, innerEar).scale.x = side;
    return item;
  }
  const leftEar = ear(-1);
  const rightEar = ear(1);
  hachimaki(head, mesh, vinyl);

  const torso = new THREE.SphereGeometry(1, 44, 28).rotateY(-Math.PI / 2);
  const body = mesh(root, torso, vinyl('white', { map: coat(false) }));
  body.scale.set(0.86, 0.545, 0.67);
  body.position.set(0, -1.035, -0.11);
  function paw(side) {
    ball(root, dark, side * 0.525, -1.23, -0.32, 0.418, 0.355, 0.43);
    const joint = group(root, side * 0.54, -0.89, 0.1);
    const arm = ball(joint, dark, side * 0.125, -0.215, 0.19, 0.31, 0.486, 0.335);
    arm.rotation.x = -0.81;
    arm.rotation.z = side * 0.35;
    const hand = group(joint, 0, -0.49, 0.535);
    hand.scale.setScalar(1.16);
    hand.rotation.y = -side * 0.12;
    ball(hand, light, 0, 0, -0.014, 0.24, 0.176, 0.246);
    for (const toe of [-1, 0, 1]) {
      ball(hand, light, toe * 0.128, -0.03, 0.143 - 0.04 * toe ** 2, 0.099, 0.141, 0.142);
    }
    return joint;
  }
  const leftPaw = paw(-1);
  const rightPaw = paw(1);
  const tail = group(root, -0.17, -1.17, -0.53);
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.37, -0.19, -0.33),
    new THREE.Vector3(-0.88, -0.13, -0.26),
    new THREE.Vector3(-1.12, 0.09, -0.14),
    new THREE.Vector3(-1.1, 0.37, -0.08),
  ]);
  mesh(tail, new THREE.TubeGeometry(path, 36, 0.15, 20), dark);
  ball(tail, dark, -1.1, 0.37, -0.08, 0.15, 0.15, 0.15);
  return { root, head, leftEar, rightEar, tail, leftPaw, rightPaw };
}

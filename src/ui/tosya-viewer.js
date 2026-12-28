import * as THREE from '../../server/static/vendor/three.module.min.js';
import { createTosya } from './tosya-model.js';
import { createFace } from './tosya-face.js';
import { expressions } from './tosya-frames.js';

const tilts = {
  curious: 0.14,
  happy: 0.04,
  wink: -0.16,
  surprise: 0.01,
  sleepy: -0.08,
  love: 0.14,
  dizzy: -0.19,
};

function placeLights(scene) {
  const key = new THREE.DirectionalLight(0xffeee1, 2.1);
  key.position.set(-3.5, 4.5, 4);
  const rim = new THREE.DirectionalLight(0xd8ceff, 2.75);
  rim.position.set(3, 2, -4);
  scene.add(new THREE.HemisphereLight(0xfff7f6, 0xf0dbea, 1.95), key, rim);
}

export function createRenderer(canvas, context) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const size = Math.ceil(188 * Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(size, size, false);
  const scene = new THREE.Scene();
  // The ears and ribbons stay inside this radius at every yaw and pitch.
  const radius = 1.625;
  const camera = new THREE.OrthographicCamera(-radius, radius, radius, -radius, 0.1, 20);
  camera.position.z = 6;
  placeLights(scene);
  const { root, head, leftEar, rightEar, knot } = createTosya();
  const setFace = createFace(head);
  scene.add(root);
  let lastPose, lastBlink;
  function pose(from, to, t, motion) {
    const { x = 0, y = 0, press = 0, hover = 0, lag = 0, twist = 0, lift = 0, blink = 0 } = motion;
    const start = expressions[from],
      end = expressions[to];
    const weight = (name) => (start === name ? 1 - t : 0) + (end === name ? t : 0);
    const bounce = Math.sin(Math.PI * t);
    const dizzy = weight('dizzy');
    const sway = end === 'dizzy' ? Math.sin(2 * Math.PI * t) * bounce : 0;
    if (t !== 1 || lastPose !== to || lastBlink !== blink) {
      setFace(start, end, t, blink);
      lastPose = t === 1 ? to : null;
      lastBlink = blink;
    }
    setFace.look(x, y);
    head.rotation.z =
      THREE.MathUtils.lerp(tilts[start], tilts[end], t) + 0.16 * sway - 0.12 * twist - 0.035 * x;
    head.rotation.x =
      0.18 * weight('sleepy') -
      0.14 * weight('surprise') +
      0.09 * dizzy +
      0.155 * y +
      0.15 * press -
      0.17 * lift;
    head.rotation.y = -0.08 * weight('curious') + 0.14 * sway + 0.26 * x + 0.54 * twist;
    const droop = 0.85 * dizzy + 0.12 * bounce + 0.28 * lag + 0.12 * blink;
    knot.rotation.z = 0.2 * lag - 0.15 * twist;
    const scale = 1 - 0.087 * press + 0.042 * hover + 0.04 * lift;
    root.scale.set(scale, scale - 0.035 * press, scale);
    root.position.set(0.024 * x, 0.05 * hover - 0.102 * press + 0.14 * lift, 0);
    leftEar.rotation.set(-0.45 * dizzy, 0, droop);
    rightEar.rotation.set(-0.45 * dizzy, 0, -droop);
  }
  return function draw(yaw, pitch, from, to, mix, motion = {}) {
    pose(from, to, mix, motion);
    root.rotation.set(THREE.MathUtils.degToRad(pitch), THREE.MathUtils.degToRad(yaw), 0, 'XYZ');
    renderer.render(scene, camera);
  };
}

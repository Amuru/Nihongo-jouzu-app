import * as THREE from '../../server/static/vendor/three.module.min.js';
import { createTosya } from './tosya-model.js';
import { createFace } from './tosya-face.js';
import { expressions } from './tosya-frames.js';

const tilts = [0.17, 0.04, -0.16, 0.01, -0.08, 0.14];

function placeLights(scene) {
  const key = new THREE.DirectionalLight(0xffeee1, 1.9);
  key.position.set(-3.5, 5, 4);
  const rim = new THREE.DirectionalLight(0xd8ceff, 2.45);
  rim.position.set(3, 3, -4);
  scene.add(new THREE.HemisphereLight(0xfff7f6, 0xe2d2ea, 2), key, rim);
}

export function createRenderer(canvas, context) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const size = Math.ceil(188 * Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(size, size, false);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1.82, 1.82, 1.82, -1.82, 0.1, 20);
  camera.position.z = 6;
  placeLights(scene);
  const { root, head, leftEar, rightEar, tail, rightPaw } = createTosya();
  const setFace = createFace(head);
  scene.add(root);
  function pose(from, to, t) {
    const start = expressions[from],
      end = expressions[to];
    const bounce = Math.sin(Math.PI * t);
    setFace(start, end, t);
    head.rotation.z = tilts[from] * (1 - t) + tilts[to] * t;
    head.rotation.x = 0.18 * ((start === 'sleepy' ? 1 - t : 0) + (end === 'sleepy' ? t : 0));
    leftEar.rotation.z = bounce * 0.16;
    rightEar.rotation.z = -bounce * 0.18;
    rightPaw.rotation.x = end === 'wink' ? -bounce * 0.7 : 0;
    tail.rotation.z = -bounce * 0.34;
    root.position.y = bounce * (end === 'surprise' ? 0.16 : 0.055);
  }
  let lastPose;
  return function draw(yaw, pitch, from, to, mix) {
    if (mix !== 1 || lastPose !== to) {
      pose(from, to, mix);
      lastPose = mix === 1 ? to : null;
    }
    root.scale.setScalar(1 - Math.abs(pitch) * 0.0035);
    root.rotation.set(THREE.MathUtils.degToRad(pitch), THREE.MathUtils.degToRad(yaw), 0, 'XYZ');
    renderer.render(scene, camera);
  };
}

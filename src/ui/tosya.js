import { bindTosyaMotion } from './tosya-motion.js';
import { $ } from './dom.js';
import { bindTurntable } from './motion.js';
import { columns, frameIndex } from './tosya-frames.js';

const button = $('tosya');
const covered = () => button.hidden || $('home').hidden || document.hidden;
const fallback = button.querySelector('.tosya-fallback');
let yaw = 0,
  pitch = 0,
  render3D,
  started = false;
function draw(pose) {
  const { from, to, mix, twist, press, hover, lift, x, y } = pose;
  button.style.setProperty('--float', 0.05 * hover - 0.1 * press + 0.14 * lift);
  if (render3D) return render3D(yaw, pitch, from, to, mix, pose);
  const frame = frameIndex(yaw, pitch, from, to, mix);
  button.style.setProperty('--frame-x', -(frame % columns) * 100 + '%');
  button.style.setProperty('--frame-y', -Math.floor(frame / columns) * 100 + '%');
  const offset = y - 1.4 * hover + 3 * press - 4 * lift;
  const scale = 1 - 0.09 * press + 0.04 * hover + 0.04 * lift;
  fallback.style.transform = `translate(${x * 1.6}%, ${offset}%) rotate(${7 * twist + 3 * x}deg) scale(${scale})`;
}

const motion = bindTosyaMotion(button, draw, covered);
bindTurntable(null, button, null, {
  draw(y, x) {
    yaw = y;
    pitch = x;
    draw(motion.pose);
  },
  orbit: true,
  onDragStart: motion.startTurn,
  snap: 360,
  onTap: motion.tap,
  isCovered: covered,
});

async function mountModel() {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  if (!context) return;
  const { createRenderer } = await import('./tosya-viewer.js');
  const render = createRenderer(canvas, context);
  const activate = () => {
    render3D = render;
    draw(motion.pose);
    button.dataset.model = 'ready';
  };
  canvas.addEventListener('webglcontextlost', () => {
    render3D = undefined;
    draw(motion.pose);
    delete button.dataset.model;
  });
  canvas.addEventListener('webglcontextrestored', activate);
  button.append(canvas);
  activate();
}

export function showTosya(visible) {
  button.hidden = !visible;
  if (!visible || started) return;
  started = true;
  requestAnimationFrame(() => {
    if (button.hidden || $('home').hidden) {
      started = false;
      return;
    }
    mountModel().catch(() => {
      // Devices without a working GPU keep the pre-rendered poses.
      button.querySelector('canvas')?.remove();
    });
  });
}

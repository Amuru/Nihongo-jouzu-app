import { $ } from './dom.js';
import { calm, bindTurntable } from './motion.js';
import { expressions, columns, frameIndex } from './tosya-frames.js';

const button = $('tosya');
const covered = () => button.hidden || $('home').hidden || document.hidden;
let yaw = 0,
  pitch = 0,
  current = 0,
  goal = 0,
  target = 0,
  mix = 1;
let render3D,
  started = false;

function draw() {
  if (render3D) return render3D(yaw, pitch, current, target, mix);
  const frame = frameIndex(yaw, current, target, mix);
  button.style.setProperty('--frame-x', -(frame % columns) * 100 + '%');
  button.style.setProperty('--frame-y', -Math.floor(frame / columns) * 100 + '%');
}
function turn(y, x) {
  yaw = y;
  pitch = x;
  draw();
}
function transition() {
  target = goal;
  const start = performance.now();
  function tick(now) {
    const f = calm() || covered() ? 1 : Math.min(1, (now - start) / 340);
    mix = f * f * (3 - 2 * f);
    draw();
    if (f < 1) requestAnimationFrame(tick);
    else {
      current = target;
      if (current !== goal) transition();
    }
  }
  tick(start);
}
function react() {
  goal = (goal + 1) % expressions.length;
  button.dataset.expression = expressions[goal];
  if (mix === 1) transition();
}
button.dataset.expression = expressions[0];
bindTurntable(null, button, null, {
  draw: turn,
  pitchLimit: 26,
  snap: 360,
  onTap: react,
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
    render(yaw, pitch, current, target, mix);
    render3D = render;
    button.dataset.model = 'ready';
  };
  canvas.addEventListener('webglcontextlost', () => {
    render3D = undefined;
    draw();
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

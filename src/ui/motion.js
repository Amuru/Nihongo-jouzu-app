import { clamp } from '../core/utils.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// a number that runs up from one value to another
function countUp(node, from, to, ms = 900, fmt = (v) => String(v)) {
  const run = (node._run = (node._run || 0) + 1); // a newer call on the same number stops the older one
  if (calm() || from === to) {
    node.textContent = fmt(to);
    return;
  }
  const t0 = performance.now();
  const step = (t) => {
    if (node._run !== run) return;
    const k = Math.min(1, (t - t0) / ms),
      e = 1 - Math.pow(1 - k, 3);
    node.textContent = fmt(Math.round(from + (to - from) * e));
    if (k < 1) requestAnimationFrame(step);
  };
  node.textContent = fmt(from);
  requestAnimationFrame(step);
}
function bump(node) {
  if (calm()) return;
  node.classList.remove('bump');
  void node.offsetWidth;
  node.classList.add('bump');
}
function bindTurntable(
  dialog,
  stage,
  object,
  { draw, pitchLimit = 68, isCovered, onTap, onDragStart, orbit = false, snap = 180 } = {}
) {
  let yaw = 0,
    pitch = 0,
    frame,
    drag,
    moved = false;
  function paint(y, x) {
    yaw = y;
    pitch = x;
    if (draw) return draw(y, x);
    object.style.transform = 'rotateX(' + x + 'deg) rotateY(' + y + 'deg)';
    const sheen = Math.sin((y * Math.PI) / 180) * 55 + x * 0.45;
    object.style.setProperty('--sheen', 34 + sheen + '%');
  }
  function settle(target, duration, targetPitch = 0) {
    cancelAnimationFrame(frame);
    if (calm()) return paint(target, targetPitch);
    const start = performance.now(),
      from = yaw,
      tilt = pitch;
    function tick(now) {
      if (isCovered?.()) return paint(target, targetPitch);
      const t = clamp((now - start) / duration, 0, 1);
      const rest = (1 - t) ** 3;
      paint(target + (from - target) * rest, targetPitch + (tilt - targetPitch) * rest);
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  stage.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || drag) return;
    cancelAnimationFrame(frame);
    moved = false;
    stage.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yaw,
      pitch,
      time: e.timeStamp,
      velocity: 0,
      pitchVelocity: 0,
    };
  };
  stage.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    if (!moved) onDragStart?.();
    moved = true;
    const angle = drag.yaw + (dx * (orbit ? 270 : 210)) / stage.clientWidth;
    const tilt = orbit
      ? drag.pitch + (dy * 270) / stage.clientHeight
      : clamp(drag.pitch - dy * 0.65, -pitchLimit, pitchLimit);
    const dt = Math.max(8, e.timeStamp - drag.time);
    drag.velocity = 0.4 * drag.velocity + (0.6 * (angle - yaw)) / dt;
    drag.pitchVelocity = 0.4 * drag.pitchVelocity + (0.6 * (tilt - pitch)) / dt;
    drag.time = e.timeStamp;
    paint(angle, tilt);
  };
  function release(e) {
    if (drag?.id !== e.pointerId) return;
    const fling = e.type === 'pointerup' && e.timeStamp - drag.time < 90 && !calm();
    const coast = fling ? clamp(drag.velocity * 135, -360, 360) : 0;
    const lift = orbit && fling ? clamp(drag.pitchVelocity * 135, -360, 360) : 0;
    drag = null;
    const target = Math.round((yaw + coast) / snap) * snap;
    const targetPitch = orbit ? Math.round((pitch + lift) / snap) * snap : 0;
    if (moved || !onTap || pitch !== targetPitch || yaw !== target)
      settle(target, 350 + Math.max(Math.abs(coast), Math.abs(lift)), targetPitch);
  }
  stage.onpointerup = stage.onlostpointercapture = stage.onpointercancel = release;
  stage.onclick = (e) => {
    if (moved && e.detail) return;
    if (onTap) {
      if (!e.detail && (yaw % snap || pitch % snap))
        settle(Math.round(yaw / snap) * snap, 300, Math.round(pitch / snap) * snap);
      return onTap();
    }
    settle(Math.round(yaw / 180) * 180 + (calm() ? 180 : 360), 940);
  };
  stage.onkeydown = (e) => {
    const vertical = orbit && ['ArrowUp', 'ArrowDown'].includes(e.key);
    if (!vertical && !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    onDragStart?.();
    e.preventDefault();
    const step = onTap ? 45 : 180;
    const delta = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -step : step;
    if (vertical) settle(yaw, 240, Math.round(pitch / step) * step + delta);
    else settle(Math.round(yaw / step) * step + delta, onTap ? 240 : 640, orbit ? pitch : 0);
  };
  dialog?.addEventListener('close', () => {
    cancelAnimationFrame(frame);
    drag = null;
  });
  return () => {
    moved = false;
    paint(-45, 10);
    settle(0, 560);
  };
}

export { calm, bindTurntable, countUp, bump };

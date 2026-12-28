import { clamp } from '../core/utils.js';
import { calm } from './motion.js';
import { dizzy, expressions } from './tosya-frames.js';

// Keep velocity across presses, even when a new tap interrupts the rebound.
function spring(speed, damping) {
  return {
    value: 0,
    velocity: 0,
    target: 0,
    step(dt) {
      const distance = this.target - this.value;
      this.velocity += (speed * speed * distance - 2 * damping * speed * this.velocity) * dt;
      this.value += this.velocity * dt;
    },
    moving() {
      if (Math.abs(this.velocity) + Math.abs(this.target - this.value) * speed > 0.018) return true;
      this.value = this.target;
      this.velocity = 0;
      return false;
    },
  };
}

export function bindTosyaMotion(button, draw, covered) {
  const press = spring(33, 0.63),
    turn = spring(14, 0.54),
    lift = spring(16, 0.57);
  const gazeX = spring(19, 0.82),
    gazeY = spring(19, 0.82),
    hover = spring(18, 0.76);
  const follow = spring(21, 0.54);
  const springs = [press, turn, lift, gazeX, gazeY, hover, follow];
  const pose = {
    from: 0,
    to: 0,
    mix: 1,
    x: 0,
    y: 0,
    hover: 0,
    press: 0,
    twist: 0,
    lift: 0,
    lag: 0,
    blink: 0,
  };
  let goal = 0,
    progress = 1,
    frame,
    last,
    blinkAt,
    blinkTimer;
  let downAt,
    held = false,
    dragging = false,
    direction = 1;
  let taps = [];
  const point = (value) => clamp(value, -1, 1);

  function request() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function stepFace(now, dt) {
    if (progress === 1 && pose.to !== goal) {
      pose.from = pose.to;
      pose.to = goal;
      progress = 0;
    }
    const duration = pose.to === goal ? 0.28 : 0.09;
    progress = Math.min(1, progress + dt / duration);
    pose.mix = progress * progress * (3 - 2 * progress);
    const blink = (now - blinkAt) / 170;
    pose.blink = blink > 0 && blink < 1 ? Math.sin(Math.PI * blink) ** 2 : 0;
  }
  function tick(now) {
    frame = null;
    if (calm() || covered()) return rest();
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    if (!held && now - downAt >= 65) press.target = 0;
    stepFace(now, dt);
    // Small fixed subdivisions keep the same response on slower phones.
    const steps = Math.max(1, Math.ceil(dt * 150));
    for (let i = 0; i < steps; i++) {
      follow.target = press.value - lift.value;
      for (const s of springs) s.step(dt / steps);
    }
    const moving = springs.some((s) => s.moving());
    pose.x = gazeX.value;
    pose.y = gazeY.value;
    pose.hover = hover.value;
    pose.press = press.value;
    pose.twist = turn.value;
    pose.lift = lift.value;
    pose.lag = follow.value;
    draw(pose);
    if (moving || progress < 1 || goal !== pose.to || now - blinkAt < 170 || (!held && press.target))
      frame = requestAnimationFrame(tick);
  }
  function rest() {
    cancelAnimationFrame(frame);
    frame = blinkAt = downAt = null;
    held = dragging = false;
    for (const s of springs) s.value = s.velocity = s.target = 0;
    for (const k of Object.keys(pose)) pose[k] = 0;
    pose.from = pose.to = goal;
    progress = pose.mix = 1;
    draw(pose);
  }
  function look(event) {
    if (calm() || dragging || covered()) return;
    const box = button.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 2 - 1;
    const y = ((event.clientY - box.top) / box.height) * 2 - 1;
    gazeX.target = point(x);
    gazeY.target = point(y);
    hover.target = Math.hypot(x, y) < 1 ? 1 : 0;
    request();
  }
  function releaseLook() {
    gazeX.target = gazeY.target = hover.target = 0;
    request();
  }
  const feature = button.parentElement;
  feature.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'mouse' && !held) look(event);
    },
    { passive: true }
  );
  feature.addEventListener('pointerleave', releaseLook);
  button.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button || calm()) return;
    held = true;
    downAt = performance.now();
    look(event);
    press.target = 1;
    press.velocity = Math.max(press.velocity, 9);
  });
  function release(event) {
    if (!event.isPrimary || (!dragging && !held)) return;
    held = dragging = false;
    if (event.pointerType !== 'mouse' || event.type !== 'pointerup') releaseLook();
    request();
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    button.addEventListener(type, release);

  function startTurn() {
    taps.length = 0;
    dragging = held;
    press.target = 0;
    releaseLook();
  }
  function express(index) {
    goal = index;
    button.dataset.expression = expressions[index];
    if (calm() || covered()) rest();
    else request();
  }
  function tap() {
    if (goal === dizzy) return;
    const now = performance.now();
    if (now - taps.at(-1) > 550) taps.length = 0;
    taps = taps.filter((time) => now - time < 3000);
    taps.push(now);
    direction = Math.abs(gazeX.target) > 0.28 ? Math.sign(gazeX.target) : -direction;
    turn.velocity = direction * 14;
    lift.velocity = 13;
    if (taps.length < 10) return express((goal + 1) % dizzy);
    taps.length = 0;
    express(dizzy);
    setTimeout(() => express(0), 2200);
  }

  function scheduleBlink() {
    clearTimeout(blinkTimer);
    if (calm() || covered() || !visible) return;
    blinkTimer = setTimeout(
      () => {
        if (!held && !frame && !covered() && goal === 0) {
          blinkAt = performance.now();
          request();
        }
        scheduleBlink();
      },
      4300 + Math.random() * 3500
    );
  }
  let visible = false;
  function sync() {
    if (!visible || covered() || calm()) {
      taps.length = 0;
      rest();
    }
    scheduleBlink();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(button);
  document.addEventListener('visibilitychange', sync);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', sync);
  button.dataset.expression = expressions[0];
  return { pose, startTurn, tap };
}

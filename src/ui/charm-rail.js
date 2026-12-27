import { $ } from './dom.js';
import { calm } from './motion.js';
import { clamp } from '../core/utils.js';

const rail = $('charmRail');
const card = $('flashcard');
const stage = $('charmStage');
let gesture;
let suppressClick = false;
const sideButtons = [$('charmLeft'), $('charmRight')];

export function flipCharm(reverse) {
  card.setAttribute('aria-pressed', String(reverse));
  card.setAttribute('aria-labelledby', (reverse ? 'introMeaning' : 'introSign') + ' flipLabel');
}

const motion = { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' };
const pieces = [sideButtons[0], card, sideButtons[1]];

function pose(position, offset) {
  const tilt = Math.sign(position);
  return {
    transform: `translateX(calc(-50% + ${offset}px)) translateY(${position ? 2 : 0}%) rotate(${tilt * 14}deg) rotateY(${-tilt * 29}deg) scale(${position ? 0.76 : 1})`,
    opacity: position === 0 ? 1 : Math.abs(position) > 1 ? 0 : 0.4,
  };
}

export function settleRail(step = 0) {
  const start = parseFloat(rail.style.getPropertyValue('--drag')) || 0;
  gesture = null;
  rail.style.removeProperty('--drag');
  for (const piece of [rail, ...pieces]) piece.getAnimations().forEach((a) => a.cancel());
  if (calm() || (!step && !start)) return;
  const offset = step * stage.clientWidth * 0.47 + start;
  // After rebinding the three slots, animate each from its previous place in the rail.
  pieces.forEach((piece, i) => {
    const slot = i - 1;
    piece.animate([pose(slot + step, offset), pose(slot, 0)], motion);
  });
}

export function bindCharmRail(onStep) {
  function choose(e, step) {
    if (card.disabled || (suppressClick && e.detail)) return;
    if (step) onStep(step);
    else flipCharm(card.getAttribute('aria-pressed') !== 'true');
  }
  card.onclick = (e) => choose(e, 0);
  sideButtons.forEach((node, i) => (node.onclick = (e) => choose(e, i ? 1 : -1)));
  $('charmPrev').onclick = () => onStep(-1);
  $('charmNext').onclick = () => onStep(1);
  $('kanjiIntro').addEventListener('keydown', (e) => {
    $('kanjiIntro').removeAttribute('data-tapped');
    if (card.disabled || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    onStep(e.key === 'ArrowLeft' ? -1 : 1);
  });
  stage.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || card.disabled || gesture) return;
    suppressClick = false;
    gesture = { x: e.clientX, y: e.clientY, id: e.pointerId };
    (e.target.closest('button,.charm-side') || stage).setPointerCapture(e.pointerId);
  };
  stage.onpointermove = (e) => {
    if (e.pointerId !== gesture?.id) return;
    const dx = e.clientX - gesture.x;
    if (Math.abs(dx) > 6) suppressClick = true;
    if (!suppressClick || calm()) return;
    rail.style.setProperty('--drag', clamp(dx * 0.7, -140, 140) + 'px');
  };
  stage.onpointercancel =
    stage.onlostpointercapture =
    stage.onpointerup =
      (e) => {
        if (e.pointerId !== gesture?.id) return;
        const dx = e.clientX - gesture.x;
        if (e.type === 'pointerup' && Math.abs(dx) > Math.max(32, Math.abs(e.clientY - gesture.y))) {
          suppressClick = true;
          onStep(dx < 0 ? 1 : -1);
        } else settleRail();
      };
  $('kanjiIntro').addEventListener('close', () => {
    if ($('kanjiIntro').open) return;
    rail.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    gesture = null;
    suppressClick = false;
    rail.style.removeProperty('--drag');
  });
}

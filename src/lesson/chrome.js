import { $, el } from '../ui/dom.js';
import { activeLesson } from './state.js';
import { t } from '../core/locale.js';
import { calm } from '../ui/motion.js';
import { openPreferences } from '../ui/dialogs.js';

const qEl = $('q'),
  foot = $('foot'),
  msg = $('msg'),
  act = $('act');
function sample(tag, className, text) {
  const node = el(tag, className, text);
  node.lang = 'ja';
  return node;
}

function head() {
  // every task is answered right exactly once (a miss is repeated), so the bar never moves back
  const progress = $('prog');
  progress.classList.toggle('on-fire', activeLesson.combo >= 4);
  progress.parentElement.setAttribute('aria-valuemax', activeLesson.total);
  progress.parentElement.setAttribute('aria-valuenow', activeLesson.right);
  progress.style.transform = 'scaleX(' + activeLesson.right / activeLesson.total + ')';
  const current = activeLesson.queue[activeLesson.i];
  $('count').textContent =
    current?.type === 'intro'
      ? t('lessonIntro') + ' · ' + (activeLesson.introN + 1) + ' / ' + activeLesson.intros
      : current?.again
        ? t('lessonRetry') + ' · ' + (activeLesson.total - activeLesson.right)
        : t('lessonPractice') + ' · ' + activeLesson.right + ' / ' + activeLesson.total;
  $('heartsN').textContent = activeLesson.hearts;
  $('hearts').setAttribute('aria-label', t('heartsLeft', activeLesson.hearts));
  $('combo').textContent = activeLesson.combo >= 3 ? t('combo', activeLesson.combo) : '';
}
function setFoot(kind, title, sub, label, action) {
  if (kind !== 'bad') $('hearts').classList.remove('hit');
  foot.className = 'l-foot' + (kind ? ' ' + kind : '');
  msg.innerHTML = '';
  msg.parentElement.scrollTop = 0;
  if (title) msg.append(el('b', '', title));
  if (sub) msg.append(sub instanceof Node ? sub : el('span', '', sub));
  act.hidden = !label;
  act.textContent = label || '';
  activeLesson.action = action;
  act.disabled = action === 'check';
}
// Capture the contact point before Check becomes Continue and changes size.
function answerOrigin(event) {
  if (calm()) return;
  const box = foot.getBoundingClientRect();
  const contact = event && (event.detail || event.pointerType);
  const x = contact ? event.clientX : box.left + box.width / 2;
  const y = contact ? event.clientY : box.top + box.height / 2;
  foot.style.setProperty('--answer-x', x - box.left + 'px');
  foot.style.setProperty('--answer-y', Math.max(0, y - box.top) + 'px');
  return { x, y };
}
let questionEntrance;
function animateQuestionEntrance(first, writing) {
  questionEntrance?.cancel();
  if (calm()) return;
  questionEntrance = qEl.animate(
    [
      {
        opacity: writing ? 0.62 : 0.4,
        transform: writing
          ? 'none'
          : first
            ? 'translateY(8px) scale(.98)'
            : 'translateX(12px) scale(.986)',
      },
      { opacity: 1, transform: 'none' },
    ],
    { duration: writing ? 150 : first ? 250 : 210, easing: 'cubic-bezier(.22,1,.36,1)' }
  );
}
$('nativeAppSettings').hidden = !window.webkit?.messageHandlers?.nihongoUI;
$('nativeAppSettings').onclick = () =>
  window.webkit?.messageHandlers?.nihongoUI?.postMessage('settings');
$('lessonSettings').onclick = () => {
  const bridge = window.webkit?.messageHandlers?.nihongoUI;
  if (bridge) {
    bridge.postMessage('settings');
    return;
  }
  openPreferences($('lessonSettingsDialog'));
};
$('lessonSettingsClose').onclick = () => $('lessonSettingsDialog').close();

export { setFoot, qEl, act, head, animateQuestionEntrance, answerOrigin, sample };

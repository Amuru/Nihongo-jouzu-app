import { activeLesson, lessonIsCurrent } from './state.js';
import { act, qEl, head, setFoot, answerOrigin, sample } from './chrome.js';
import { kanaText, builtOk, recordAnswer } from './scoring.js';
import { screen } from '../ui/router.js';
import { wordLevel, box, dueText } from '../core/study.js';
import { progressState } from '../core/session.js';
import { save } from '../core/sync.js';
import { finish } from './results.js';
import { t } from '../core/locale.js';
import { sfx, buzz, speak } from '../ui/sound.js';
import { $, el } from '../ui/dom.js';
import { WORDS } from '../core/course.js';
import { logMistake } from './history.js';
import { distinction } from '../core/usage.js';

function check(event) {
  if (activeLesson.answered || act.disabled) return;
  const q = activeLesson.queue[activeLesson.i],
    tiles = !!q.target;
  const input = qEl.querySelector('.kana-answer');
  if (input) input.disabled = true;
  const ok = input
    ? kanaText(activeLesson.sel) === kanaText(q.answer)
    : tiles
      ? builtOk(q, activeLesson.built)
      : activeLesson.sel === q.answer;
  if (tiles || input) (input || qEl.querySelector('.line')).classList.add(ok ? 'ok' : 'bad');
  else
    qEl.querySelectorAll('.opt').forEach((b) => {
      b.disabled = true;
      if (b.dataset.v === q.answer) b.classList.add('ok');
      else if (b.dataset.v === activeLesson.sel) b.classList.add('bad');
    });
  resolve(ok, q, event);
}
function resolve(ok, q, event) {
  if (screen !== 'lesson' || !lessonIsCurrent()) return;
  const previous = q.w ? wordLevel(q.w) : 0;
  const result = recordAnswer(activeLesson, progressState, q, ok);
  if (!result) return;
  const source = ok && answerOrigin(event);
  if (ok) showCorrect(q, result.gain, previous);
  else showMistake(q);
  if (q.w) save();
  if (q.target && activeLesson.redraw) activeLesson.redraw();
  head();
  if (ok && activeLesson.i === activeLesson.queue.length - 1) {
    activeLesson.action = null;
    finish(true, source);
    return;
  }
  act.focus({ preventScroll: true });
}
function showCorrect(q, gain, b0) {
  const scores = `+${gain} XP`;
  const praise = t('praise');
  let title = praise[Math.floor(Math.random() * praise.length)];
  let note = scores;
  if (q.w?.dialogue || activeLesson.kind === 'mode') {
    title += ' · ' + scores;
    note = q.w.dialogue ? q.w.gl : q.w.kana + ' — ' + q.w.gl;
  } else if (q.w) {
    const b1 = wordLevel(q.w);
    if (b1 > b0) note += b1 === 3 ? t(q.w.g ? 'taskDone' : 'wordDone') : t('levelUp', b1);
    else if (!activeLesson.failed.has(q.w.id) && box(q.w) >= 3) note += ' · ' + dueText(q.w);
  }
  if (q.w || activeLesson.kanji) {
    sfx(true);
    buzz(15);
  }
  const audio = q.sound || (q.type !== 'jp2ru' && q.w?.kana);
  if (audio) speak(audio);
  setFoot('ok', title, note, t('cont'), 'next');
}
function showMistake(q) {
  sfx(false);
  buzz([40, 40, 40]);
  $('hearts').classList.add('hit');
  const sub = el('span'),
    right = q.w?.tiles ? q.w.tiles.join(' ') : q.answer;
  const translated = q.type === 'jp2ru' || q.japanese === false;
  sub.append(t('rightIs'), translated ? right : sample('span', 'jp', right));
  const options =
    q.w && !q.w.g && activeLesson.sel
      ? WORDS.filter(
          (w) => (q.type === 'jp2ru' || q.japanese === false ? w.gl : w.kana) === activeLesson.sel
        )
      : [];
  const other = options.length === 1 ? options[0] : null;
  logMistake(q.w, other);
  if (other) sub.append(el('div', 'contrast', other.kana + ' — ' + other.gl));
  const tip = distinction(q.w, other);
  if (tip) sub.append(el('div', 'pair-tip', tip));
  else if (q.w?.nt) sub.append(el('div', 'contrast', q.w.nt));
  setFoot('bad', t('wrong'), sub, t('gotIt'), 'next');
  const audio = q.sound || q.w?.kana;
  if (audio) speak(audio);
}

export { resolve, check };

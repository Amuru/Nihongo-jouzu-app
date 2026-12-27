import { streak, currentLesson, totalXp, wordRecord, percentLearned } from '../core/study.js';
import { lessonOf, WORDS, COURSE, wordsOf } from '../core/course.js';
import { $ } from '../ui/dom.js';
import { t, lessonName, lessonSubtitle } from '../core/locale.js';
import { countUp, bump } from '../ui/motion.js';
import { smartPlan } from '../lesson/plan.js';
import { storage } from '../core/storage.js';
import { historyKey } from '../lesson/history.js';
import { bigRow } from '../ui/progress.js';
import { goUnit } from '../ui/router.js';
import { mistakesPanel } from '../lesson/mistakes.js';
import { renderPost } from './home-post.js';

let shownXp = null,
  shownStreak = null; // what the header showed last, so new XP can run up
function renderHome() {
  const n = streak(),
    cur = currentLesson(),
    curL = lessonOf(cur),
    xp = totalXp();
  $('hStreak').classList.toggle('off', !n);
  $('hStreak').setAttribute('aria-label', t('streakAria', n));
  if (shownStreak != null && n > shownStreak) {
    countUp($('hStreakN'), shownStreak, n, 600);
    bump($('hStreak'));
  } else countUp($('hStreakN'), n, n);
  if (shownXp != null && xp > shownXp) {
    countUp($('hXp'), shownXp, xp, 1100);
    bump($('hXp').parentElement);
  } else countUp($('hXp'), xp, xp);
  shownXp = xp;
  shownStreak = n;
  renderPost(smartPlan(), curL);
  const mis = WORDS.filter((w) => (wordRecord(w) || {}).m);
  const history = Object.keys(storage.get(historyKey()) || {}).length;
  $('mistBtn').hidden = !mis.length && !history;
  $('mistN').textContent = mis.length ? t('mistN', mis.length) : t('mistakeHistory');
  const list = $('lessons');
  list.innerHTML = '';
  COURSE.forEach((l) => {
    const ws = wordsOf(l.id);
    const row = bigRow(
      '',
      l.glyph,
      lessonName(l),
      percentLearned(ws) + '%',
      ws,
      lessonSubtitle(l),
      false,
      () => goUnit(l.id)
    );
    row.classList.toggle('current', l.id === cur);
    row.dataset.lesson = l.id;
    list.append(row);
  });
}

$('mistBtn').onclick = mistakesPanel;

export { renderHome };

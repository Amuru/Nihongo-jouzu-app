import { streak, currentLesson, totalXp, percentLearned } from '../core/study.js';
import { COURSE, wordsOf } from '../core/course.js';
import { $ } from '../ui/dom.js';
import { t, lessonName, lessonSubtitle } from '../core/locale.js';
import { countUp, bump } from '../ui/motion.js';
import { smartPlan } from '../lesson/plan.js';
import { bigRow } from '../ui/progress.js';
import { goUnit } from '../ui/router.js';
import { renderPost } from './home-post.js';

let shownXp = null,
  shownStreak = null; // what the header showed last, so new XP can run up
function renderHome() {
  const n = streak(),
    cur = currentLesson(),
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
  renderPost(smartPlan());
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

export { renderHome };

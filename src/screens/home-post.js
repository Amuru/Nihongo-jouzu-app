import { lessonName, t } from '../core/locale.js';
import { isNew } from '../core/study.js';
import { startLesson, startSmart } from '../lesson/start.js';
import { $ } from '../ui/dom.js';
import { happyCat } from '../ui/mascot.js';
import { goUnit, tabButtons } from '../ui/router.js';

function shortcut(id, symbol, label, action, description = label) {
  const button = $(id);
  const stamp = button.querySelector('b');
  stamp.textContent = symbol;
  stamp.lang = typeof symbol === 'string' ? 'ja' : document.documentElement.lang;
  button.querySelector('span').textContent = label;
  button.setAttribute('aria-label', description);
  button.onclick = action;
  button.disabled = false;
}

function practice(words, title) {
  startLesson(words, { title, kind: 'custom', pool: words });
}

function renderPost(plan, lesson) {
  // The sign and the postcards split today's queue. Empty sets become navigation shortcuts.
  if (plan.review) {
    const review = plan.words.slice(0, plan.review);
    shortcut(
      'postSign',
      review.length,
      t('homeReview'),
      () => practice(review, t('tReview')),
      t('unitReview', review.length)
    );
  } else shortcut('postSign', lesson.glyph, lessonName(lesson), () => goUnit(lesson.id));

  if (plan.fresh) {
    const fresh = plan.words.filter(isNew);
    shortcut(
      'postCards',
      fresh.length,
      t('homeNewWords', fresh.length),
      () => practice(fresh, t('wordSource')),
      t('btnLearn') + ' · ' + t('wordsN', fresh.length)
    );
  } else
    shortcut('postCards', '辞', t('dict'), () =>
      tabButtons.find((b) => b.dataset.tab === 'dict').click()
    );

  $('nowSub').textContent = t('wordsN', plan.words.length);
  $('smartBtn').disabled = false;
}

const cat = $('tosya');
const [regular, happy] = cat.querySelectorAll('img');
happy.src = happyCat;
Promise.all([regular.decode(), happy.decode()])
  .then(() => cat.classList.add('post-ready'))
  .catch(() => {
    /* The first expression remains visible. */
  });
cat.onclick = () => {
  cat.setAttribute('aria-pressed', cat.getAttribute('aria-pressed') !== 'true');
};
$('smartBtn').onclick = () => startSmart();

export { renderPost };

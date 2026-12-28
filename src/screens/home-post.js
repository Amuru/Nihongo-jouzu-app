import { t } from '../core/locale.js';
import { WORDS } from '../core/course.js';
import { wordRecord } from '../core/study.js';
import { storage } from '../core/storage.js';
import { historyKey } from '../lesson/history.js';
import { mistakesPanel } from '../lesson/mistakes.js';
import { startSmart } from '../lesson/start.js';
import { $ } from '../ui/dom.js';
import { renderHomeStyle } from './home-style.js';

function renderMistakes() {
  const count = WORDS.filter((w) => wordRecord(w)?.m).length;
  const button = $('mistBtn');
  const history = !count && storage.get(historyKey());
  button.hidden = !count && !WORDS.some((w) => history?.[w.id]);
  if (button.hidden) return;
  const label = t(count ? 'mistTitle' : 'mistakeHistory');
  $('mistLabel').textContent = label;
  $('mistN').hidden = !count;
  $('mistN').textContent = count || '';
  button.setAttribute('aria-label', count ? label + ' · ' + t('mistN', count) : label);
}

export function renderPost({ words, review, fresh }) {
  renderHomeStyle();
  $('nowSub').textContent = t('wordsN', words.length);
  const action = review === words.length ? 'homeReview' : fresh === words.length ? 'homeLearn' : 'start';
  $('smartBtn').textContent = t(action);
  $('smartBtn').disabled = false;
  renderMistakes();
}

$('smartBtn').onclick = () => startSmart();
$('mistBtn').onclick = mistakesPanel;

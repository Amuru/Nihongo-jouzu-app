import { el, action, $ } from '../ui/dom.js';
import { KANJI, kanjiGroups } from '../core/course.js';
import { progressState } from '../core/session.js';
import { t, lessonName } from '../core/locale.js';
import { kanjiProgress } from '../ui/progress.js';
import { show } from '../ui/router.js';
import { introduceKanji } from './omamori.js';

function kanjiGrid({ lesson, entries }) {
  const grid = el('div', 'kanji-grid');
  for (const entry of entries) {
    const done = KANJI.progress(progressState.passed, entry.char);
    const button = action('', () => introduceKanji(entry, lesson), 'kanji-tile');
    const glyph = el('span', 'jp', entry.char);
    glyph.lang = 'ja';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', t('kanjiProgress', entry.char, done, KANJI.count));
    button.dataset.state = done === KANJI.count ? 'mastered' : done ? 'learning' : 'new';
    button.append(glyph, kanjiProgress(done));
    grid.append(button);
  }
  return grid;
}
function renderKanjiCatalog() {
  const groups = $('kanjiGroups');
  groups.replaceChildren();
  for (const group of kanjiGroups) {
    const section = el('section', 'kanji-group'),
      header = el('div', 'kanji-group-head');
    const mastered = group.entries.filter(
      (e) => KANJI.progress(progressState.passed, e.char) === KANJI.count
    ).length;
    const total = group.entries.length;
    const label = mastered ? t('kanjiLearnedCount', mastered, total) : t('kanjiSize', total);
    header.append(el('h2', '', lessonName(group.lesson)), el('p', 'legend', label));
    section.append(header, kanjiGrid(group));
    groups.append(section);
  }
}
function openKanjiCatalog(focusChar) {
  renderKanjiCatalog();
  show('kanjiCatalog');
  if (focusChar) {
    const target = [...$('kanjiGroups').querySelectorAll('button')].find(
      (b) => b.firstChild.textContent === focusChar
    );
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest' });
  }
}

export { kanjiGrid, renderKanjiCatalog, openKanjiCatalog };

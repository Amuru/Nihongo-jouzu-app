import { KANJI, kanjiGroups } from '../core/course.js';
import { progressState } from '../core/session.js';
import { lang, t } from '../core/locale.js';
import { action, el } from '../ui/dom.js';
import { omamoriArt } from '../ui/omamori.js';
import { kanjiProgress } from '../ui/progress.js';
import { openKanji } from '../ui/router.js';

const previewSize = 5;

export function collectKanji() {
  const earned = [];
  let next;
  for (const { lesson, entries } of kanjiGroups) {
    for (const entry of entries) {
      const done = KANJI.progress(progressState.passed, entry.char);
      if (done === KANJI.count) earned.push({ entry, lesson, done });
      else if (!next || done > next.done) next = { entry, lesson, done };
    }
  }
  return { earned, next };
}

function studyButton({ entry, lesson, done }, className) {
  const button = action('', () => openKanji(entry, lesson), className);
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute(
    'aria-label',
    t('kanjiProgress', entry.char, done, KANJI.count) + ' · ' + entry.meaning[lang()]
  );
  return button;
}

function firstCharm(next) {
  const button = studyButton(next, 'first-charm');
  const tile = el('span', 'jp', next.entry.char);
  tile.lang = 'ja';
  tile.append(kanjiProgress(next.done));
  const hint = el('span', '', t('omamoriFirst', KANJI.count));
  hint.id = 'firstCharmHint';
  button.setAttribute('aria-describedby', hint.id);
  button.append(tile, hint);
  return button;
}

function charm(item) {
  const button = studyButton(item, 'profile-charm');
  button.title = item.entry.char + ' · ' + item.entry.meaning[lang()];
  button.append(omamoriArt(item.entry.char));
  return button;
}

function expandButton(grid, items) {
  const button = action(
    t('omamoriShow'),
    () => {
      const expand = button.getAttribute('aria-expanded') === 'false';
      if (expand) grid.append(...items.map(charm));
      else while (grid.childElementCount > previewSize) grid.lastChild.remove();
      button.setAttribute('aria-expanded', String(expand));
      button.textContent = t(expand ? 'omamoriHide' : 'omamoriShow');
    },
    'activity-toggle'
  );
  button.setAttribute('aria-controls', grid.id);
  button.setAttribute('aria-expanded', 'false');
  return button;
}

export function collectionPanel({ earned, next }) {
  const shelf = el('section', 'panel charm-shelf');
  const heading = el('div', 'activity-heading');
  const title = el('strong', '', t('profileOmamori'));
  heading.append(title);
  shelf.append(heading);
  if (!earned.length) {
    if (next) shelf.append(firstCharm(next));
    return shelf;
  }
  title.append(el('span', '', earned.length));
  const grid = el('div', 'charm-grid');
  grid.id = 'profileCharms';
  const preview = earned.slice(0, previewSize);
  grid.style.setProperty('--columns', preview.length);
  grid.append(...preview.map(charm));
  if (earned.length > previewSize) heading.append(expandButton(grid, earned.slice(previewSize)));
  shelf.append(grid);
  return shelf;
}

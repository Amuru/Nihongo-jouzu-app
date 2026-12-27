import { $, action, el } from '../ui/dom.js';
import { kanjiGroups, KANJI } from '../core/course.js';
import { progressState } from '../core/session.js';
import { t, lang, lessonName } from '../core/locale.js';
import { shuffle } from '../core/utils.js';
import { calm } from '../ui/motion.js';
import { sayBtn } from '../ui/sound.js';
import { setKanjiMeter } from '../ui/progress.js';
import { bindCharmRail, flipCharm, settleRail } from '../ui/charm-rail.js';
import { completionSeal } from '../ui/seal.js';
import { omamoriArt } from '../ui/omamori.js';
import { startKanjiStudy } from '../lesson/start.js';

const dialog = $('kanjiIntro');
const card = $('flashcard');
$('charmSeal').replaceChildren(completionSeal());
let group, index;
const current = (step = 0) =>
  group.entries[(index + step + group.entries.length) % group.entries.length];

function example(entry) {
  if (entry.basic.text !== entry.char) return entry.basic;
  return entry.terms.find((term) => term.text !== entry.char) || entry.basic;
}

function reading(entry) {
  const word = example(entry);
  const label = el('span', 'jp');
  label.lang = 'ja';
  label.classList.toggle('long', word.text.length + word.kana.length > 9);
  label.append(el('strong', '', word.text), el('span', '', word.kana));
  const readings = el('span', 'jp', entry.readings);
  readings.id = 'introReadings';
  readings.lang = 'ja';
  const detail = el('span', 'charm-readings');
  detail.append(el('span', '', t('introReadings')), readings);
  const row = $('introExample');
  row.replaceChildren(label, detail);
  const audio = sayBtn(word.kana);
  if (audio) {
    audio.setAttribute('aria-label', t('say') + ' ' + word.kana);
    row.append(audio);
  }
}

function showStudy() {
  dialog.removeAttribute('data-quiz');
  card.disabled = false;
  $('charmStudy').hidden = false;
  $('charmTest').hidden = true;
  $('charmSeal').hidden = true;
  $('charmQuiz').textContent = t('kanjiQuiz');
}

const readingsOf = (entry) => entry.readings.split(/[・\s/]+/u).filter(Boolean);

function readingQuestion(entry) {
  if (KANJI.progress(progressState.passed, entry.char)) {
    const word = example(entry);
    return {
      ...word,
      prompt: 'kanjiReadWord',
      alternatives: group.entries.map((item) => example(item).kana).filter((kana) => kana !== word.kana),
    };
  }
  const readings = readingsOf(entry);
  return {
    text: entry.char,
    kana: readings.includes(entry.basic.kana) ? entry.basic.kana : readings[0],
    prompt: 'kanjiPickReading',
    alternatives: group.entries
      .map((item) => readingsOf(item)[0])
      .filter((kana) => !readings.includes(kana)),
  };
}

function practice() {
  const word = readingQuestion(current());
  const alternatives = shuffle([...new Set(word.alternatives)]).slice(0, 2);
  const choices = shuffle([word.kana, ...alternatives]);
  flipCharm(false);
  dialog.setAttribute('data-quiz', '');
  $('charmStudy').hidden = true;
  $('charmTest').hidden = false;
  $('charmQuiz').textContent = t('back');
  card.disabled = true;
  $('testWord').textContent = word.text;
  $('testPrompt').textContent = t(word.prompt);
  const list = $('testChoices');
  list.replaceChildren();
  for (const kana of choices) {
    const option = action(
      kana,
      () => {
        const right = kana === word.kana;
        option.dataset.answer = right ? 'right' : 'wrong';
        $('testPrompt').textContent = right ? t('praise')[1] : t('kanjiStrokeRetry');
        if (right) {
          $('charmSeal').hidden = false;
          for (const button of list.children) button.disabled = true;
          $('introStart').focus({ preventScroll: true });
        }
      },
      'jp'
    );
    option.lang = 'ja';
    list.append(option);
  }
  list.firstChild.focus({ preventScroll: true });
}

export function refreshCharmProgress() {
  const entry = current();
  const done = KANJI.progress(progressState.passed, entry.char);
  const mastered = done === KANJI.count;
  $('charmState').textContent = t('kanjiProgress', entry.char, done, KANJI.count);
  setKanjiMeter($('flashMeter'), entry.char, done);
  $('introStart').textContent = t(mastered ? 'kanjiRepeat' : done ? 'cont' : 'start');
  $('introStart').setAttribute(
    'aria-label',
    $('introStart').textContent +
      ' · ' +
      (mastered ? entry.char : t('kanjiToday', entry.char, done + 1, KANJI.count))
  );
}

function showEntry(step) {
  const entry = current();
  const meaning = entry.meaning[lang()];
  card.dataset.symbol = entry.char;
  card.title = t('kanjiFlip');
  $('introSign').textContent = entry.char;
  $('introMeaning').textContent = meaning;
  $('introMeaning').classList.toggle('long', meaning.length > 10);
  for (const [node, reverse] of [
    [$('introSign'), false],
    [$('introMeaning'), true],
  ]) {
    node.parentElement.replaceChildren(omamoriArt(entry.char, reverse), node);
  }
  $('charmLeft').replaceChildren(omamoriArt(current(-1).char));
  $('charmRight').replaceChildren(omamoriArt(current(1).char));
  $('flashLesson').textContent = lessonName(group.lesson);
  refreshCharmProgress();
  reading(entry);
  flipCharm(false);
  for (const animation of $('flashcardBody').getAnimations()) animation.cancel();
  settleRail(step);
}
bindCharmRail((step) => {
  if (card.disabled) return;
  index = group.entries.indexOf(current(step));
  showEntry(step);
});
$('charmQuiz').onclick = () => (card.disabled ? showStudy() : practice());
$('introStart').onclick = () => {
  dialog.close();
  startKanjiStudy(current(), group.lesson);
};
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
    dialog.close();
});
export function introduceKanji(entry, lesson) {
  group = kanjiGroups.find((g) => g.lesson.id === lesson.id);
  index = group.entries.findIndex((e) => e.char === entry.char);
  showStudy();
  showEntry(0);
  const trigger = document.activeElement;
  dialog.toggleAttribute('data-tapped', !trigger?.matches(':focus-visible'));
  dialog.showModal();
  dialog.scrollTop = 0;
  if (!calm()) {
    const rect = trigger?.getBoundingClientRect();
    const origin = rect ? (rect.left + rect.width / 2 - window.innerWidth / 2) * 0.055 : 0;
    $('charmRail').animate(
      [
        { opacity: 0, transform: 'translate(' + origin + 'px,10px) scale(.92)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' }
    );
  }
}

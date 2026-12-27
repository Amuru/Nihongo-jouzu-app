import { el } from '../ui/dom.js';
import { t } from '../core/locale.js';
import { activeLesson, lessonIsCurrent } from './state.js';
import { act, qEl, setFoot, head, sample } from './chrome.js';
import { speak, buzz, sfx } from '../ui/sound.js';
import { shuffle } from '../core/utils.js';
import { resolve } from './feedback.js';
import { logMistake } from './history.js';

function renderOptions(options, jpOpts, two, sayOpts) {
  const grid = el('div', 'opts' + (two ? ' two' : ''));
  options.forEach((o, n) => {
    const b = el('button', 'btn opt');
    b.type = 'button';
    b.dataset.v = o;
    b.setAttribute('aria-pressed', 'false');
    const label =
      jpOpts && o !== '×' ? sample('span', 't jp', o) : el('span', 't', o === '×' ? t('nothing') : o);
    b.append(el('span', 'n', n + 1), label);
    b.onclick = () => {
      if (activeLesson.answered) return;
      activeLesson.sel = o;
      grid.querySelectorAll('.opt').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      act.disabled = false;
      if (jpOpts && sayOpts) speak(o);
    };
    grid.append(b);
  });
  qEl.append(grid);
  setFoot('', '', '', t('check'), 'check');
}

function renderBuild(q, target, extra, wide) {
  const tiles = shuffle([...target, ...extra]).map((g, id) => ({ g, id }));
  const line = el('div', 'line'),
    bank = el('div', 'bank'),
    cls = 'btn tile' + (wide ? ' w' : '');
  line.lang = bank.lang = 'ja';
  activeLesson.built = [];
  q.target = target;
  const picks = tiles.map((tile) => {
    const source = el('button', cls, tile.g);
    const placed = el('button', cls, tile.g);
    source.type = placed.type = 'button';
    source.onclick = () => {
      activeLesson.built.push(tile);
      buzz(8);
      draw();
    };
    placed.onclick = () => {
      activeLesson.built = activeLesson.built.filter((x) => x !== tile);
      draw();
    };
    bank.append(source);
    return { source, placed };
  });
  function draw() {
    tiles.forEach((tile, i) => {
      const used = activeLesson.built.includes(tile);
      const { source, placed } = picks[i];
      source.classList.toggle('ghost', used);
      source.disabled = used || activeLesson.answered;
      placed.disabled = activeLesson.answered;
      if (!used) placed.remove();
    });
    for (const tile of activeLesson.built) {
      const { placed } = picks[tile.id];
      if (!placed.parentNode) line.append(placed);
    }
    if (activeLesson.action === 'check') act.disabled = !activeLesson.built.length;
  }
  activeLesson.redraw = draw;
  qEl.append(line, bank);
  setFoot('', '', '', t('check'), 'check');
  draw();
}

function renderMatch(q, kind) {
  kind.append(t('qMatch'));
  const left = el('div'),
    right = el('div'),
    wrap = el('div', 'match');
  left.lang = 'ja';
  let sL = null,
    sR = null,
    matched = 0;
  const pending = new Map();
  const pick = (b, side, event) => {
    if (!lessonIsCurrent() || activeLesson.queue[activeLesson.i] !== q || b.classList.contains('ok'))
      return;
    clearTimeout(pending.get(b));
    b.classList.remove('bad');
    if (side === 'L') {
      sL && sL.setAttribute('aria-pressed', 'false');
      sL = b;
      speak(b.dataset.say);
    } else {
      sR && sR.setAttribute('aria-pressed', 'false');
      sR = b;
    }
    b.setAttribute('aria-pressed', 'true');
    if (!sL || !sR) return;
    const a = sL,
      c = sR;
    sL = sR = null;
    a.setAttribute('aria-pressed', 'false');
    c.setAttribute('aria-pressed', 'false');
    if (a.dataset.k === c.dataset.k) {
      a.classList.add('ok');
      c.classList.add('ok');
      a.disabled = c.disabled = true;
      matched++;
      buzz(12);
      if (matched === q.ws.length) {
        sfx(true);
        resolve(true, q, event);
      }
    } else {
      activeLesson.missedPairs.add(a.dataset.k);
      logMistake(
        q.ws.find((w) => w.id === a.dataset.k),
        q.ws.find((w) => w.id === c.dataset.k)
      );
      [a, c].forEach((x) => {
        x.classList.add('bad');
        pending.set(
          x,
          setTimeout(() => x.classList.remove('bad'), 380)
        );
      });
      activeLesson.combo = 0;
      activeLesson.wrong++;
      sfx(false);
      buzz([30, 40, 30]);
      head();
    }
  };
  shuffle(q.ws).forEach((w) => {
    const b = el('button', 'btn pair jp', w.kana);
    b.type = 'button';
    b.dataset.k = w.id;
    b.dataset.say = w.kana;
    b.onclick = (event) => pick(b, 'L', event);
    left.append(b);
  });
  shuffle(q.ws).forEach((w) => {
    const b = el('button', 'btn pair', w.gl);
    b.type = 'button';
    b.dataset.k = w.id;
    b.onclick = (event) => pick(b, 'R', event);
    right.append(b);
  });
  wrap.append(left, right);
  qEl.append(wrap);
  kind.append(el('span', 'match-hint', t('matchHint')));
  setFoot('', '', '', '', null);
}

export { renderOptions, renderMatch, renderBuild };

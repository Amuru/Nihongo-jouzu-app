import { $, el } from '../ui/dom.js';
import { happyCat, regularCat } from '../ui/mascot.js';
import { calm } from '../ui/motion.js';
import { completionSeal } from '../ui/seal.js';
import { omamoriArt } from '../ui/omamori.js';

let celebration;
function clearResult() {
  celebration?.destroy();
  celebration = null;
}

function mascot(passed) {
  const cat = el('img');
  cat.alt = '';
  cat.src = passed ? happyCat : regularCat;
  if (!passed || calm() || !window.lottie) return cat;
  const sticker = el('div', 'tosya-sticker');
  try {
    // Lottie mutates the artwork. Start each celebration with a fresh copy.
    celebration = window.lottie.loadAnimation({
      container: sticker,
      renderer: 'svg',
      autoplay: false,
      loop: false,
      animationData: JSON.parse($('successSticker').textContent),
    });
    celebration.addEventListener('error', () => sticker.replaceWith(cat));
    return sticker;
  } catch {
    return cat;
  }
}

function resultHero(passed, title, kanji) {
  const hero = el('header', 'finish-hero');
  const art = el('div', 'finish-art');
  art.setAttribute('aria-hidden', 'true');
  art.append(kanji && passed ? omamoriArt(kanji.entry.char) : mascot(passed));
  if (passed) {
    const stamp = el('span', 'finish-stamp');
    stamp.append(completionSeal());
    art.append(stamp);
  }
  hero.append(art, el('h2', '', title));
  return hero;
}

function playCelebration() {
  if (!calm()) celebration?.play();
}

export { resultHero, playCelebration, clearResult };

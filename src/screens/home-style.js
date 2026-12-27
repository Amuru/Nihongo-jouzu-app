import { $, el, action, CHECK_SVG } from '../ui/dom.js';
import { PREF, setPreference } from '../core/storage.js';
import { t, lang } from '../core/locale.js';
import { bottomPanel } from '../ui/dialogs.js';
import { regularCat } from '../ui/mascot.js';
import { calm } from '../ui/motion.js';
import { fujiArt } from '../ui/home-fuji.js';
import { tokyoArt } from '../ui/home-tokyo.js';
import { darumaArt } from '../ui/home-daruma.js';
import { craneArt } from '../ui/home-crane.js';
import { showTosya } from '../ui/tosya.js';

const styles = {
  cat: {
    label: 'homeCat',
    image: () => {
      const img = new Image();
      img.alt = '';
      img.src = regularCat;
      return img;
    },
  },
  fuji: { label: 'homeFuji', image: fujiArt },
  tokyo: { label: 'homeTokyo', image: tokyoArt },
  daruma: { label: 'homeDaruma', image: darumaArt, action: 'rockDaruma' },
  crane: { label: 'homeCrane', image: craneArt, action: 'flyCrane' },
  ink: { label: 'homeInk', image: () => el('span', 'ink-seal', '日') },
};

const feature = $('homeFeature');
const selectedStyle = () => (Object.hasOwn(styles, PREF.homeStyle) ? PREF.homeStyle : 'cat');

function showStyleMenu() {
  const dialog = bottomPanel(t('homeStyle'));
  dialog.classList.add('style-dialog');
  const list = el('div', 'style-options');
  for (const [key, style] of Object.entries(styles)) {
    const selected = key === selectedStyle();
    const option = action(
      '',
      () => {
        dialog.close();
        if (selected) return;
        setPreference('homeStyle', key);
        renderHomeStyle();
      },
      'style-option'
    );
    option.setAttribute('aria-pressed', String(selected));
    option.dataset.value = key;
    const preview = el('span', 'style-preview');
    preview.setAttribute('aria-hidden', 'true');
    preview.dataset.scene = key;
    preview.append(style.image());
    const caption = el('span', 'style-label', t(style.label));
    if (selected) caption.insertAdjacentHTML('beforeend', CHECK_SVG);
    option.append(preview, caption);
    list.append(option);
  }
  dialog.append(list);
  dialog.showModal();
  list.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
}

function updateGreeting() {
  const hour = new Date().getHours();
  const [text, translation] =
    hour < 5 || hour >= 18
      ? ['こんばんは', 'homeEvening']
      : hour < 11
        ? ['おはよう', 'homeMorning']
        : ['こんにちは', 'homeDay'];
  $('greeting').textContent = text;
  $('greetingMeaning').textContent = lang() === 'ja' ? '' : t(translation);
}

function activateObject(key, art) {
  const button = action(
    '',
    () => {
      if (calm()) return;
      const daruma = key === 'daruma';
      const part = art.querySelector(daruma ? '.daruma-body' : '.crane-wing');
      part.getAnimations().forEach((a) => a.cancel());
      part.animate(
        (daruma ? [0, -14, 9, -4, 0] : [0, -12, 6, -7, 0]).map((angle) => ({
          transform: 'rotate(' + angle + 'deg)',
        })),
        {
          duration: daruma ? 540 : 680,
          easing: 'ease-in-out',
        }
      );
    },
    'scene-object'
  );
  button.dataset.tAria = styles[key].action;
  button.setAttribute('aria-label', t(styles[key].action));
  button.append(art);
  return button;
}

function renderHomeStyle() {
  const key = selectedStyle();
  updateGreeting();
  const scenic = key === 'fuji' || key === 'tokyo';
  $('smartBtn').dataset.t = scenic ? 'start' : 'homePractice';
  $('smartBtn').textContent = t($('smartBtn').dataset.t);
  showTosya(key === 'cat');
  if (feature.dataset.scene === key) return;
  const art = $('homeArt');
  const changed = !!feature.dataset.scene;
  feature.dataset.scene = key;
  if (key === 'cat') art.replaceChildren();
  else {
    const item = styles[key].image();
    art.replaceChildren(styles[key].action ? activateObject(key, item) : item);
  }
  if (changed && !calm()) {
    feature.animate(
      [
        { opacity: 0.7, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'none' },
      ],
      {
        duration: 220,
        easing: 'cubic-bezier(.22,1,.36,1)',
      }
    );
  }
}

function lessonLayout(layout) {
  $('lessons').dataset.layout = layout;
  for (const button of $('lessonView').children) {
    button.setAttribute('aria-pressed', String(button.dataset.layout === layout));
  }
}

$('homeStyle').onclick = showStyleMenu;
$('lessonView').onclick = (event) => {
  const layout = event.target.closest('button')?.dataset.layout;
  if (!layout || layout === $('lessons').dataset.layout) return;
  setPreference('lessonLayout', layout);
  lessonLayout(layout);
  if (!calm())
    $('lessons').animate(
      [
        { opacity: 0.68, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 180, easing: 'ease-out' }
    );
};
lessonLayout(PREF.lessonLayout === 'list' ? 'list' : 'grid');
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateGreeting();
});

export { renderHomeStyle };

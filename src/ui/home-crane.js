let craneId = 0;

export function craneArt() {
  const art = document.createElement('template');
  art.innerHTML = `<svg class="crane-art" viewBox="0 0 180 180" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="foldShadow">
        <stop stop-color="#110f47" stop-opacity=".56"/>
        <stop offset="1" stop-color="#16124c" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="foldPearl" x1=".38" y1="0" x2=".56" y2="1">
        <stop stop-color="#fffdf3"/><stop offset=".48" stop-color="#f2ecff"/>
        <stop offset="1" stop-color="#b3a5ef"/>
      </linearGradient>
      <linearGradient id="foldIris" x1=".9" y1="0" x2=".24" y2="1">
        <stop stop-color="#efeaff"/><stop offset=".65" stop-color="#a69ae4"/>
        <stop offset="1" stop-color="#6a64b9"/>
      </linearGradient>
      <linearGradient id="foldFace" x1=".18" y1=".4" x2=".9" y2=".69">
        <stop stop-color="#d9caff"/><stop offset=".55" stop-color="#fff9ef"/>
        <stop offset="1" stop-color="#fcf9ff"/>
      </linearGradient>
      <linearGradient id="foldGold">
        <stop stop-color="#ec9749"/><stop offset=".49" stop-color="#ffdf85"/>
        <stop offset="1" stop-color="#dd8841"/>
      </linearGradient>
      <g id="foldWave" stroke="#6762c4" stroke-width="1.25" fill="#d4ceff">
        <circle r="8"/><circle r="5.4"/><circle r="2.8"/>
      </g>
      <pattern id="foldSea" patternUnits="userSpaceOnUse" width="16" height="8" patternTransform="rotate(-15)">
        <use href="#foldWave" x="8" y="0"/>
        <use href="#foldWave" y="4"/><use href="#foldWave" x="16" y="4"/>
        <use href="#foldWave" x="8" y="8"/>
        <use href="#foldWave" y="12"/><use href="#foldWave" x="16" y="12"/>
      </pattern>
      <g id="foldFlower">
        <circle cy="-5" r="4.4"/><circle cx="4.75" cy="-1.54" r="4.4"/>
        <circle cx="2.94" cy="4" r="4.4"/><circle cx="-2.94" cy="4" r="4.4"/>
        <circle cx="-4.75" cy="-1.54" r="4.4"/>
        <path stroke="#fff3b5" stroke-width="1.25" d="M0-5v5l4.75-1.54M3 4 0 0l-3 4M0 0l-4.75-1.54"/>
        <circle r="2" fill="#ffdb7d"/>
      </g>
      <path id="foldGlimmer" d="M0-9Q1-1 7 0 1 1 0 9-1 1-7 0-1-1 0-9Z"/>
    </defs>
    <ellipse cx="90" cy="161" rx="55" ry="9" fill="url(#foldShadow)"/>
    <g fill="#ffda86">
      <use href="#foldGlimmer" x="124" y="34"/>
      <use href="#foldGlimmer" transform="translate(29 119) scale(.7)"/>
      <circle cx="46" cy="32" r="1.8"/><circle cx="158" cy="107" r="2"/>
    </g>
    <g fill="#fffbdd">
      <use href="#foldGlimmer" transform="translate(135 23) scale(.52)"/>
      <use href="#foldGlimmer" transform="translate(151 99) scale(.46)"/>
    </g>
    <path fill="url(#foldPearl)" d="M62 100 69 8l46 90z"/>
    <path fill="url(#foldSea)" d="M64 74 69 8l14 27z"/>
    <path fill="url(#foldGold)" d="m64 74 19-39 1 2-20 41z"/>
    <use href="#foldFlower" transform="translate(76 65) scale(.88)" fill="#f67470"/>
    <use href="#foldFlower" transform="translate(71 78) scale(.49)" fill="#645dc3"/>
    <circle cx="83" cy="51" r="2.6" fill="#efad43"/>
    <path fill="url(#foldIris)" d="M69 8l46 90-25-5z"/>
    <path fill="#fff" d="M69 8 90 93l-2-3z"/>
    <path fill="url(#foldFace)" d="M89 102 173 40l-55 69z"/>
    <path fill="url(#foldIris)" d="M101 108 173 40l-55 69z"/>
    <path fill="#fff" d="M99 108 173 40l-70 68z"/>
    <path fill="#8878d5" d="M104 106l29-16-15 19z"/>
    <path fill="url(#foldIris)" d="M53 104 83 72l36 29-12 23-29 9z"/>
    <path fill="#faf6ff" d="M53 104 83 72l5 30z"/>
    <path fill="#a096de" d="M53 104l35-2-10 31z"/>
    <path fill="#6b60ad" d="M78 133l10-31 19 22z"/>
    <path fill="url(#foldPearl)" d="M24 60h13l42 43-26 1z"/>
    <path fill="#fffdf4" d="M24 60h13l42 43-15 1z"/>
    <path fill="#c0afea" d="M24 60 53 104l9-2z"/>
    <path fill="url(#foldFace)" d="M7 87 24 60h13z"/>
    <path fill="url(#foldGold)" d="M7 87 24 60l3 9z"/>
    <path fill="#db745f" d="M7 87l20-18 6 1z"/>
    <g class="crane-wing">
      <path fill="url(#foldFace)" d="M53 104l66-9 38 55z"/>
      <path fill="url(#foldSea)" d="M111 96l8-1 38 55-35-24z"/>
      <path fill="url(#foldGold)" d="M109 96h2l11 30-3-1z"/>
      <use href="#foldFlower" transform="translate(108 111) rotate(18)" fill="#ff7665"/>
      <use href="#foldFlower" transform="translate(95 104) scale(.36)" fill="#7162ce"/>
      <circle cx="115" cy="122" r="2" fill="#f6b74d"/>
      <path fill="url(#foldIris)" d="M53 104l35-2 69 48z"/>
      <path fill="#fffdf6" d="M53 104l35-3 69 49-69-46z"/>
      <path fill="#f6ebff" d="M53 104l66-9-29 7z"/>
    </g>
  </svg>`.replaceAll('fold', 'fold' + ++craneId);
  return art.content.firstElementChild;
}

let tokyoId = 0;

// The skyline stretches across the card. The moon, tower and cat scale with its height.
export function tokyoArt() {
  const scene = document.createElement('template');
  scene.innerHTML = `<svg aria-hidden="true" focusable="false" width="100%" height="100%"
    style="position:absolute;inset:0;pointer-events:none;overflow:hidden">
    <defs>
      <linearGradient id="tokyoSky" x2="0" y2="1">
        <stop stop-color="#151a57"/><stop offset=".24" stop-color="#394baa"/>
        <stop offset=".44" stop-color="#8369cc"/><stop offset=".59" stop-color="#f186ae"/>
        <stop offset=".7" stop-color="#ffbc8e"/><stop offset="1" stop-color="#563879"/>
      </linearGradient>
      <linearGradient id="tokyoShade">
        <stop stop-color="#181c4e"/><stop offset=".32" stop-color="#1b2057" stop-opacity=".9"/>
        <stop offset=".58" stop-color="#202159" stop-opacity=".68"/>
        <stop offset=".76" stop-color="#312060" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="tokyoHaze" x2="0" y2="1">
        <stop stop-color="#f4acfa" stop-opacity="0"/><stop offset="1" stop-color="#ffb2d5" stop-opacity=".47"/>
      </linearGradient>
      <radialGradient id="tokyoGlow">
        <stop stop-color="#fff3af"/><stop offset=".4" stop-color="#ffbc8d" stop-opacity=".48"/>
        <stop offset="1" stop-color="#ff8f87" stop-opacity="0"/>
      </radialGradient>
      <pattern id="tokyoLights" width="21" height="24" patternUnits="userSpaceOnUse">
        <path stroke="#ffca9c" stroke-width="1.8" d="M1 2h3m2 0h3m7 0h3M6 10h3m2 0h3M1 18h3m7 0h3m2 0h3"/>
        <path stroke="#9698ec" stroke-width="1.8" d="M11 2h3M1 6h3m7 0h3m2 0h3M6 14h3m7 0h3M1 22h3m2 0h3"/>
      </pattern>
      <path id="tokyoStar" d="M0-5Q.45-.5 4 0Q.45.5 0 5Q-.45.5-4 0Q-.45-.5 0-5"/>
      <g id="tokyoOffice">
        <path fill="#303273" d="M0 0h21v64H0z"/><path fill="#222259" d="M21 0h7v64h-7z"/>
        <path fill="url(#tokyoLights)" opacity=".8" d="M0 0h21v64H0z"/>
        <path stroke="#696cb1" d="M0 0h28"/>
      </g>
      <g id="tokyoLeg">
        <path fill="#ea4449" d="M-10 92H0v25q-13 4-18 37h-14q14-23 22-62"/>
        <path fill="#ff803b" d="M-8 96h5l-3 16-14 40h-9q14-26 21-56"/>
        <path fill="none" stroke="#ffde86" stroke-width="1.4"
          d="M-11 96q-6 32-20 57M-3 97l-11 13 10-1-14 13 9 1-14 12 9 1-15 12M-18 152l-5-17 14-12-5-13h14"/>
        <path fill="none" stroke="#ffb458" stroke-width="2" d="M0 116q-12 2-18 37"/>
      </g>
    </defs>
    <rect width="100%" height="100%" fill="url(#tokyoSky)"/>
    <svg x="89%" viewBox="0 0 100 200" preserveAspectRatio="xMinYMid meet" overflow="visible">
      <circle cy="39" r="42" opacity=".48" fill="url(#tokyoGlow)"/>
      <circle cy="39" r="13" fill="#ffefd3"/>
    </svg>
    <svg viewBox="0 0 400 200" preserveAspectRatio="none">
      <g fill="#fff2c7">
        <use href="#tokyoStar" x="263" y="43"/>
        <use href="#tokyoStar" transform="translate(382 21) scale(.56)"/>
        <use href="#tokyoStar" transform="translate(217 22) scale(.68)"/>
        <path stroke="#fff" stroke-linecap="round" stroke-width="1.7"
          d="M115 8h0m26 19h0m52 30h0m49-43h0m7 53h0m27-50h0m18 21h0m38 15h0m11-37h0m47 27h0"/>
        <path stroke="#d1d2ff" stroke-linecap="round"
          d="M70 16h0m104 3h0m51 24h0m7 31h0m35-15h0m14-27h0m21-21h0m35 23h0m29-22h0m15 54h0"/>
      </g>
      <path fill="url(#tokyoHaze)" d="M400 31l-61 18 32-3-46 11 75-7zM72 32l133 34-9 2 50 10-163-17z"/>
      <path fill="url(#tokyoHaze)" d="M400 63l-32 9 8-4-56 14 25-3-72 17 127-13zM62 61l151 31-14-5 77 18-190-7z"/>
      <path fill="#ffacc2" opacity=".6" d="M400 91l-74 14 74-8zm-231 20 134 1-186-12z"/>
      <path fill="#91518a" opacity=".72" d="M128 143v-18h38v-9h9v11h22v-7h9v10h10v-6h7v-6h5v5h7v-13h9v17h5v-8h7v8h12v-13h9v15h16v-7h6v-7h7v16h23v-8h8v-6h7v7h9v-18h12v14h7v-4h12v6h16v30H128z"/>
      <path fill="#58509b" d="M110 165v-42h25v8h20v-24h17v31h31v-8h12v8h17v-9h25v-23h4v-4h8v4h5v31h8v-6h11v14h9v-9h28v-6h9v-23h11v19h13v13h5v-38h14v28h18v38z"/>
      <path stroke="#f9bfb8" stroke-width="1.7" stroke-dasharray="2 2" d="M258 109h15m65 6h12m-90 2h10m-6 5h9m96-12h12m-12 4h12m-8 8h8"/>
      <path stroke="#ff526d" stroke-width="2" d="M261 102h2m5 0h2m69 5h2m39-6h2"/>
    </svg>
    <svg x="79%" viewBox="0 0 100 200" preserveAspectRatio="xMinYMid meet" overflow="visible">
      <ellipse cy="96" rx="52" ry="69" fill="url(#tokyoGlow)" opacity=".74"/>
      <use href="#tokyoLeg"/><use href="#tokyoLeg" transform="scale(-1 1)"/>
      <path fill="#e64a49" d="M-1 25h2l3 32 7 36h-22l7-36z"/>
      <path fill="#ff943d" d="M-1 35h2l1 22 6 36H-8l6-36z"/>
      <path fill="none" stroke="#fff3bc" stroke-width="1.3"
        d="M0 14v12m0 4v6m-2 6h4m-5 5h6m-7 12 9 7-11 7 14 8-17 9M4 59l-9 7 11 7-14 8 17 9"/>
      <path fill="none" stroke="#ffcf6a" stroke-width="1.6" d="M-3 57l-7 33m13-33 7 33M-7 76H7"/>
      <path fill="#ff7541" d="M-6 52H6v6L3 61h-6l-3-3zM-16 88h32v8l-6 4h-20l-6-4z"/>
      <path stroke="#fff4be" stroke-width="4" d="M-6 55H6m-22 37h32"/>
      <path stroke="#b43c51" stroke-width="2" stroke-dasharray="1 2" d="M-5 55H6m-20 37h29"/>
      <path stroke="#ffcd61" stroke-width="1.5" d="M-16 88h32m-30 9h28"/>
      <circle cy="14" r="10" fill="url(#tokyoGlow)"/>
      <circle cy="14" r="1.6" fill="#fff6cf"/>
    </svg>
    <svg viewBox="0 0 400 200" preserveAspectRatio="none">
      <path fill="#272765" d="M248 151h46v-3h21v3h18v-4h17v24H248z"/>
      <use href="#tokyoOffice" x="182" y="101"/>
      <use href="#tokyoOffice" x="231" y="121"/>
      <path fill="#29255e" stroke="#29255e" stroke-width="2" d="M236 120v-9m3 10v-6m144-28v-7h10v6"/>
      <path stroke="#ff6c82" stroke-width="2" d="M235 111h2m146-31h2m7 0h2"/>
      <use href="#tokyoOffice" x="267" y="139"/>
      <use href="#tokyoOffice" x="304" y="144"/>
      <use href="#tokyoOffice" x="327" y="150"/>
      <use href="#tokyoOffice" transform="translate(349 127) scale(.87 .92)"/>
      <use href="#tokyoOffice" x="383" y="86"/>
      <path fill="#171a48" d="M0 200v-55h128v13h36v-33h33v17h17v11h28v-17h13v-4h7v4h7v29h21v-11h7v-5h9v5h9v14h16v-8h9v11h14v13h19v-33h10v-35h17v84z"/>
      <path fill="url(#tokyoLights)" opacity=".7" d="M170 130h19v35h-19zm74 10h18v26h-18zm47 18h19v18h-19zm97-38h12v33h-12z"/>
      <path stroke="#929eff" stroke-width="2" stroke-dasharray="5 1" d="M384 89h15m-15 3h15m-7 38h8m-8 4h8"/>
      <path fill="#101336" d="M0 178h241v-8h49v10h29v4h81v16H0z"/>
      <path stroke="#7a559a" stroke-width="2" d="M319 184h81"/>
    </svg>
    <svg x="92%" y="92%" viewBox="0 0 100 220" preserveAspectRatio="xMinYMin meet" overflow="visible">
      <path fill="#101336" d="M-10 0q-3-6 2-13l2-6q-7-2-7-8l-1-8 7 4q4-1 8 0l6-5v8q2 5-3 9C5-15 15-6 10 0z"/>
      <path fill="none" stroke="#101336" stroke-width="4" stroke-linecap="round" d="M6-2q12-1 10 7c-2 8-13 2-13 11"/>
      <path fill="none" stroke="#ffc297" stroke-linecap="round" d="M-11-24q-2-2-3-11l7 4q4-1 8 0l6-5M-6-19q0 3-2 6"/>
    </svg>
    <rect width="100%" height="100%" fill="url(#tokyoShade)"/>
  </svg>`.replaceAll('tokyo', 'tokyo' + ++tokyoId);
  return scene.content.firstElementChild;
}

let darumaId = 0;

export function darumaArt() {
  const art = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const id = `nj-daruma-${++darumaId}`;
  art.setAttribute('viewBox', '0 0 120 120');
  art.setAttribute('class', 'daruma-art');
  art.setAttribute('aria-hidden', 'true');
  art.setAttribute('focusable', 'false');
  art.innerHTML = `
    <defs>
      <radialGradient id="${id}-shadow">
        <stop stop-color="#38152a" stop-opacity=".46"/>
        <stop offset=".52" stop-color="#451937" stop-opacity=".23"/>
        <stop offset="1" stop-color="#502343" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}-lacquer" cx=".32" cy=".2" r=".84">
        <stop stop-color="#ffae83"/>
        <stop offset=".22" stop-color="#ff6246"/>
        <stop offset=".57" stop-color="#f42c29"/>
        <stop offset=".8" stop-color="#ca1124"/>
        <stop offset=".94" stop-color="#900e27"/>
        <stop offset="1" stop-color="#b52132"/>
      </radialGradient>
      <linearGradient id="${id}-glaze" x2=".27" y2="1">
        <stop stop-color="#fff3d4" stop-opacity=".9"/>
        <stop offset=".46" stop-color="#ffc091" stop-opacity=".28"/>
        <stop offset="1" stop-color="#ff7246" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="${id}-rim" cx=".46" cy=".39" r=".64">
        <stop offset=".72" stop-color="#72001d" stop-opacity="0"/>
        <stop offset=".9" stop-color="#640322" stop-opacity=".38"/>
        <stop offset="1" stop-color="#f85233" stop-opacity=".36"/>
      </radialGradient>
      <linearGradient id="${id}-gold" x1=".1" y1=".1" x2=".85" y2=".95">
        <stop stop-color="#fff5a9"/>
        <stop offset=".28" stop-color="#ffc34f"/>
        <stop offset=".5" stop-color="#fff1a2"/>
        <stop offset=".76" stop-color="#f8ac35"/>
        <stop offset="1" stop-color="#c9601b"/>
      </linearGradient>
      <radialGradient id="${id}-porcelain" cx=".38" cy=".31" r=".71">
        <stop stop-color="#fffffa"/>
        <stop offset=".59" stop-color="#fff5dd"/>
        <stop offset=".86" stop-color="#ffdfb2"/>
        <stop offset="1" stop-color="#eaa16d"/>
      </radialGradient>
      <radialGradient id="${id}-ink" cx=".32" cy=".2" r=".85">
        <stop stop-color="#51404a"/>
        <stop offset=".62" stop-color="#251820"/>
        <stop offset="1" stop-color="#170f1b"/>
      </radialGradient>
      <g id="${id}-eye">
        <circle r="10.2" fill="#fffefa" stroke="#38232b" stroke-width="1.7"/>
        <circle cx="-1" cy=".1" r="7.35" fill="url(#${id}-ink)"/>
        <circle cx="-3.2" cy="-3" r="2.25" fill="white"/>
        <circle cx="2.5" cy="3" r=".95" fill="#ffe9cb"/>
      </g>
      <g id="${id}-brush" fill="#291923">
        <path d="M52 39C45 32 34 30 26 39Q29 32 35 31L31 30Q37 27 44 31L40 28Q49 29 52 39"/>
        <path d="M51 43Q44 35 34 37Q44 31 51 43"/>
        <path d="M54 56Q52 63 43 62Q33 62 29 57Q33 65 46 64Q37 68 31 63Q38 72 50 64Q48 67 43 69Q54 67 54 56"/>
        <ellipse cx="26" cy="53" rx="5.4" ry="2.8" fill="#fa785f" opacity=".75"/>
      </g>
      <path id="${id}-petal" d="M0-2.5C-8-6-4-13 0-10C4-13 8-6 0-2.5"/>
      <path id="${id}-shell" d="M59 4C88 4 107 25 112 58C117 91 96 111 61 111C27 111 3 95 7 62C11 29 28 4 59 4"/>
      <g id="${id}-blossom">
        <use href="#${id}-petal"/>
        <use href="#${id}-petal" transform="rotate(72)"/>
        <use href="#${id}-petal" transform="rotate(144)"/>
        <use href="#${id}-petal" transform="rotate(216)"/>
        <use href="#${id}-petal" transform="rotate(288)"/>
        <circle r="1.65"/>
      </g>
    </defs>
    <ellipse cx="62" cy="109" rx="51" ry="10" fill="url(#${id}-shadow)"/>
    <g class="daruma-body">
      <use href="#${id}-shell" fill="url(#${id}-lacquer)"/>
      <use href="#${id}-shell" fill="url(#${id}-rim)"/>
      <path fill="url(#${id}-glaze)" d="M12 48C17 27 31 5 59 5Q84 5 98 27Q77 7 49 14C31 18 20 29 12 48"/>
      <path fill="#fffde7" opacity=".61" d="M22 29Q30 13 49 10Q52 10 49 12Q36 16 27 27Q22 33 22 29"/>
      <ellipse cx="19" cy="36" rx="2.1" ry="3.8" transform="rotate(24 19 36)" fill="#fff7cf" opacity=".52"/>
      <path fill="#ff9170" opacity=".42" d="M104 41Q120 80 92 99Q115 77 104 41"/>
      <g transform="rotate(-4 56 57)">
        <path fill="#971829" opacity=".64" d="M55 18C81 18 98 30 98 51C98 67 80 78 55 78C31 78 14 69 14 51C14 30 31 18 55 18"/>
        <path fill="url(#${id}-porcelain)" stroke="url(#${id}-gold)" stroke-width="2" d="M55 19C81 19 96 31 96 49C96 65 80 75 55 75C31 75 16 66 16 49C16 30 31 19 55 19"/>
        <use href="#${id}-brush"/>
        <use href="#${id}-brush" transform="translate(111 0) scale(-1 1)"/>
        <g class="daruma-eyes">
          <use href="#${id}-eye" x="39" y="47"/>
          <use href="#${id}-eye" x="72" y="47"/>
        </g>
        <path d="M52 52Q55.5 48 59 52Q55.5 51 52 52" fill="#bb573d"/>
        <path d="M53 56Q55.5 58 58 56" stroke="#3b2123" stroke-width="1.9" fill="none" stroke-linecap="round"/>
        <path d="M51 63Q55.5 66 60 63Q55.5 70 51 63" fill="#c52429"/>
        <g fill="url(#${id}-gold)">
          <path d="M14 65Q20 76 38 79Q22 84 14 65M17 77Q27 84 39 83Q29 92 17 77M25 90Q33 92 40 87Q37 97 25 90"/>
          <path d="M101 65Q93 78 74 79Q91 84 101 65M97 77Q87 84 73 83Q84 92 97 77M89 90Q81 92 72 87Q76 97 89 90"/>
        </g>
        <use href="#${id}-blossom" x="56.5" y="92.4" fill="#821329"/>
        <use href="#${id}-blossom" x="56" y="91" fill="url(#${id}-gold)"/>
      </g>
    </g>`;
  return art;
}

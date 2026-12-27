let nextFuji = 0;

// Keep the cut-paper scene square, letting the sky and lake bleed beyond its edges.
export function fujiArt() {
  const id = `fuji-${++nextFuji}`;
  const art = document.createElement('template');
  art.innerHTML = `<svg id="${id}" class="home-fuji" aria-hidden="true" focusable="false"
    style="position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit;overflow:hidden">
    <style>
      #${id} {
        --paper: #fff5e5; --sky: #ffc9a6; --haze: #ffe5ac;
        --sun: #fa5144; --glow: #ff9956; --cloud: #fff6dc;
        --peak: #565896; --base: #afb7e4; --snow: #fff9ed; --shade: #363773;
        --hills: #8889be; --woods: #54578e; --bank: #323563;
        --water: #ffdeba; --deep: #959dd9; --spark: #fff9e1;
        --vermillion: #ee4730; --birds: #584776;
      }
      [data-theme="dark"] #${id} {
        --paper: #282744; --sky: #373672; --haze: #c4839e;
        --sun: #fff9d8; --glow: #ffd493; --cloud: #8985bb;
        --peak: #474d94; --base: #a3a4d2; --snow: #d7dcff; --shade: #24245d;
        --hills: #595c93; --woods: #333663; --bank: #1a1b39;
        --water: #ba8aa5; --deep: #353d7a; --spark: #ffe2ae;
        --vermillion: #fa6748; --birds: #e2deff;
      }
      @media (forced-colors: active) { #${id} { display: none } }
    </style>
    <defs>
      <linearGradient id="${id}-sky" x2="0" y2="1">
        <stop stop-color="var(--sky)"/><stop offset=".64" stop-color="var(--haze)"/>
      </linearGradient>
      <linearGradient id="${id}-sun" x2="0" y2="1">
        <stop stop-color="var(--sun)"/><stop offset="1" stop-color="var(--glow)"/>
      </linearGradient>
      <linearGradient id="${id}-mountain" x2=".15" y2="1">
        <stop stop-color="var(--peak)"/><stop offset="1" stop-color="var(--base)"/>
      </linearGradient>
      <linearGradient id="${id}-lake" gradientUnits="userSpaceOnUse" x2="0" y1="136" y2="210">
        <stop stop-color="var(--water)"/><stop offset="1" stop-color="var(--deep)"/>
      </linearGradient>
      <linearGradient id="${id}-mist" x1=".1" y1=".5" x2=".75" y2=".6">
        <stop stop-color="var(--paper)"/><stop offset=".29" stop-color="var(--paper)"/>
        <stop offset=".53" stop-color="var(--paper)" stop-opacity=".93"/>
        <stop offset=".69" stop-color="var(--paper)" stop-opacity=".64"/>
        <stop offset=".84" stop-color="var(--paper)" stop-opacity=".14"/>
        <stop offset=".95" stop-color="var(--paper)" stop-opacity="0"/>
      </linearGradient>
      <path id="${id}-pine" d="M0-24Q-1-17-5-12L-2-13Q-4-8-7-6L-3-7Q-5-3-9 0H9Q5-3 3-7L7-6Q4-8 2-13L5-12Q1-17 0-24Z"/>
      <g id="${id}-wave" fill="var(--bank)" stroke="var(--snow)" stroke-width=".7">
        <path d="M0 12a12 12 0 0 1 24 0M3 12a9 9 0 0 1 18 0M6 12a6 6 0 0 1 12 0M9 12a3 3 0 0 1 6 0"/>
      </g>
      <pattern id="${id}-waves" patternUnits="userSpaceOnUse" width="24" height="12">
        <use href="#${id}-wave" x="-12" y="-6"/><use href="#${id}-wave" x="12" y="-6"/>
        <use href="#${id}-wave"/>
        <use href="#${id}-wave" x="-12" y="6"/><use href="#${id}-wave" x="12" y="6"/>
      </pattern>
      <filter id="${id}-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".74" numOctaves="2" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
      <pattern id="${id}-paper" patternUnits="userSpaceOnUse" width="72" height="72">
        <rect width="72" height="72" filter="url(#${id}-grain)"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#${id}-sky)"/>
    <svg x="50%" width="50%" height="100%" viewBox="0 0 200 200" overflow="visible">
      <circle cx="134" cy="66" r="54" fill="var(--glow)" opacity=".18"/>
      <circle cx="134" cy="66" r="58" stroke="var(--spark)" opacity=".55" fill="none"/>
      <circle cx="134" cy="66" r="46" fill="url(#${id}-sun)"/>
      <g fill="var(--cloud)" opacity=".8">
        <path d="M141 60h27a3 3 0 0 0 0-6h-9a2 2 0 0 1 0-4h15q6-12 17-7 16-17 34-1h109v22H141a2 2 0 0 1 0-4Z"/>
        <rect x="159" y="68" width="33" height="2.8" rx="1.4"/>
        <path d="M-140 70H8q7-8 16-5 12-15 27 3h11a3 3 0 0 1 0 6H38a2 2 0 0 0 0 4h7a2 2 0 0 1 0 4h-185Z"/>
      </g>
      <path fill="var(--birds)" d="M24 36q6-1 10 3 2-7 11-8-7 4-10 13-4-6-11-8m24-12q4-2 8 0 3-4 8-4-6 3-7 8-4-4-9-4m11 17q5-1 8 2 2-4 7-5-5 3-6 8-4-4-9-5"/>

      <path fill="url(#${id}-mountain)" d="M-56 138Q36 115 82 55l8-2 7 2 7-1q42 56 136 84Z"/>
      <path fill="var(--shade)" opacity=".46" d="M-56 138Q36 115 82 55l8-2-14 25 3-2-20 25 17-13-11 18 15-13-17 31 9-6-8 20Z"/>
      <path fill="var(--shade)" opacity=".26" d="M96 60l9 34-7-8 10 27-19-27 4 2-3-15-7 9 5-21Zm11 10 7 16 22 18-12-14 16 8Z"/>
      <path fill="var(--snow)" d="M46 91Q66 76 82 55l8-2 7 2 7-1q14 19 37 37l-25-13 5 10-17-15 2 8-12-13-3 11-3-9-15 19 5-15-22 18 11-15Z"/>
      <path fill="var(--base)" opacity=".63" d="m46 91 21-14-11 15 22-18-5 15 15-19 3 9 3-11-4-15-12 16 2-7Z"/>
      <path fill="var(--cloud)" opacity=".7" d="M134 97h51a2.5 2.5 0 0 1 0 5h-51a2.5 2.5 0 0 1 0-5"/>
      <path fill="var(--hills)" d="M-300 91H-100Q-30 80 33 116T121 124Q145 116 156 117Q199 80 290 76V149H-300Z"/>
      <path fill="var(--woods)" d="M-300 82H-124Q-37 93 27 126Q62 122 82 135Q106 124 123 130Q187 126 207 104Q250 76 306 82V149H-300Z"/>
      <path fill="url(#${id}-lake)" d="M-260 136H340V320H-260Z"/>
      <g fill="var(--spark)" opacity=".84">
        <path d="M75 136h98l-60 2 10 2-30 1 20 3H80l27-3-9-2Z"/>
        <path d="M66 150h29l-3-2 23 1-12 3H74Zm2 14 12-2 33 2-23 1 8 3-24-1 9-2Zm42 12h21l-6 2h-16Z"/>
      </g>

      <g fill="var(--bank)">
        <use href="#${id}-pine" transform="translate(198 130) scale(1.4 1.9)"/>
        <use href="#${id}-pine" transform="translate(182 133) scale(1.1 1.4)"/>
        <use href="#${id}-pine" transform="translate(169 137) scale(.7 .95)"/>
        <path d="M133 139q18-8 31-8 20-9 36-13 35-19 100-22v43Z"/>
      </g>
      <g transform="translate(143 153)">
        <path fill="var(--shade)" opacity=".34" d="M-18 0h6l-3 5 4 4-4 7 5 9-9-9 4-7-6-4Zm30 0h6l-2 5 5 4-3 5 4 10-7-5-3-9 3-5Z"/>
        <path fill="var(--vermillion)" d="M-25-43Q0-38 25-43L21-37H16L18 0H12L11-37H2V-30H22V-26H-22V-30H-2V-37H-11L-12 0H-18L-16-37H-21Z"/>
        <path fill="#802041" opacity=".68" d="M-16-37h5v2h-3l-1 34h-3Zm27 0h5v2h-3l1 34h-2Z"/>
        <path fill="var(--bank)" d="M-28-47Q0-41 28-47L26-42Q0-37-26-42ZM-19-6h8v6h-8ZM11-6h8v6h-8Z"/>
        <path stroke="var(--spark)" d="M-26 1h21M8 1h15M-23 7h10m27 3h13"/>
      </g>
      <path fill="var(--woods)" d="M-300 154H-120Q-22 138 38 156Q72 160 99 187Q136 188 177 219H-300Z"/>
      <path fill="var(--bank)" d="M-300 153H-120Q-5 137 41 175Q82 183 96 210Q137 185 175 177Q204 160 227 159L300 132V320H-300Z"/>
      <path fill="url(#${id}-waves)" opacity=".25" d="M-40 161Q45 161 88 207H124Q161 177 228 165V320H-40Z"/>
    </svg>
    <rect width="100%" height="100%" fill="url(#${id}-mist)"/>
    <rect width="100%" height="100%" fill="url(#${id}-paper)" opacity=".115"/>
  </svg>`;
  return art.content.firstElementChild;
}

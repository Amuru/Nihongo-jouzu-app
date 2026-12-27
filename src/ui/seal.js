// A carved 済 (complete), independent of the device's Japanese fonts.
export function completionSeal() {
  const seal = document.createElement('template');
  seal.innerHTML = `<svg aria-hidden="true" focusable="false" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
    <path stroke-width="3.4" d="M43 4L12 3Q4 3 4 11L3 41M3 46V53Q3 60 10 60L50 61Q60 61 60 54L61 12Q61 4 53 4H48"/>
    <path stroke-width="1.3" d="M13 7L51 7Q57 7 57 13L56 48M56 51Q56 57 49 57L14 56Q7 56 7 50L8 14Q8 9 10 8"/>
    <path stroke-width="4.2" d="M15 14L21 18M13 27L19 30M14 50Q18 46 21 38M38 12L40 16M27 18L51 17M32 20Q37 29 52 31M47 19Q42 28 26 32M32 33Q33 46 27 51M32 37L46 36M32 44L46 43M47 33V51"/>
  </svg>`;
  return seal.content.firstElementChild;
}

/**
 * The kit gallery (PLAN §12): every component and chart of the design kit on one development-only page,
 * in the theme, language and text size the address asks for, with the contrast of every pair of
 * colours that meet on screen. It is never part of the app (BUILD §2: built only under `.tmp/`), so its
 * own specimen words live here, in every language, rather than in the app's word list; the components
 * themselves use the app's words wherever the app has them.
 */

import { RULES } from '../../core/rules.ts';
import { exerciseOf } from '../../app/library.ts';
import { LANGUAGES, isOneOf, type Language } from '../../domain/choices.ts';
import type { Exercise } from '../../domain/exercise.ts';
import { figurePlayer, figureStills } from '../art/figure/player.ts';
import { band, barChart, heatmap, lineChart, ring, sparkline, weekStrip, type StripDay } from './charts/charts.ts';
import { choiceGroup } from './choice.ts';
import { action, chip, field, stepper, toggle } from './controls.ts';
import { calmCard, dayList, dayMarks, markShape, saidCard, type DayMark } from './day.ts';
import { el, type Child } from './dom.ts';
import { icon, ICON_NAMES } from './icons.ts';
import { listenButton, reading } from './listen.ts';
import { localeOf } from './locale.ts';
import { numberLine } from './number-line.ts';
import { badge, card, line, list, row, sheet } from './surfaces.ts';
import { COLOUR_ROLES, CONTRAST_PAIRS, DARK, LIGHT, TYPE, contrast, type ColourRole } from './tokens.ts';
import { wordsFor } from './words/words.ts';

export type GalleryTheme = 'light' | 'dark';

export interface GalleryLook {
  readonly lang: Language;
  readonly theme: GalleryTheme;
  readonly scale: number;
}

const SPECIMENS_EN = {
  title: 'Kit gallery',
  intro: 'Every part of the design kit, in this theme, language and text size. For development only.',
  look: 'Look',
  light: 'Light',
  dark: 'Dark',
  base: 'Base size',
  simple: 'Simple size',
  colours: 'Colours',
  contrast: 'Contrast',
  contrastLine: 'Each pair of colours that meet on screen, and the contrast it needs.',
  needs: (ratio: string) => `needs ${ratio}`,
  type: 'Type',
  sample: 'Ate a bowl of dal and two rotis.',
  buttons: 'Buttons',
  save: 'Save',
  notNow: 'Not now',
  more: 'Show more',
  big: 'Start the walk',
  disabled: 'Not yet',
  choices: 'Choices',
  meal: 'Which meal?',
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  controls: 'Controls',
  sets: 'Sets',
  showNumbers: 'Show numbers',
  millet: 'Millets',
  pulses: 'Pulses',
  greens: 'Greens',
  food: 'Food',
  foodHint: 'A name in Hindi or English',
  surfaces: 'Surfaces',
  cardTitle: 'Morning walk',
  cardText: 'Twenty minutes, at an easy pace.',
  water: 'Water',
  waterValue: '6 glasses',
  protein: 'Protein',
  steps: 'Steps',
  newBadge: 'New',
  infoLine: 'Saved on this phone only.',
  cautionLine: 'Iron has been low for a week.',
  openSheet: 'Open a sheet',
  sheetTitle: 'Log a set',
  sheetText: 'A sheet rises for one task; Escape closes it.',
  day: 'A day of big cards',
  sitToStand: 'Sit to stand',
  walk: 'Morning walk',
  heel: 'Heel slides',
  breathing: 'Breathing',
  dose: '10 times, 3 rounds',
  wrongDate: 'Choose a date within a year of today.',
  date: 'Date',
  charts: 'Charts',
  weight: 'Weight over twelve weeks, with two weeks missing',
  spark: 'Steps this week',
  barLabel: 'Protein each day this week',
  ringLabel: 'Protein today: 42 of 60 grams',
  ringOver: 'Water today: past the target',
  ringUnknown: 'Sleep last night: not recorded',
  bandLabel: 'Iron this week: in the recommended range',
  bandNoLimit: 'Fibre this week: below the average need',
  heatLabel: 'Days trained over twelve weeks',
  stripLabel: 'This week: kept four days, partly one, today to come',
  icons: 'Icons',
  listen: 'Steps that can be heard',
  reading: 'A page that can be heard',
  listenLines: ['Sit tall.', 'Straighten one knee.', 'Lower it slowly.'],
  figure: 'The figure',
  figurePlays: 'Sit to stand, playing',
  figureStill: 'Sit to stand, as still pictures',
  play: 'Play',
  pause: 'Pause',
  figureDoes: 'A person sitting on a chair leans forward, stands up without using their hands, then slowly sits down again.',
  days: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
} as const;

type Specimens = {
  readonly [K in keyof typeof SPECIMENS_EN]: (typeof SPECIMENS_EN)[K] extends string ? string : (typeof SPECIMENS_EN)[K] extends readonly string[] ? readonly string[] : (typeof SPECIMENS_EN)[K];
};

const SPECIMENS_HI: Specimens = {
  title: 'किट गैलरी',
  intro: 'डिज़ाइन किट का हर हिस्सा, इसी थीम, भाषा और अक्षर के आकार में। सिर्फ़ बनाने वालों के लिए।',
  look: 'रूप',
  light: 'हल्का',
  dark: 'गहरा',
  base: 'सामान्य आकार',
  simple: 'आसान वाला आकार',
  colours: 'रंग',
  contrast: 'अंतर',
  contrastLine: 'स्क्रीन पर साथ आने वाले रंगों का हर जोड़ा, और उसे कितना अंतर चाहिए।',
  needs: (ratio: string) => `${ratio} चाहिए`,
  type: 'अक्षर',
  sample: 'एक कटोरी दाल और दो रोटियाँ खाईं।',
  buttons: 'बटन',
  save: 'सेव करें',
  notNow: 'अभी नहीं',
  more: 'और दिखाएँ',
  big: 'सैर शुरू करें',
  disabled: 'अभी नहीं हो सकता',
  choices: 'चुनाव',
  meal: 'कौन-सा खाना?',
  breakfast: 'नाश्ता',
  lunch: 'दोपहर का खाना',
  dinner: 'रात का खाना',
  controls: 'नियंत्रण',
  sets: 'सेट',
  showNumbers: 'संख्याएँ दिखाएँ',
  millet: 'मोटा अनाज',
  pulses: 'दालें',
  greens: 'हरी सब्ज़ियाँ',
  food: 'खाना',
  foodHint: 'हिंदी या अंग्रेज़ी में नाम',
  surfaces: 'सतहें',
  cardTitle: 'सुबह की सैर',
  cardText: 'बीस मिनट, आराम की चाल से।',
  water: 'पानी',
  waterValue: '6 गिलास',
  protein: 'प्रोटीन',
  steps: 'क़दम',
  newBadge: 'नया',
  infoLine: 'सिर्फ़ इसी फ़ोन पर सेव हुआ।',
  cautionLine: 'एक हफ़्ते से आयरन कम है।',
  openSheet: 'शीट खोलें',
  sheetTitle: 'सेट लिखें',
  sheetText: 'एक काम के लिए शीट ऊपर आती है; Escape से बंद होती है।',
  day: 'बड़े कार्डों का दिन',
  sitToStand: 'कुर्सी से उठना-बैठना',
  walk: 'सुबह की सैर',
  heel: 'एड़ी सरकाना',
  breathing: 'साँस का व्यायाम',
  dose: '10 बार, 3 दौर',
  wrongDate: 'आज से एक साल के अंदर की तारीख़ चुनें।',
  date: 'तारीख़',
  charts: 'चार्ट',
  weight: 'बारह हफ़्तों में वज़न, दो हफ़्ते छूटे हुए',
  spark: 'इस हफ़्ते के क़दम',
  barLabel: 'इस हफ़्ते हर दिन का प्रोटीन',
  ringLabel: 'आज का प्रोटीन: 60 में से 42 ग्राम',
  ringOver: 'आज का पानी: लक्ष्य से ज़्यादा',
  ringUnknown: 'कल रात की नींद: लिखी नहीं गई',
  bandLabel: 'इस हफ़्ते आयरन: सुझाई गई सीमा में',
  bandNoLimit: 'इस हफ़्ते फ़ाइबर: औसत ज़रूरत से कम',
  heatLabel: 'बारह हफ़्तों में कसरत के दिन',
  stripLabel: 'यह हफ़्ता: चार दिन पूरे, एक दिन कुछ, आज बाक़ी',
  icons: 'चिह्न',
  listen: 'सुने जा सकने वाले चरण',
  reading: 'सुना जा सकने वाला पेज',
  listenLines: ['सीधे बैठें।', 'एक घुटना सीधा करें।', 'धीरे से नीचे लाएँ।'],
  figure: 'व्यायाम के चित्र',
  figurePlays: 'कुर्सी से उठना-बैठना, चलते हुए',
  figureStill: 'कुर्सी से उठना-बैठना, रुकी तस्वीरों में',
  play: 'चलाएँ',
  pause: 'रोकें',
  figureDoes: 'कुर्सी पर बैठा व्यक्ति आगे झुकता है, हाथों के बिना खड़ा होता है, फिर धीरे-धीरे बैठता है।',
  days: ['सो', 'मं', 'बु', 'गु', 'शु', 'श', 'र'],
};

const SPECIMENS_KN: Specimens = {
  title: 'ಕಿಟ್ ಗ್ಯಾಲರಿ',
  intro: 'ವಿನ್ಯಾಸದ ಕಿಟ್‌ನ ಪ್ರತಿ ಭಾಗ, ಈ ಬಣ್ಣ, ಭಾಷೆ ಮತ್ತು ಅಕ್ಷರಗಳ ಗಾತ್ರದಲ್ಲಿ. ತಯಾರಿಸುವವರಿಗೆ ಮಾತ್ರ.',
  look: 'ನೋಟ',
  light: 'ತಿಳಿ',
  dark: 'ಗಾಢ',
  base: 'ಸಾಮಾನ್ಯ ಗಾತ್ರ',
  simple: 'ಸರಳದ ಗಾತ್ರ',
  colours: 'ಬಣ್ಣಗಳು',
  contrast: 'ವ್ಯತ್ಯಾಸ',
  contrastLine: 'ಪರದೆಯಲ್ಲಿ ಜೊತೆಯಾಗುವ ಬಣ್ಣಗಳ ಪ್ರತಿ ಜೋಡಿ, ಮತ್ತು ಅದಕ್ಕೆ ಬೇಕಾದ ವ್ಯತ್ಯಾಸ.',
  needs: (ratio: string) => `${ratio} ಬೇಕು`,
  type: 'ಅಕ್ಷರಗಳು',
  sample: 'ಒಂದು ಬಟ್ಟಲು ಬೇಳೆ ಸಾರು ಮತ್ತು ಎರಡು ಚಪಾತಿ ತಿಂದೆ.',
  buttons: 'ಬಟನ್‌ಗಳು',
  save: 'ಸೇವ್ ಮಾಡಿ',
  notNow: 'ಈಗ ಬೇಡ',
  more: 'ಇನ್ನಷ್ಟು ತೋರಿಸಿ',
  big: 'ನಡಿಗೆ ಶುರು ಮಾಡಿ',
  disabled: 'ಈಗ ಆಗುವುದಿಲ್ಲ',
  choices: 'ಆಯ್ಕೆಗಳು',
  meal: 'ಯಾವ ಊಟ?',
  breakfast: 'ತಿಂಡಿ',
  lunch: 'ಮಧ್ಯಾಹ್ನದ ಊಟ',
  dinner: 'ರಾತ್ರಿ ಊಟ',
  controls: 'ನಿಯಂತ್ರಣಗಳು',
  sets: 'ಸೆಟ್‌ಗಳು',
  showNumbers: 'ಸಂಖ್ಯೆಗಳನ್ನು ತೋರಿಸಿ',
  millet: 'ಸಿರಿಧಾನ್ಯಗಳು',
  pulses: 'ಬೇಳೆಕಾಳುಗಳು',
  greens: 'ಸೊಪ್ಪುಗಳು',
  food: 'ಆಹಾರ',
  foodHint: 'ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹೆಸರು',
  surfaces: 'ಮೇಲ್ಮೈಗಳು',
  cardTitle: 'ಬೆಳಗಿನ ನಡಿಗೆ',
  cardText: 'ಇಪ್ಪತ್ತು ನಿಮಿಷ, ಆರಾಮದ ವೇಗದಲ್ಲಿ.',
  water: 'ನೀರು',
  waterValue: '6 ಲೋಟ',
  protein: 'ಪ್ರೋಟೀನ್',
  steps: 'ಹೆಜ್ಜೆಗಳು',
  newBadge: 'ಹೊಸದು',
  infoLine: 'ಈ ಫೋನ್‌ನಲ್ಲಿ ಮಾತ್ರ ಸೇವ್ ಆಗಿದೆ.',
  cautionLine: 'ಒಂದು ವಾರದಿಂದ ಕಬ್ಬಿಣಾಂಶ ಕಡಿಮೆ ಇದೆ.',
  openSheet: 'ಹಾಳೆ ತೆರೆಯಿರಿ',
  sheetTitle: 'ಸೆಟ್ ಬರೆಯಿರಿ',
  sheetText: 'ಒಂದು ಕೆಲಸಕ್ಕಾಗಿ ಹಾಳೆ ಮೇಲೆ ಬರುತ್ತದೆ; Escape ಒತ್ತಿದರೆ ಮುಚ್ಚುತ್ತದೆ.',
  day: 'ದೊಡ್ಡ ಕಾರ್ಡ್‌ಗಳ ದಿನ',
  sitToStand: 'ಕುರ್ಚಿಯಿಂದ ಎದ್ದು ಕೂರುವುದು',
  walk: 'ಬೆಳಗಿನ ನಡಿಗೆ',
  heel: 'ಹಿಮ್ಮಡಿ ಜಾರಿಸುವುದು',
  breathing: 'ಉಸಿರಾಟದ ವ್ಯಾಯಾಮ',
  dose: '10 ಬಾರಿ, 3 ಸುತ್ತು',
  wrongDate: 'ಇಂದಿನಿಂದ ಒಂದು ವರ್ಷದ ಒಳಗಿನ ದಿನಾಂಕ ಆರಿಸಿ.',
  date: 'ದಿನಾಂಕ',
  charts: 'ಚಾರ್ಟ್‌ಗಳು',
  weight: 'ಹನ್ನೆರಡು ವಾರಗಳ ತೂಕ, ಎರಡು ವಾರ ಬರೆದಿಲ್ಲ',
  spark: 'ಈ ವಾರದ ಹೆಜ್ಜೆಗಳು',
  barLabel: 'ಈ ವಾರ ಪ್ರತಿ ದಿನದ ಪ್ರೋಟೀನ್',
  ringLabel: 'ಇಂದಿನ ಪ್ರೋಟೀನ್: 60 ರಲ್ಲಿ 42 ಗ್ರಾಂ',
  ringOver: 'ಇಂದಿನ ನೀರು: ಗುರಿಗಿಂತ ಹೆಚ್ಚು',
  ringUnknown: 'ನಿನ್ನೆ ರಾತ್ರಿಯ ನಿದ್ದೆ: ಬರೆದಿಲ್ಲ',
  bandLabel: 'ಈ ವಾರ ಕಬ್ಬಿಣಾಂಶ: ಸೂಚಿಸಿದ ಮಿತಿಯಲ್ಲಿದೆ',
  bandNoLimit: 'ಈ ವಾರ ನಾರಿನಂಶ: ಸರಾಸರಿ ಅಗತ್ಯಕ್ಕಿಂತ ಕಡಿಮೆ',
  heatLabel: 'ಹನ್ನೆರಡು ವಾರಗಳಲ್ಲಿ ವ್ಯಾಯಾಮ ಮಾಡಿದ ದಿನಗಳು',
  stripLabel: 'ಈ ವಾರ: ನಾಲ್ಕು ದಿನ ಪೂರ್ತಿ, ಒಂದು ದಿನ ಸ್ವಲ್ಪ, ಇಂದು ಬಾಕಿ',
  icons: 'ಚಿಹ್ನೆಗಳು',
  listen: 'ಕೇಳಬಹುದಾದ ಹಂತಗಳು',
  reading: 'ಕೇಳಿಸಿಕೊಳ್ಳಬಹುದಾದ ಪುಟ',
  listenLines: ['ನೇರವಾಗಿ ಕುಳಿತುಕೊಳ್ಳಿ.', 'ಒಂದು ಮೊಣಕಾಲು ನೇರ ಮಾಡಿ.', 'ನಿಧಾನವಾಗಿ ಕೆಳಗಿಳಿಸಿ.'],
  figure: 'ವ್ಯಾಯಾಮದ ಚಿತ್ರಗಳು',
  figurePlays: 'ಕುರ್ಚಿಯಿಂದ ಏಳುವುದು, ಚಲಿಸುವ ಚಿತ್ರ',
  figureStill: 'ಕುರ್ಚಿಯಿಂದ ಏಳುವುದು, ನಿಂತ ಚಿತ್ರಗಳು',
  play: 'ಚಲಿಸಿ',
  pause: 'ನಿಲ್ಲಿಸಿ',
  figureDoes: 'ಕುರ್ಚಿಯಲ್ಲಿ ಕುಳಿತವರು ಮುಂದಕ್ಕೆ ಬಾಗಿ, ಕೈ ಬಳಸದೆ ಎದ್ದು ನಿಂತು, ನಿಧಾನವಾಗಿ ಕುಳಿತುಕೊಳ್ಳುತ್ತಾರೆ.',
  days: ['ಸೋ', 'ಮಂ', 'ಬು', 'ಗು', 'ಶು', 'ಶ', 'ಭಾ'],
};

const SPECIMENS: Readonly<Record<Language, Specimens>> = { en: SPECIMENS_EN, hi: SPECIMENS_HI, kn: SPECIMENS_KN };

/** The gallery's own layout, which the app never needs: kept out of the app's stylesheet. */
const GALLERY_CSS = `
.gallery { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-6); }
.gallery section { display: grid; gap: var(--space-4); }
.gallery h2 { margin: 0; font-size: var(--text-xl); }
.gallery .row-of { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; }
.gallery .swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(10rem, 100%), 1fr)); gap: var(--space-3); margin: 0; padding: 0; list-style: none; }
.gallery .swatch { display: grid; gap: var(--space-1); font-size: var(--text-sm); overflow-wrap: anywhere; }
.gallery .swatch span:first-child { block-size: 2.5rem; border-radius: var(--radius-sm); border: 1px solid var(--line); }
.gallery .pairs { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }
.gallery .pair { display: flex; gap: var(--space-3); align-items: center; font-size: var(--text-sm); }
.gallery .pair .sample { inline-size: 3rem; block-size: 2.5rem; display: grid; place-items: center; border-radius: var(--radius-sm); border: 1px solid var(--line); font-weight: var(--weight-strong); flex: none; }
.gallery .chart-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: var(--space-4); }
.gallery .chart-grid > * { display: grid; gap: var(--space-2); align-content: start; }
.gallery .rings { display: flex; gap: var(--space-4); flex-wrap: wrap; }
.gallery .rings svg { inline-size: 7rem; }
.gallery .icons { display: flex; flex-wrap: wrap; gap: var(--space-4); margin: 0; padding: 0; list-style: none; }
.gallery .icons li { display: grid; justify-items: center; gap: var(--space-1); font-size: var(--text-xs); color: var(--ink-muted); }
.gallery .figures { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr)); gap: var(--space-5); align-items: end; }
.gallery .figures > * { min-inline-size: 0; }
`;

/** The look the address asks for: `?theme=dark&lang=hi&scale=1.375`; anything else is the base look. */
export function readLook(search: string): GalleryLook {
  const query = new URLSearchParams(search);
  const lang = query.get('lang');
  const scale = Number.parseFloat(query.get('scale') ?? '');
  return {
    lang: isOneOf(LANGUAGES, lang) ? lang : 'en',
    theme: query.get('theme') === 'dark' ? 'dark' : 'light',
    scale: Number.isFinite(scale) ? Math.min(RULES.textScaleMax, Math.max(RULES.textScaleMin, scale)) : RULES.textScaleMin,
  };
}

/** The address of a look. */
export function lookAddress(look: GalleryLook): string {
  return `?${new URLSearchParams({ theme: look.theme, lang: look.lang, scale: String(look.scale) }).toString()}`;
}

export function applyLook(root: HTMLElement, look: GalleryLook): void {
  root.lang = look.lang;
  root.dataset['theme'] = look.theme;
  root.style.setProperty('--scale', String(look.scale));
}

function section(id: string, title: string, children: readonly Child[]): HTMLElement {
  return el('section', { id: `gallery-${id}`, 'aria-labelledby': `gallery-${id}-title` }, [el('h2', { id: `gallery-${id}-title` }, [title]), ...children]);
}

/** A piece that redraws itself in place when its state changes, as a screen would. */
function live<T>(initial: T, draw: (value: T, set: (next: T) => void) => HTMLElement): HTMLElement {
  let node: HTMLElement = el('div');
  const set = (next: T): void => {
    const focusedId = document.activeElement?.id;
    const fresh = draw(next, set);
    node.replaceWith(fresh);
    node = fresh;
    if (focusedId !== undefined && focusedId !== '') {
      const again = document.getElementById(focusedId);
      if (again !== null && !(again instanceof HTMLButtonElement && again.disabled)) again.focus();
    }
  };
  node = draw(initial, set);
  return node;
}

const nothing = (): void => undefined;

/** A short tone, as a file of its own: the gallery has no voice. */
function tone(pitch: number): string {
  const rate = 8000;
  const samples = Uint8Array.from({ length: rate * 0.6 }, (_, at) => 128 + 40 * Math.sin((2 * Math.PI * pitch * at) / rate));
  const head = new DataView(new ArrayBuffer(44));
  const write = (at: number, text: string): void => { for (let index = 0; index < text.length; index += 1) head.setUint8(at + index, text.charCodeAt(index)); };
  write(0, 'RIFF');
  head.setUint32(4, 36 + samples.length, true);
  write(8, 'WAVEfmt ');
  head.setUint32(16, 16, true);
  head.setUint16(20, 1, true);
  head.setUint16(22, 1, true);
  head.setUint32(24, rate, true);
  head.setUint32(28, rate, true);
  head.setUint16(32, 1, true);
  head.setUint16(34, 8, true);
  write(36, 'data');
  head.setUint32(40, samples.length, true);
  return URL.createObjectURL(new Blob([head, samples], { type: 'audio/wav' }));
}

/** The exercise the gallery shows the figure doing. */
function shownExercise(): Exercise {
  const exercise = exerciseOf('sit-to-stand');
  if (exercise === undefined) throw new Error('The library has no sit to stand.');
  return exercise;
}

export function drawGallery(root: HTMLElement, look: GalleryLook): void {
  const shown = shownExercise();
  const s = SPECIMENS[look.lang];
  const words = wordsFor(look.lang);
  const locale = localeOf(look.lang);
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const ratio = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const palette = look.theme === 'dark' ? DARK : LIGHT;
  const roles = Object.keys(COLOUR_ROLES).filter((role): role is ColourRole => Object.hasOwn(COLOUR_ROLES, role));

  const lookLinks = el('nav', { class: 'row-of', 'aria-label': s.look }, [
    ...(['light', 'dark'] as const).map((theme) => el('a', { class: 'button', href: lookAddress({ ...look, theme }), 'aria-current': theme === look.theme ? 'page' : null }, [s[theme]])),
    ...LANGUAGES.map((lang) => el('a', { class: 'button', href: lookAddress({ ...look, lang }), lang, 'aria-current': lang === look.lang ? 'page' : null }, [words[`language.${lang}`]])),
    ...([[RULES.textScaleMin, s.base], [RULES.simpleScale, s.simple]] as const).map(([scale, name]) => el('a', { class: 'button', href: lookAddress({ ...look, scale }), 'aria-current': scale === look.scale ? 'page' : null }, [name])),
  ]);

  const colours = section('colours', s.colours, [
    el(
      'ul',
      { class: 'swatches' },
      roles.map((role) => el('li', { class: 'swatch' }, [el('span', { style: `background: var(--${role})` }), el('code', {}, [role]), el('span', { class: 'muted' }, [palette[role]])])),
    ),
  ]);

  const pairs = section('contrast', s.contrast, [
    el('p', { class: 'muted' }, [s.contrastLine]),
    el(
      'ul',
      { class: 'pairs' },
      CONTRAST_PAIRS.map(([front, back, needs]) => {
        const measured = contrast(palette[front], palette[back]);
        return el('li', { class: 'pair', 'data-pass': String(measured >= needs) }, [
          el('span', { class: 'sample', style: `color: var(--${front}); background: var(--${back})`, 'aria-hidden': 'true', 'data-specimen': true }, ['Aa']),
          el('span', {}, [el('code', {}, [`${front} / ${back}`]), ` ${ratio.format(measured)} : 1, ${s.needs(ratio.format(needs))}`]),
          ...(measured >= needs ? [icon('check')] : []),
        ]);
      }),
    ),
  ]);

  const type = section(
    'type',
    s.type,
    Object.keys(TYPE.sizes).map((size) => el('p', { style: `font-size: var(--text-${size}); margin: 0` }, [el('span', { class: 'muted' }, [`${size} · `]), s.sample])),
  );

  const buttons = section('buttons', s.buttons, [
    el('div', { class: 'row-of' }, [
      action('primary', [s.save], () => undefined),
      action('secondary', [s.more], () => undefined),
      action('quiet', [s.notNow], () => undefined),
      action('secondary', [icon('plus')], () => undefined, { class: 'button secondary icon-only', 'aria-label': words['kit.more'] }),
      action('primary', [s.disabled], () => undefined, { disabled: true }),
    ]),
    action('big', [s.big], () => undefined),
  ]);

  const choices = section('choices', s.choices, [
    live<'breakfast' | 'lunch' | 'dinner'>('lunch', (chosen, set) =>
      choiceGroup({
        name: 'meal',
        legend: s.meal,
        options: (['breakfast', 'lunch', 'dinner'] as const).map((value) => ({ value, label: [s[value]] })),
        chosen,
        disabled: false,
        onChoose: set,
      }),
    ),
    live<'everything' | 'simple'>('simple', (chosen, set) =>
      choiceGroup({
        name: 'presentation',
        legend: words['settings.who'],
        options: (['everything', 'simple'] as const).map((value) => ({ value, label: [icon(value), el('strong', {}, [words[`presentation.${value}`]]), el('span', {}, [words[`presentation.${value}.line`]])] })),
        chosen,
        disabled: false,
        onChoose: set,
        variant: 'cards',
      }),
    ),
  ]);

  const controls = section('controls', s.controls, [
    live(3, (value, set) =>
      stepper({ id: 'sets', label: s.sets, value, show: (n) => number.format(n), less: Math.max(1, value - 1), more: Math.min(9, value + 1), lessLabel: words['kit.less'], moreLabel: words['kit.more'], onStep: (direction) => { set(value + direction); } }),
    ),
    live(true, (on, set) => toggle({ id: 'numbers', label: s.showNumbers, on, onChange: set })),
    live<readonly string[]>(['pulses'], (pressed, set) =>
      el(
        'div',
        { class: 'chips', role: 'group', 'aria-label': s.food },
        (['millet', 'pulses', 'greens'] as const).map((name) =>
          chip(s[name], pressed.includes(name), (on) => {
            set(on ? [...pressed, name] : pressed.filter((one) => one !== name));
          }, `chip-${name}`),
        ),
      ),
    ),
    field({ id: 'food', label: s.food, value: '', hint: s.foodHint, onInput: () => undefined }),
    field({ id: 'date', label: s.date, value: '', type: 'date', problem: s.wrongDate, onInput: () => undefined }),
    field({ id: 'search', label: words['kit.search'], value: '', type: 'search', onInput: () => undefined }),
  ]);

  const openSheet = sheet(s.sheetTitle, words['kit.close'], [el('p', {}, [s.sheetText]), action('primary', [s.save], () => undefined)], 'gallery-sheet');
  const surfaces = section('surfaces', s.surfaces, [
    card('gallery-card', s.cardTitle, [el('p', { class: 'muted' }, [s.cardText]), badge(s.newBadge)]),
    list([
      row({ id: 'row-water', icon: 'food', label: s.water, value: s.waterValue }),
      row({ id: 'row-protein', icon: 'today', label: s.protein, detail: s.ringLabel }),
      row({ id: 'row-steps', icon: 'body', label: s.steps, href: '#gallery-charts' }),
    ]),
    line(s.infoLine, 'info'),
    line(s.cautionLine, 'caution', { label: words['notice.close'], onClose: () => undefined }),
    action('secondary', [s.openSheet], () => {
      openSheet.open();
    }, { id: 'open-sheet' }),
    openSheet.element,
  ]);

  const weeks = Array.from({ length: 12 }, (_week, week) => Array.from({ length: 7 }, (_day, day) => (week === 11 && day > 3 ? null : (week * 7 + day * 3) % 5)));
  const strip: StripDay[] = s.days.map((name, index) => ({ name, state: (['kept', 'kept', 'partly', 'kept', 'not-today', 'kept', 'to-come'] as const)[index] ?? 'none' }));
  const charts = section('charts', s.charts, [
    el('div', { class: 'chart-grid' }, [
      el('div', {}, [el('p', { class: 'muted' }, [s.weight]), lineChart({ values: [61.2, 61, 60.6, null, null, 60.1, 59.8, 59.9, 59.4, 59.2, 59, 58.7], label: s.weight, format: (n) => number.format(n), target: 58, fromZero: false })]),
      el('div', {}, [el('p', { class: 'muted' }, [s.barLabel]), barChart({ values: [48, 55, 61, null, 52, 66, 42], names: s.days, label: s.barLabel, current: 6 })]),
      el('div', {}, [el('p', { class: 'muted' }, [s.spark]), sparkline([4200, 6100, 5800, 7300, 6900, null, 8100], s.spark)]),
      el('div', {}, [el('p', { class: 'muted' }, [s.stripLabel]), weekStrip(strip, s.stripLabel, 6)]),
      el('div', { class: 'rings' }, [
        ring({ value: 42, target: 60, label: s.ringLabel, centre: number.format(42) }),
        ring({ value: 11, target: 8, label: s.ringOver, centre: number.format(11) }),
        ring({ value: null, target: 8, label: s.ringUnknown, centre: '–' }),
      ]),
      el('div', {}, [
        el('p', { class: 'muted' }, [s.bandLabel]),
        band({ ear: 15, rda: 19, ul: 45, value: 23, label: s.bandLabel }),
        el('p', { class: 'muted' }, [s.bandNoLimit]),
        band({ ear: 20, rda: 30, value: 17, label: s.bandNoLimit }),
      ]),
      el('div', {}, [el('p', { class: 'muted' }, [s.heatLabel]), heatmap(weeks, s.heatLabel)]),
    ]),
  ]);

  const marks = { done: words['simple.done'], partly: words['simple.partly'], 'not-today': words['simple.not-today'], next: words['simple.day-cards'], 'to-come': words['simple.day.open'] };
  const things: readonly (readonly [string, DayMark])[] = [[s.walk, 'done'], [s.heel, 'partly'], [s.breathing, 'not-today'], [s.sitToStand, 'next'], [s.steps, 'to-come']];
  const day = section('day', s.day, [
    dayMarks(things.map(([name, mark]) => ({ name, mark })), words['simple.day-strip'], marks),
    dayList(things.map(([name, mark], index) => ({ id: `thing-${String(index)}`, name, mark, picture: figureStills({ exercise: shown, person: 'female-older', description: '' }, 'main').element, ...(index < 3 ? { change: words['simple.day.change'] } : {}), onSelect: nothing })), marks),
    saidCard({ name: s.heel, what: marks.partly, shape: markShape('partly') }, { label: words['undo.button'], run: nothing }),
    live<number | null>(null, (chosen, set) => numberLine({ id: 'pain', label: words['day.pain.ask'], last: 10, means: [words['simple.pain.none'], words['simple.pain.moderate'], words['simple.pain.worst']], chosen, save: words['setup.save'], onSave: set })),
    calmCard(words['simple.day.finished'], [words['simple.day.rest.line']], 'simple'),
  ]);

  const said = s.listenLines.map((text) => el('li', {}, [text]));
  const listen = section('listen', s.listen, [listenButton(said, said.map((_, index) => tone(330 + 110 * index)), { hear: words['simple.day.listen'], stop: words['simple.day.listen.stop'] }), el('ol', { class: 'steps' }, said)]);
  const text = [s.intro, s.contrastLine];
  const read = section('reading', s.reading, [reading(el('h3', {}, [s.sample]), text, text.map((_, index) => tone(330 + 110 * index)), { hear: words['simple.teaching.listen'], stop: words['simple.day.listen.stop'] })]);

  const icons = section('icons', s.icons, [el('ul', { class: 'icons' }, ICON_NAMES.map((name) => el('li', {}, [icon(name), name])))]);

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const muscles = section('figure', s.figure, [
    el('h3', {}, [s.figurePlays]),
    el('div', { class: 'figures' }, (['female-older', 'male'] as const).map((person) => (calm ? figureStills({ exercise: shown, person, description: s.figureDoes }) : figurePlayer({ exercise: shown, person, description: s.figureDoes }, { play: s.play, pause: s.pause })).element)),
    el('h3', {}, [s.figureStill]),
    el('div', { class: 'figures' }, (['female', 'male-older'] as const).map((person) => figureStills({ exercise: shown, person, description: s.figureDoes }).element)),
  ]);

  document.title = s.title;
  document.head.append(el('style', {}, [GALLERY_CSS]));
  root.replaceChildren(
    el('main', { class: 'gallery' }, [el('h1', {}, [s.title]), el('p', { class: 'muted' }, [s.intro]), lookLinks, buttons, choices, controls, surfaces, day, listen, read, charts, type, colours, pairs, muscles, icons]),
  );
}

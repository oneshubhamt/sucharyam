/**
 * The review every Hindi and Kannada line goes through (docs/LANGUAGE.md): what a reviewer is told about
 * each line, and the ledger of which wording was reviewed.
 *
 * The ledger (`contracts/word-reviews.json`) holds the English and the translation as they were when
 * reviewed. A line whose English or translation has changed since is unreviewed again, for every round,
 * and `tests/word-review.test.ts` fails until the blind review has seen it.
 */

import fs from 'node:fs';
import path from 'node:path';
import { en } from '../source/ui/kit/words/en.ts';
import { hi } from '../source/ui/kit/words/hi.ts';
import { kn } from '../source/ui/kit/words/kn.ts';
import { ROOT } from './repo.ts';

export const REVIEWED_LANGUAGES = ['hi', 'kn'] as const;
export type ReviewedLanguage = (typeof REVIEWED_LANGUAGES)[number];

/** `blind`: independent AI reviewers. `reader`: a native reader. `listeners`: older speakers, on the screens. */
export const ROUNDS = ['blind', 'reader', 'listeners'] as const;
export type Round = (typeof ROUNDS)[number];

export const LEDGER_FILE = 'contracts/word-reviews.json';

/** One line as it is now, with a value shown as `{…}`. */
export interface Line {
  readonly key: string;
  readonly en: string;
  readonly text: string;
}

export type Entry = { readonly en: string; readonly text: string } & { readonly [K in Round]?: string };
export type LanguageLedger = Readonly<Record<string, Entry>>;
export type Ledger = { readonly [K in ReviewedLanguage]: LanguageLedger };

/**
 * Where a line shows and who reads it, by the longest prefix of its key. A new family of lines needs an
 * entry here: a reviewer cannot judge a line without knowing this.
 */
const CONTEXTS: Readonly<Record<string, string>> = {
  'app.description': 'Shown by the browser when it offers to install the app. Anyone in the family.',
  'firstRun.': 'The first screens anyone sees, before anything is set up. Any age; perhaps the first app they have set up.',
  'firstRun.who': 'Heading of the first-run screen, over three choices (Gym, Everything, Simple). It asks which kind of person will use this app on this device.',
  'firstRun.back': 'Button back to the step before.',
  'firstRun.saving': 'Status line for a moment after a choice, while the app sets itself up.',
  'profile.defaultName': "The person's name in the app until they give one: the user, speaking of themselves. It stands alone, as a name in a list of people.",
  'presentation.': 'A choice of how the app looks, in first run and settings: a short name, and a line under it (.line).',
  'presentation.gym': 'Name of the choice for someone who lifts weights at a gym.',
  'presentation.gym.line': 'Line under "Gym". A "set" is a set of repetitions; gym-goers say the English word.',
  'presentation.everything': 'Name of the choice that shows every part of the app.',
  'presentation.simple': 'Name of the choice for an older person who struggles with technology. Each language shows only its own word.',
  'presentation.simple.line': 'Line under "Simple": what makes it easy.',
  'place.': 'Name of a screen, on a narrow tab at the foot of the phone and as its heading: one or two short words.',
  'place.tabs': 'Read aloud by a screen reader only: the name of the row of tabs.',
  'place.lifts': 'Tab for the exercises done at the gym with weights, for a gym-goer.',
  'place.body': 'Tab for body weight and body measurements.',
  'place.more': 'The last tab: everything else, such as settings. "More" as in further things, not a larger amount.',
  'place.food.line': 'A line on a screen not built yet, saying what will be there. A "slot" is a time of day for eating (breakfast, lunch).',
  'place.training.line': 'A line on a screen not built yet, saying what will be there.',
  'place.body.line': 'A line on a screen not built yet: body weight and measurements such as the waist.',
  'section.': 'Heading of a part of the Today screen, for a gym-goer or someone who uses every part of the app.',
  'section.slots.line': 'A line under "Your day", not built yet. A "slot" is a time of day with things to do or eat; the one due now is shown first.',
  'section.workout.line': 'A line under "Workout", not built yet: ways to record a set of an exercise.',
  'section.muscle-map.line': 'A line under "Muscles", not built yet: a drawing of the body with the worked muscles coloured.',
  'section.week-plan.line': "A line under \"This week\", not built yet: the week's exercise plan, arranged by muscle.",
  'section.nutrients.line': 'A line under "Nutrients", not built yet: protein, vitamins and so on.',
  'simple.': 'In very large letters, for an older person who struggles with technology or a patient over 60 before a knee operation. AT MOST FOUR WORDS, no digits. The words they would say aloud.',
  'simple.today': 'Heading of the one screen they see, with the date under it.',
  'simple.day-strip': "Name of the strip of the day's things: my day.",
  'simple.day-cards': 'Heading over the one thing to do now.',
  'simple.day-cards.line': 'In place of the exercises until they are built: they will be here before long. AT MOST FOUR WORDS.',
  'simple.done': 'Big button they press after doing an exercise, or after eating; then the mark beside that thing. AT MOST FOUR WORDS.',
  'simple.partly': 'A mark beside a thing they did only in part. Never a reproach. AT MOST FOUR WORDS.',
  'simple.not-today': 'Button they press to say they will not do this one today, and the mark beside it. No blame, and it must not sound as if today itself were unwanted. AT MOST FOUR WORDS.',
  'simple.to-come': 'A mark beside a thing whose time has not come yet. It must not sound overdue. AT MOST FOUR WORDS.',
  'simple.family': 'Small link at the foot of the screen, to the settings: for the family member who looks after the phone, not for the person reading. AT MOST FOUR WORDS.',
  'simple.study-door': 'The same small link on a patient’s phone: for their physiotherapist, not for the patient. Respectful. AT MOST FOUR WORDS.',
  'simple.door.line': 'On the page behind that link, a gentle warning to whoever pressed it by mistake. AT MOST FOUR WORDS.',
  'simple.door.back': 'The big button on that page, to go back. The person speaks: my day. AT MOST FOUR WORDS.',
  'simple.door.open': 'The quiet button on that page, for the family member or physiotherapist. AT MOST FOUR WORDS.',
  'settings.': 'The settings screen: a label or a button. Read by a grown-up of any age, often a son or daughter setting up a parent’s phone.',
  'settings.theme': 'Label over three choices: as the device, light, dark. It is about the screen’s colours.',
  'theme.auto': 'One of three choices for the screen’s colours: follow whatever the phone or computer is set to.',
  'theme.light': 'One of three choices for the screen’s colours: a light background.',
  'theme.dark': 'One of three choices for the screen’s colours: a dark background.',
  'settings.smaller': 'Button that makes the text smaller; shown as a minus sign, its words read aloud by a screen reader.',
  'settings.larger': 'Button that makes the text larger; shown as a plus sign, its words read aloud by a screen reader.',
  'settings.who': 'Label over the three choices Gym, Everything, Simple: which kind of person the app is for.',
  'settings.who.line': 'A line under those choices: what changing them does. "Today" is the name of the app’s first screen.',
  'settings.readOnly': 'A line shown when an older copy of the app meets data saved by a newer one. "Sucharyam" is the app.',
  'setup.': 'The screen where a physiotherapist, or family, sets up the app on someone else’s phone. The study is a research study of patients before a knee operation. The reader is a busy professional, or a grown-up child.',
  'setup.title': 'Heading of that screen, and the link to it.',
  'setup.row.line': 'A line under the link to that screen: what is filled in there.',
  'setup.study': 'Heading of the study’s part of that screen.',
  'setup.code': 'Label of a text field: the code the study gives this patient in place of their name.',
  'setup.code.wrong': 'Shown when the code is not in the right form. The letters are English capitals.',
  'setup.operation': 'Label of a date field: the day of the knee operation.',
  'setup.operation.hint': 'Under the date field: fill it in only if the exercises are planned around that day.',
  'setup.logs': 'Label over switches for optional things the patient will write down, such as steps each week.',
  'setup.change': 'Button: change what was filled in.',
  'setup.remove': 'Quiet button that takes the study’s details off this phone: this phone is not for a study.',
  'setup.before': 'Heading over two switches the physiotherapist turns on, one for each thing they have checked, just before giving the phone back to the patient.',
  'setup.lock': 'Label of the first switch, a statement that is true once checked: the phone asks for a code, a fingerprint or a face before it opens.',
  'setup.lock.why': 'A line under that switch: why it matters. "Saved here" is what the patient records in the app.',
  'setup.icon': 'Label of the second switch, a statement that is true once checked: the app was opened by its icon on the phone’s home screen, not from inside the browser.',
  'setup.icon.why': 'A line under that switch: why it matters. A browser can delete what a web page has saved.',
  'setup.handover': 'The big last button, pressed by the physiotherapist when done; the phone then shows the patient’s day and is given back to the patient. An instruction to the physiotherapist.',
  'setup.none': 'In place of a value that was left empty (no date, nothing to record).',
  'setup.held': 'A line shown when an older copy of the app meets a setup saved by a newer one.',
  'log.weekly-steps': 'Label of a switch, and later of a number: how many steps the patient walked that week.',
  'undo.': 'A line at the foot of the screen just after a change, beside the Undo button.',
  'undo.button': 'The button that takes back the last change.',
  'undo.failed': 'Shown when a change could not be taken back, because the same thing was changed again meanwhile.',
  'undo.presentation': 'After changing whom the app is for: other screens are now shown.',
  'save.failed': 'A line at the foot of the screen when something could not be saved.',
  'start.': 'A whole screen shown when the app cannot open as usual. The reader may be worried about losing what they wrote. Calm, exact, no blame. "Sucharyam" is the app.',
  'start.choose': 'Heading over a list of the family members who use the app on this device: press your name.',
  'start.cleared': 'Heading: the browser itself deleted what was saved on this device.',
  'start.again': 'Button: begin afresh.',
  'start.stopped.blocked': 'The app is open in another browser tab, which has to be closed first.',
  'start.stopped.missing': 'What was saved cannot be found.',
  'start.retry': 'Button.',
  'notice.': 'A line at the top of the screen while what it says holds. "Sucharyam" is the app.',
  'notice.persistence': 'A line telling whoever looks after the phone that the browser may delete the app’s data when space runs low.',
  'notice.close': 'Small button that closes that line.',
  'notice.update': 'A line with a button: a new version of the app has arrived.',
  'notice.update.apply': 'Button that changes to the new version now.',
  'notice.updating': 'In place of that button for a moment.',
  'kit.less': 'Button that lowers a number, such as how many sets; read aloud by a screen reader.',
  'kit.more': 'Button that raises a number, such as how many sets; read aloud by a screen reader.',
  'kit.close': 'Button that closes a panel.',
  'kit.search': 'Label of a search field.',
  'unsupported.': 'A whole screen shown when the browser is too old for the app.',
  'unsupported.missing': 'Under that heading. {…} is one or more technical names in English.',
};

/** The same in every language: the app's name, and each language's name in its own script. */
function isName(key: string): boolean {
  return key === 'app.name' || key.startsWith('language.');
}

/** What a reviewer is told about a line, or undefined where nobody has written it yet. */
export function contextOf(key: string): string | undefined {
  let best: string | undefined;
  for (const prefix of Object.keys(CONTEXTS)) {
    const fits = prefix.endsWith('.') ? key.startsWith(prefix) : key === prefix;
    if (fits && prefix.length > (best?.length ?? 0)) best = prefix;
  }
  return best === undefined ? undefined : CONTEXTS[best];
}

function shown(word: string | ((value: string) => string)): string {
  return typeof word === 'string' ? word : word('{…}');
}

/** Every line of a language that is reviewed, as the app has it now. */
export function currentLines(lang: ReviewedLanguage): Line[] {
  const translated = new Map(Object.entries({ hi, kn }[lang]));
  return Object.entries(en).flatMap(([key, english]) => {
    const word = translated.get(key);
    return isName(key) || word === undefined ? [] : [{ key, en: shown(english), text: shown(word) }];
  });
}

/** The lines whose present wording a round has not seen. */
export function unreviewed(lines: readonly Line[], ledger: LanguageLedger, round: Round): Line[] {
  return lines.filter((line) => {
    const entry = ledger[line.key];
    return entry?.[round] === undefined || entry.en !== line.en || entry.text !== line.text;
  });
}

/** The ledger once a round has seen `lines`: an unchanged line keeps its other rounds, a changed one starts again. */
export function withReview(ledger: LanguageLedger, all: readonly Line[], seen: readonly Line[], round: Round, date: string): LanguageLedger {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(date)) throw new Error(`Give the date as 2026-12-22, not ${date}.`);
  const now = new Set(seen.map((line) => line.key));
  const entries: [string, Entry][] = [];
  for (const { key, en: english, text } of all) {
    const old = ledger[key];
    const kept = old?.en === english && old.text === text ? old : { en: english, text };
    if (now.has(key)) entries.push([key, { ...kept, [round]: date }]);
    else if (old !== undefined) entries.push([key, old]);
  }
  return Object.fromEntries(entries);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readEntry(raw: unknown, where: string): Entry {
  if (!isRecord(raw) || typeof raw['en'] !== 'string' || typeof raw['text'] !== 'string') throw new Error(`${where} is not a review.`);
  const rounds = ROUNDS.flatMap((round) => {
    const date = raw[round];
    if (date === undefined) return [];
    if (typeof date !== 'string') throw new Error(`${where} has a ${round} review without a date.`);
    return [[round, date] as const];
  });
  return { en: raw['en'], text: raw['text'], ...Object.fromEntries(rounds) };
}

export function parseLedger(text: string): Ledger {
  const raw: unknown = JSON.parse(text);
  const read = (lang: ReviewedLanguage): LanguageLedger => {
    const entries = isRecord(raw) ? raw[lang] : undefined;
    if (!isRecord(entries)) throw new Error(`${LEDGER_FILE} has no ${lang}.`);
    return Object.fromEntries(Object.entries(entries).map(([key, entry]) => [key, readEntry(entry, `${lang} ${key}`)]));
  };
  return { hi: read('hi'), kn: read('kn') };
}

export function readLedger(): Ledger {
  return parseLedger(fs.readFileSync(path.join(ROOT, LEDGER_FILE), 'utf8'));
}

export function writeLedger(ledger: Ledger): void {
  fs.writeFileSync(path.join(ROOT, LEDGER_FILE), `${JSON.stringify(ledger, null, 2)}\n`, 'utf8');
}

/** The English without the Hindi name that "Simple · सरल" carries beside it, which would give the answer away. */
function englishOnly(text: string): string {
  return text.replace(/ · \p{Script=Devanagari}+/u, '');
}

function described(line: Line): string {
  return `## ${line.key}\nEnglish: ${englishOnly(line.en)}\nWhere and who: ${contextOf(line.key) ?? ''}\n`;
}

/** What a blind writer is given: the English, where it shows and who reads it. Never our translation. */
export function briefFor(lines: readonly Line[]): string {
  return lines.map(described).join('\n');
}

/** What a critic is given: all of it, our translation included. */
export function fullFor(lines: readonly Line[]): string {
  return lines.map((line) => `${described(line)}Ours: ${line.text}\n`).join('\n');
}

/** What a blind back-translator is given: our translation and a number, with neither the English nor the key. */
export function bareFor(lines: readonly Line[]): string {
  return lines.map((line, at) => `${String(at + 1)}. ${line.text}`).join('\n');
}

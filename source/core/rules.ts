/**
 * Every threshold and number the app's behaviour depends on, named, with its reason and source
 * (BUILD §1, rule 6).
 *
 * A number used in a rule of the product belongs here, not inline in the code that uses it. Each
 * package adds the numbers its code relies on. Engineering caps and budgets (sizes, counts, timings)
 * are contracts and live in `contracts/`; reference tables live in `content/` with their sources.
 *
 * The values and their notes are two objects so that only the values reach the browser: code
 * imports `RULES`, and the bundler leaves `RULE_NOTES` behind. The notes' type has every key of
 * `RULES`, so a number without its reason and source is a compile error.
 */

export const RULES = {
  simpleLabelMaxWords: 4,
  textScaleMin: 1,
  textScaleMax: 2,
  textScaleStep: 0.125,
  simpleScale: 1.375,
  undoSeconds: 8,
  settleSeconds: 0.7,
  betweenStepsSeconds: 0.8,
  paceSkipSeconds: 0.5,
  paceWatchSeconds: 1.5,
  softerBelowPictures: 24,
  stillBelowPictures: 5,
  dayStartHour: 4,
  operationMaxDaysAway: 365,
  reminderAnyTimeHour: 10,
  reminderMorningHour: 8,
  reminderAfternoonHour: 16,
  reminderEveningHour: 18,
  reminderMinutes: 10,
} as const;

export type RuleId = keyof typeof RULES;

export interface RuleNote {
  readonly unit: string;
  /** Why the number is what it is. */
  readonly reason: string;
  /** Where it comes from: a document section, a published source, or the owner. */
  readonly source: string;
}

export const RULE_NOTES: { readonly [K in RuleId]: RuleNote } = {
  simpleLabelMaxWords: {
    unit: 'words',
    reason:
      'The Simple presentation is for someone who reads Hindi, plus very simple English of 3–4 words at ' +
      'most. A label longer than four words is not read at a glance.',
    source: 'PLAN §2 and §6 (owner, 1 Dec 2026)',
  },
  textScaleMin: {
    unit: 'times the base text size',
    reason:
      'The design is drawn at its base size, the smallest text the app shows (nothing below 12 px, PLAN §12). ' +
      'It is also the size used before anyone has chosen one.',
    source: 'PLAN §12; set in package 1.1, reviewed with the design kit in 1.4',
  },
  textScaleMax: {
    unit: 'times the base text size',
    reason:
      'Simple is the largest presentation (about 20–22 px text, PLAN §6). A stored scale beyond twice the base ' +
      'size is not one the app wrote, so it is capped rather than drawn.',
    source: 'PLAN §6; set in package 1.1, kept in 1.3 (the largest step in settings)',
  },
  textScaleStep: {
    unit: 'times the base text size',
    reason:
      'Settings make text larger or smaller one step at a time. An eighth of the base size (2 px of 16) is a change ' +
      'the eye notices, and the steps land on Simple’s size; eight steps span the base size to twice it.',
    source: 'Package 1.3, from PLAN §6 and §12',
  },
  simpleScale: {
    unit: 'times the base text size',
    reason:
      'Simple’s text is about 20–22 px (PLAN §6). Over a 16 px base, 1.375 gives 22 px, the top of that range, for a ' +
      'reader who struggles; main buttons 44 px tall at the base size become about 60 px (PLAN §6: 56–64 px).',
    source: 'PLAN §6; set in package 1.3, to be tried with the owner’s mother in phase 2',
  },
  undoSeconds: {
    unit: 'seconds',
    reason:
      'Undo reverses the last thing done, from a line at the foot of the screen, for a few seconds (DATA §1). Long ' +
      'enough to notice a wrong tap and reach the line; after that the record itself can be corrected.',
    source: "DATA §1; eight seconds as in Practice Director's rules (§12)",
  },
  settleSeconds: {
    unit: 'seconds',
    reason:
      'When an answer brings another question into the same place, taps are passed over for this long, so that a second tap of ' +
      'a slow or shaky hand does not answer what nobody has read. Two taps of a double tap come within half a second.',
    source: 'The design of the exercise day (23 Dec 2026), from its blind judging; to try with people over 60',
  },
  betweenStepsSeconds: {
    unit: 'seconds',
    reason: 'When the steps of an exercise are read aloud, the voice waits this long after each, so that one is taken in before the next begins.',
    source: 'Session, 26 Dec 2026; to try with people over 60, with the voices themselves',
  },
  paceSkipSeconds: {
    unit: 'seconds',
    reason: 'As an exercise opens, the phone is also drawing the screen round it, so the first pictures say nothing of how quickly the rest will come.',
    source: 'Session decision (24 Dec 2026)',
  },
  paceWatchSeconds: {
    unit: 'seconds',
    reason: 'Long enough that one busy moment does not decide it, and short enough that a slow phone is helped within the first repetition.',
    source: 'Session decision (24 Dec 2026)',
  },
  softerBelowPictures: {
    unit: 'pictures a second',
    reason: 'Films show 24 pictures a second and are seen as moving smoothly. Below that a softer picture, with a quarter of the dots, moves better.',
    source: 'The frame rate of cinema (SMPTE); session decision (24 Dec 2026), to try on the cheapest phone at hand',
  },
  stillBelowPictures: {
    unit: 'pictures a second',
    reason: 'Below about five pictures a second a movement is seen as separate jumps, and the still moments that explain it say more.',
    source: 'Session decision (24 Dec 2026), to try on the cheapest phone at hand',
  },
  dayStartHour: {
    unit: 'hours after midnight, by the clock in the person’s time zone',
    reason: 'The day runs from 04:00 to 04:00, so a late dinner or a workout past midnight counts on the day it belongs to.',
    source: 'PLAN §9',
  },
  operationMaxDaysAway: {
    unit: 'days before or after today',
    reason:
      'An operation date further off than a year is a slip in the year, not a plan: the study’s exercises are for the weeks ' +
      'before surgery. A date already past is accepted, so a setup can still be corrected after the operation.',
    source: 'Package S.1, from RESEARCH §2; to confirm with the owner’s sister',
  },
  reminderAnyTimeHour: {
    unit: 'hours after midnight, by the clock',
    reason: 'Mid-morning, for exercises that suit any time: after breakfast and medicines, and before the day is spent. Only what is offered: whoever sets the phone up asks the person, and changes it.',
    source: 'Session decision (25 Dec 2026); the study’s times are the owner’s sister’s to say (LEDGER, item 22)',
  },
  reminderMorningHour: {
    unit: 'hours after midnight, by the clock',
    reason: 'After getting up, and before most people go out. Only what is offered: whoever sets the phone up asks the person, and changes it.',
    source: 'Session decision (25 Dec 2026); the study’s times are the owner’s sister’s to say (LEDGER, item 22)',
  },
  reminderAfternoonHour: {
    unit: 'hours after midnight, by the clock',
    reason: 'After the midday meal and rest. Only what is offered: whoever sets the phone up asks the person, and changes it.',
    source: 'Session decision (25 Dec 2026); the study’s times are the owner’s sister’s to say (LEDGER, item 22)',
  },
  reminderEveningHour: {
    unit: 'hours after midnight, by the clock',
    reason: 'Before the evening meal. Only what is offered: whoever sets the phone up asks the person, and changes it.',
    source: 'Session decision (25 Dec 2026); the study’s times are the owner’s sister’s to say (LEDGER, item 22)',
  },
  reminderMinutes: {
    unit: 'minutes',
    reason: 'How long the reminder stands in the calendar. It only has to be seen there; the calendar needs an end.',
    source: 'Session decision (25 Dec 2026)',
  },
};

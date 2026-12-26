/**
 * The researcher's spreadsheet (RESEARCH §2; SECURITY §4), made from the study's files she has opened: one row for each
 * answer, with what was asked for beside it, and what does not agree between the files of one patient. The words are
 * English, as her spreadsheet is; the reader (`source/reader.ts`) is the only one to show them.
 */

import { inGroups } from '../domain/copy-code.ts';
import { checkNumber } from '../domain/file-outline.ts';
import { canonicalJson } from '../domain/kinds.ts';
import { itemOfOccurrence } from '../domain/occurrence.ts';
import type { Asked, MeasurementEntry, SessionEntry, StudyExport } from '../domain/study-export.ts';
import type { IsoDay } from '../domain/time.ts';
import type { Cell } from './csv.ts';
import { lastWeek } from './programme.ts';

export interface StudyFile {
  readonly content: StudyExport;
  readonly sum: string;
}

/** What does not agree, for the researcher to look into. The reader never puts anything right by itself. */
export type Warning =
  /** The same study code came from more than one phone. */
  | { readonly what: 'another-phone'; readonly code: string }
  /** One phone sent its answers under more than one study code. They stand in the table under the last (`now`). */
  | { readonly what: 'another-code'; readonly codes: readonly string[]; readonly now: string }
  /** One phone has been set up more than once, under these codes. */
  | { readonly what: 'shared-phone'; readonly codes: readonly string[] }
  /** One phone has been set up more than once under one code, as when its data was cleared. All its answers stand in the table. */
  | { readonly what: 'began-again'; readonly code: string }
  /** A file with a higher number was made at an earlier time: the phone's clock was wrong, or it went back to an older state. */
  | { readonly what: 'out-of-order'; readonly code: string }
  /** Answers for days that were over when an earlier file was made are no longer as they were in it. */
  | { readonly what: 'changed'; readonly code: string; readonly entries: number }
  /** The phone could not read some of its own entries. */
  | { readonly what: 'unread'; readonly code: string; readonly entries: number }
  /** The app no longer knew what the plan had asked for in some answers, so the table cannot say it. */
  | { readonly what: 'no-plan'; readonly code: string; readonly entries: number };

const HEAD = {
  code: 'Study code',
  check: 'Check number',
  made: 'File made',
  day: 'Day',
  at: 'Answered at (UTC)',
  what: 'What',
  component: 'Component',
  exercise: 'Exercise',
  exerciseVersion: 'Exercise version',
  plan: 'Plan',
  planVersion: 'Plan version',
  level: 'Level',
  item: 'Item of the plan',
  slot: 'Time of day',
  state: 'Answer',
  setsAsked: 'Sets asked',
  eachAsked: 'Each set asked',
  unit: 'Unit',
  setsDone: 'Sets done',
  eachDone: 'Each set done',
  supervised: 'Supervised',
  pain: 'Pain after (0 none, 1 some, 2 a lot)',
  value: 'Value',
  site: 'Where on the body',
  how: 'How measured',
} as const;
type Column = keyof typeof HEAD;
const COLUMNS = Object.keys(HEAD).filter((column): column is Column => column in HEAD);

export const TABLE_HEAD: readonly string[] = COLUMNS.map((column) => HEAD[column]);

type Row = Partial<Record<Column, Cell>>;
const cells = (row: Row): readonly Cell[] => COLUMNS.map((column) => row[column] ?? null);

/** "Done" means what was asked for; "partly" only what was said (`exercise-session.ts`); "not today" none. */
function doneOf({ state, did }: SessionEntry, asked: Asked | undefined): Pick<Row, 'setsDone' | 'eachDone'> {
  if (did !== undefined) return { setsDone: did.sets, eachDone: did.each ?? null };
  if (state === 'done') return { setsDone: asked?.sets ?? null, eachDone: asked?.each ?? null };
  return state === 'not-today' ? { setsDone: 0, eachDone: 0 } : {};
}

function sessionRow(session: SessionEntry, asked: Asked | undefined): Row {
  const { day, at, plan, exercise, occ, state, supervised, pain } = session;
  return {
    day,
    at,
    what: 'session',
    component: asked?.component ?? null,
    exercise: asked?.name ?? exercise.id,
    exerciseVersion: exercise.version,
    plan: plan.id,
    planVersion: plan.version,
    level: asked?.level ?? null,
    item: itemOfOccurrence(occ),
    slot: asked?.slot ?? null,
    state,
    setsAsked: asked?.sets ?? null,
    eachAsked: asked?.each ?? null,
    unit: asked?.unit ?? null,
    ...doneOf(session, asked),
    supervised: supervised === true ? 'yes' : 'no',
    pain: pain ?? null,
  };
}

const measurementRow = ({ day, at, measure, value, how, site }: MeasurementEntry, unit: string | undefined): Row => ({ day, at, what: measure, value, unit: unit ?? null, how, site: site ?? null });

const byDay = (a: Row, b: Row): number => String(a.day).localeCompare(String(b.day)) || String(a.at).localeCompare(String(b.at));

/** What an entry answers. An answer that was taken back and given again is another entry for the same question. */
const questionOf = (entry: SessionEntry | MeasurementEntry): string => ('occ' in entry ? entry.occ : `${entry.measure} ${entry.day} ${entry.site ?? ''}`);

const askedFor = ({ plan, occ }: SessionEntry, asked: readonly Asked[]): Asked | undefined =>
  asked.find((one) => one.item === itemOfOccurrence(occ) && one.plan.id === plan.id && one.plan.version === plan.version);

/** The rows of a file, without what is answered in `answered`, to which its own are added. */
function rowsOf({ content, sum }: StudyFile, answered: Set<string>): readonly (readonly Cell[])[] {
  const { code, made, asked, measures } = content;
  const same = { code, check: inGroups(checkNumber(sum)), made };
  const isNew = (entry: SessionEntry | MeasurementEntry): boolean => !answered.has(questionOf(entry));
  const [sessions, measurements] = [content.sessions.filter(isNew), content.measurements.filter(isNew)];
  for (const entry of [...sessions, ...measurements]) answered.add(questionOf(entry));
  const rows = [
    ...sessions.map((session) => sessionRow(session, askedFor(session, asked))),
    ...measurements.map((measurement) => measurementRow(measurement, measures.find(({ id }) => id === measurement.measure)?.unit)),
  ];
  return rows.sort(byDay).map((row) => cells({ ...same, ...row }));
}

function groupedBy(files: readonly StudyFile[], keyOf: (content: StudyExport) => string): readonly (readonly StudyFile[])[] {
  const groups = new Map<string, StudyFile[]>();
  for (const file of files) groups.set(keyOf(file.content), [...(groups.get(keyOf(file.content)) ?? []), file]);
  return [...groups.values()];
}

/**
 * The files of one patient's records on one phone, from the first to the last by the number the phone gave them: a phone
 * counts on whatever its clock says.
 */
const histories = (files: readonly StudyFile[]): readonly (readonly StudyFile[])[] =>
  groupedBy(files, ({ phone, person }) => `${phone} ${person}`).map((history) =>
    [...history].sort(({ content: a }, { content: b }) => a.number - b.number || (a.made < b.made ? -1 : 1)),
  );

/**
 * The files of one history whose answers stand: the last, which holds all of its phone's. If others with a lower number were
 * made after it, the phone may have gone back to an older state, so what only they have is added.
 */
function standing(history: readonly StudyFile[]): readonly StudyFile[] {
  const last = history.at(-1);
  return last === undefined ? [] : [last, ...standing(history.filter(({ content }) => content.made > last.content.made))];
}

/** The rows of the spreadsheet, by the study code and then by when the files were made. */
export function tableOf(files: readonly StudyFile[]): readonly (readonly Cell[])[] {
  const orderOf = (those: readonly StudyFile[]): string => those.map(({ content }) => `${content.code} ${content.made}`).slice(0, 1).join('');
  return histories(files)
    .map(standing)
    .sort((a, b) => orderOf(a).localeCompare(orderOf(b)))
    .flatMap((those) => {
      const answered = new Set<string>();
      return those.flatMap((file) => rowsOf(file, answered));
    });
}

/** What a file says of what could no longer be answered on `day`, by what each entry answers. A week's value can be given all the week after it. */
function settledBefore({ sessions, measurements, measures }: StudyExport, day: IsoDay): ReadonlyMap<string, string> {
  const sunday = lastWeek(day).last;
  const weekly = measures.filter(({ covers }) => covers === 'week').map(({ id }) => id);
  const settled = [...sessions.filter((session) => session.day < day), ...measurements.filter((one) => one.day < (weekly.includes(one.measure) ? sunday : day))];
  return new Map(settled.map((entry) => [questionOf(entry), canonicalJson(entry)]));
}

/** How many of those differ between a file and the next: changed, gone or new. */
function changedBetween(earlier: StudyExport, later: StudyExport): number {
  const [before, after] = [settledBefore(earlier, earlier.day), settledBefore(later, earlier.day)];
  return [...new Set([...before.keys(), ...after.keys()])].filter((question) => before.get(question) !== after.get(question)).length;
}

const codesOf = (files: readonly StudyFile[]): readonly string[] => [...new Set(files.map(({ content }) => content.code))];

export function warningsOf(files: readonly StudyFile[]): readonly Warning[] {
  const all = histories(files);
  const warnings: Warning[] = [];
  for (const history of all) {
    const contents = history.map(({ content }) => content);
    const last = contents.at(-1);
    if (last === undefined) continue;
    const { code } = last;
    const codes = codesOf(history);
    if (codes.length > 1) warnings.push({ what: 'another-code', codes, now: code });
    const pairs = contents.slice(1).map((later, at) => [contents[at] ?? later, later] as const);
    if (pairs.some(([earlier, later]) => later.made < earlier.made)) warnings.push({ what: 'out-of-order', code });
    // Which days were over is known only where the clock agrees.
    const entries = pairs.filter(([earlier, later]) => earlier.made <= later.made).reduce((sum, [earlier, later]) => sum + changedBetween(earlier, later), 0);
    if (entries > 0) warnings.push({ what: 'changed', code, entries });
    if (last.unread > 0) warnings.push({ what: 'unread', code, entries: last.unread });
    const unknown = last.sessions.filter((session) => askedFor(session, last.asked) === undefined).length;
    if (unknown > 0) warnings.push({ what: 'no-plan', code, entries: unknown });
  }
  const lasts = all.flatMap((history) => history.slice(-1));
  for (const ofPhone of groupedBy(lasts, ({ phone }) => phone)) {
    const codes = codesOf(ofPhone);
    if (codes.length > 1) warnings.push({ what: 'shared-phone', codes });
    for (const code of codes) if (ofPhone.filter(({ content }) => content.code === code).length > 1) warnings.push({ what: 'began-again', code });
  }
  for (const ofCode of groupedBy(files, ({ code }) => code)) {
    if (new Set(ofCode.map(({ content }) => content.phone)).size > 1) warnings.push({ what: 'another-phone', code: String(ofCode[0]?.content.code) });
  }
  return warnings;
}

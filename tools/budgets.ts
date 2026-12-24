/**
 * The budget harness (BUILD §3, "Each budget has a test"). Every budget in
 * `contracts/performance-budgets.ts` must say here how it is measured, or which package brings
 * what it measures; the type below makes a missing budget a compile error. `tests/budgets.test.ts`
 * runs the measurements and fails any that are over.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { PERFORMANCE_BUDGETS, type Budget, type BudgetId } from '../contracts/performance-budgets.ts';
import { PRODUCTION_LIMITS } from '../contracts/production-limits.ts';
import { makeDeviceId } from '../source/domain/device-id.ts';
import { stampRev } from '../source/domain/envelope.ts';
import { readKind, type AnyKind } from '../source/domain/kinds.ts';
import { codeTexts, paddedLength } from '../source/domain/sealed.ts';
import { dayText, instantText } from '../source/domain/time.ts';
import { NOTE, TALLY } from '../tests/fixtures/kinds.ts';
import { Seeded } from '../tests/fixtures/random.ts';
import { buildApp, chunkClosure, type BuildResult } from './build-app.ts';
import { makeScratchDir } from './repo.ts';

export type Measurement =
  | { readonly status: 'measured'; readonly how: string; readonly measure: () => Promise<number> }
  /**
   * Measured in Chromium by a browser test (`by`), which judges it against its budget with `judge`. The
   * Node project that runs this harness has no DOM, so Playwright's types cannot reach it.
   */
  | { readonly status: 'in-browser'; readonly how: string; readonly by: string }
  | { readonly status: 'pending'; readonly until: string; readonly why: string };

/** The screen every presentation opens on, which the shell budget counts with the shell. */
export const TODAY_SCREEN = 'source/ui/places/today.ts';

/** The compressed size (gzip at its default level) of the files of a fresh build that `pick` names. */
async function measureCompressed(pick: (built: BuildResult) => Iterable<string>): Promise<number> {
  const scratch = makeScratchDir('budget-size');
  try {
    const built = await buildApp({ outDir: path.join(scratch, 'out') });
    return [...new Set(pick(built))]
      .map((file) => zlib.gzipSync(fs.readFileSync(path.join(built.outDir, file))).byteLength)
      .reduce((sum, bytes) => sum + bytes, 0);
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

/** What must arrive before Today can show: the shell (the page, its stylesheet, the entry and its static imports) and Today's own chunks. */
function shellFiles(built: BuildResult): readonly string[] {
  const today = built.chunks.find((chunk) => chunk.entryPoint === TODAY_SCREEN);
  if (today === undefined) throw new Error(`The build has no chunk for ${TODAY_SCREEN}.`);
  return [...built.shell, ...chunkClosure(built.chunks, today.path)];
}

/** A heavy year for one person (BUILD §3's "one person's data after a year"). */
export const HEAVY_YEAR = { days: 366, factsPerDay: 30, records: 400, settings: 5 } as const;

function uuidFrom(random: Seeded): string {
  const hex = (count: number): string => Array.from({ length: count }, () => random.int(0, 15).toString(16)).join('');
  return `${hex(8)}-${hex(4)}-4${hex(3)}-${random.pick(['8', '9', 'a', 'b'])}${hex(3)}-${hex(12)}`;
}

/**
 * The bytes one stored entry costs (`source/domain/sealed.ts`): what is readable as JSON, with each code and the
 * sealed content at its length in bytes, and the codes once more as the keys of the indexes that hold it.
 */
export function storedBytes(kind: AnyKind, raw: Readonly<Record<string, unknown>>): number {
  const reading = readKind(kind, raw);
  if (reading.status !== 'read') throw new Error(`The ${kind.kind} does not pass its codec.`);
  const { id, v, ...content } = reading.entry;
  const codes = Object.keys(codeTexts(kind.store, reading.entry));
  const names = { id, v, ...Object.fromEntries([...codes, 'sealed'].map((name) => [name, 0])) };
  // Each of the zeros that stand for bytes is one byte itself.
  const readable = Buffer.byteLength(JSON.stringify(names), 'utf8') - codes.length - 1;
  const { codeBytes, sealedNonceBytes, sealedTagBytes } = PRODUCTION_LIMITS;
  return readable + 2 * codes.length * codeBytes + sealedNonceBytes + paddedLength(content, kind.longest) + sealedTagBytes;
}

/**
 * One person's data after a heavy year, as the write path stores it: every entry built with its full
 * envelope (a version 4 id, a moment, a version vector keyed by a real-length device id, a fact's day),
 * checked by its kind's codec, padded and sealed, with the keys of the indexes that hold it. The
 * kinds are stand-ins (the real ones arrive with packages 1.5–1.6 and phase 2), sized like them: each
 * fact keeps an occurrence (`<item id>:<day>:<slot>`), each record has a hundred characters of text.
 */
export function measurePersonYear(): Promise<number> {
  const random = new Seeded(2026);
  const start = Temporal.Instant.from('2026-01-01T00:30:00Z');
  const device = makeDeviceId({ type: 'android', browser: 'chrome' }, start, '0a1b2c3d');
  let bytes = 0;
  let counter = 1;
  for (let index = 0; index < HEAVY_YEAR.records; index += 1) {
    counter += 1;
    const at = start.add({ minutes: index * 7 });
    bytes += storedBytes(NOTE, { id: uuidFrom(random), kind: NOTE.kind, v: 1, at: instantText(at), rev: stampRev(null, device, counter), text: random.text(100, 100) });
  }
  for (let day = 0; day < HEAVY_YEAR.days; day += 1) {
    counter += 1;
    for (let fact = 0; fact < HEAVY_YEAR.factsPerDay; fact += 1) {
      const at = start.add({ hours: day * 24, minutes: fact * 20 });
      const dayKey = dayText(at.toZonedDateTimeISO('Asia/Kolkata').toPlainDate());
      bytes += storedBytes(TALLY, {
        id: uuidFrom(random),
        kind: TALLY.kind,
        v: 1,
        at: instantText(at),
        rev: stampRev(null, device, counter),
        day: dayKey,
        count: random.int(0, 1000),
        occ: `${uuidFrom(random)}:${dayKey}:dinner`,
      });
    }
  }
  // Each setting is one step of the padding and a little beside it.
  bytes += HEAVY_YEAR.settings * 320;
  return Promise.resolve(bytes);
}

export const MEASUREMENTS: { readonly [K in BudgetId]: Measurement } = {
  startOffline: {
    status: 'in-browser',
    how:
      'In Chromium with the network off and the CPU slowed four times, as on a phone, after one visit: from opening the ' +
      'address in a new window (its time origin) to the next frame after Today is drawn from the stored settings. The ' +
      'middle of five. Today is still a frame for what 1.6 brings; it is measured again as it fills.',
    by: 'tests/browser/offline-start.test.ts',
  },
  tapResponse: {
    status: 'in-browser',
    how:
      'In Chromium with the CPU slowed four times, as on a phone: from a tap (its event time) to the next frame after the ' +
      'page shows its answer, for each kind of control: a first-run button, a tab, a setting and Undo. The slowest counts.',
    by: 'tests/browser/taps.test.ts',
  },
  figureMoment: {
    status: 'in-browser',
    how:
      'In Chromium with the CPU slowed four times, as on a phone: the time the page works for each picture of sit to stand, ' +
      'with its muscles and chair, over two seconds of it playing: working it out, writing it and laying it out. The middle ' +
      'one counts. The owner\'s own phones are the last word.',
    by: 'tests/browser/figure.test.ts',
  },
  yearOfFacts: {
    status: 'pending',
    until: '1.5',
    why: 'The first working-out of facts is the training core (1.5): a year of logged sets through its metrics.',
  },
  shellCompressed: {
    status: 'measured',
    how:
      "Build into a scratch folder; gzip the page, its stylesheet, the entry and its static imports, and Today's chunk " +
      'with its static imports; add them up.',
    measure: async () => measureCompressed(shellFiles),
  },
  wholeApp: {
    status: 'measured',
    how: 'Build into a scratch folder; gzip every file; add them up.',
    measure: async () => measureCompressed(({ files }) => files.map((file) => file.path)),
  },
  personYear: {
    status: 'measured',
    how:
      `A heavy year: ${String(HEAVY_YEAR.factsPerDay)} facts a day for ${String(HEAVY_YEAR.days)} days, each keeping an occurrence, and ` +
      `${String(HEAVY_YEAR.records)} records, built with the full envelope and checked by their kinds' codecs, padded and encrypted, with their codes and index keys. ` +
      'Stand-in kinds until the real ones arrive (1.5–1.6, phase 2), which re-measure it.',
    measure: measurePersonYear,
  },
};

export function budgetIds(): BudgetId[] {
  return Object.keys(PERFORMANCE_BUDGETS).filter((key): key is BudgetId => key in PERFORMANCE_BUDGETS);
}

export interface Verdict {
  readonly within: boolean;
  readonly value: number;
  readonly limit: number;
  readonly headroom: number;
}

/** Judges a measured value against its budget. A value equal to the limit is within it. */
export function judge(budget: Pick<Budget, 'limit'>, value: number): Verdict {
  return {
    within: Number.isFinite(value) && value >= 0 && value <= budget.limit,
    value,
    limit: budget.limit,
    headroom: budget.limit - value,
  };
}

/**
 * How entries are stored (SECURITY §3), the pure part: a length that never tells an answer, codes that never show
 * what two entries share, and a binding that nothing readable can change under.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { makeDeviceId } from './device-id.ts';
import { stampRev, type Envelope } from './envelope.ts';
import { EXERCISE_SESSION, SESSION_STATES } from './exercise-session.ts';
import { canonicalJson, readKind, type AnyKind } from './kinds.ts';
import { KINDS } from './kinds-table.ts';
import { MEASURED_HOW, MEASUREMENT } from './measurement.ts';
import { PROFILE } from './profile.ts';
import { bindingText, codeText, codeTexts, paddedLength, SEALED_SHAPES, type Bytes } from './sealed.ts';
import { STUDY_SETUP } from './study-setup.ts';
import { dayText, instantText } from './time.ts';
import { Seeded } from '../../tests/fixtures/random.ts';

const START = Temporal.Instant.from('2026-12-07T05:30:00Z');
const DEVICE = makeDeviceId({ type: 'iphone', browser: 'safari' }, START, '3f9c2b1e');
const { sealedStepBytes: STEP, sealedNonceBytes: NONCE, sealedTagBytes: TAG, codeBytes: CODE } = PRODUCTION_LIMITS;

type Fields = Readonly<Record<string, unknown>>;

/** An entry of `kind` as a command sees it, checked by its codec, and the length its sealed content is stored at. */
function lengthOf(kind: AnyKind, fields: Fields, rev = 1): number {
  const raw = { id: '0b6f3c52-7d1e-4a90-8c21-5e4f3a2b1c0d', kind: kind.kind, v: 1, at: instantText(START), rev: stampRev(null, DEVICE, rev), ...fields };
  const reading = readKind(kind, raw);
  assert.ok(reading.status === 'read', `${kind.kind}: ${reading.status === 'held' ? (reading.held.problem?.path ?? '') : ''}`);
  const { id: _id, v: _v, ...content } = reading.entry;
  return paddedLength(content, kind.longest) + NONCE + TAG;
}

const DAY = { day: '2026-12-07' } as const;

/** Every answer a session can hold: its state, with and without an amount, supervision and each pain face. */
const ANSWERS: readonly Fields[] = SESSION_STATES.flatMap((state) =>
  [{}, { did: { sets: 1 } }, { did: { sets: 3, each: 12 } }, { did: { sets: PRODUCTION_LIMITS.sessionSetsMax, each: PRODUCTION_LIMITS.sessionEachMax } }].flatMap((did) =>
    [{}, { supervised: true }].flatMap((supervised) => [{}, { pain: 0 }, { pain: 1 }, { pain: 2 }].map((pain) => ({ state, ...did, ...supervised, ...pain }))),
  ),
);

/** A session's identity whose names together are `extra` characters longer than the shortest there can be. */
function identity(extra: number, random: Seeded): Fields {
  const letters = (length: number): string => Array.from({ length }, () => random.pick(['a', 'k', 'z'])).join('');
  let left = extra;
  const take = (most: number): number => {
    const taken = Math.min(left, most);
    left -= taken;
    return taken;
  };
  const plan = { id: letters(1 + take(PRODUCTION_LIMITS.libraryIdMaxChars - 1)), version: 10 ** take(3) };
  const exercise = { id: letters(1 + take(PRODUCTION_LIMITS.libraryIdMaxChars - 1)), version: 10 ** take(3) };
  const occ = letters(1 + take(PRODUCTION_LIMITS.occurrenceKeyMaxChars - 1));
  assert.equal(left, 0);
  return { ...DAY, plan, exercise, occ };
}

describe('the stored length', () => {
  it('is the same for every answer a session can hold, for any plan, exercise, occurrence and version vector', () => {
    const random = new Seeded(19);
    const lengths = new Set<number>();
    // Each identity is one character longer than the last, over a whole step, so a boundary falls at every place in the answer.
    for (let extra = 0; extra < 251; extra += 1) {
      const whose = identity(extra, random);
      for (const rev of [1, random.int(10, 99), random.int(1000, 9_999_999)]) {
        const found = new Set(ANSWERS.map((answer) => lengthOf(EXERCISE_SESSION, { ...whose, ...answer }, rev)));
        assert.equal(found.size, 1, `${String(extra)}: ${[...found].join(', ')}`);
        for (const length of found) lengths.add(length);
      }
    }
    assert.ok(lengths.size >= 2, 'the identities did cross a boundary');
    assert.ok([...lengths].every((length) => length % STEP === 0));
  });

  it('would tell the answers apart by padding alone: the test above can fail', () => {
    const plain: AnyKind = { ...EXERCISE_SESSION, longest: {} };
    const random = new Seeded(19);
    const told = Array.from({ length: 251 }, (_unused, extra) => identity(extra, random)).filter((whose) => new Set(ANSWERS.map((answer) => lengthOf(plain, { ...whose, ...answer }))).size > 1);
    assert.ok(told.length > 50, String(told.length));
  });

  it('is the same for every measurement: any measure, number, place and way', () => {
    const random = new Seeded(23);
    const bits = new DataView(new ArrayBuffer(8));
    const anyNumber = (): number => {
      bits.setUint32(0, random.int(0, 0xffffffff));
      bits.setUint32(4, random.int(0, 0xffffffff));
      const value = bits.getFloat64(0);
      return Number.isFinite(value) ? value : 0;
    };
    const values = [0, 21500, -0.5, Number.MAX_VALUE, -Number.MAX_VALUE, Number.MIN_VALUE, -1.2345678901234567e-6, ...Array.from({ length: 500 }, anyNumber)];
    const measures = ['x', 'weekly-steps', 'pain', 'm'.repeat(PRODUCTION_LIMITS.libraryIdMaxChars)];
    const sites = [{}, { site: 'knee' }, { site: 'vastus-medialis:right' }, { site: 's'.repeat(PRODUCTION_LIMITS.libraryIdMaxChars) }];
    const found = new Set(
      values.map((value, at) => lengthOf(MEASUREMENT, { ...DAY, value, measure: measures[at % 4], ...sites[(at >> 2) % 4], how: MEASURED_HOW[at % 3] })),
    );
    assert.equal(found.size, 1, [...found].join(', '));
  });

  it('is the same for every study setup, and for every usual name', () => {
    const logs = Array.from({ length: PRODUCTION_LIMITS.studyLogsMax }, (_unused, at) => `log-${String(at)}`);
    const setups = ['P7', 'TKR-26-0001'].flatMap((code) => [0, 1, logs.length].flatMap((on) => [{}, { operationDay: '2027-02-10' }].map((day) => ({ code, logs: logs.slice(0, on), ...day }))));
    assert.equal(new Set(setups.map((setup) => lengthOf(STUDY_SETUP, setup))).size, 1);
    const names = ['A', 'Me', 'माँ', 'Venkatanarasimharajuvaripeta Raghunandan', 'ಶ್ರೀನಿವಾಸ ರಾಮಚಂದ್ರ', 'सुब्रह्मण्यम चंद्रशेखर'];
    assert.equal(new Set(names.map((name) => lengthOf(PROFILE, { name }))).size, 1);
  });

  it('makes room by a content the kind takes: every `longest` passes its codec', () => {
    const base: Readonly<Record<string, Fields>> = { session: identity(9, new Seeded(1)), measurement: DAY };
    for (const kind of KINDS) lengthOf(kind, { ...base[kind.kind], ...kind.longest });
  });

  it('leaves room for the text in every script, and never more than a step over it', () => {
    const random = new Seeded(29);
    for (let round = 0; round < 300; round += 1) {
      const content = { text: random.text(0, 120), lone: '\ud83d' };
      const needed = Buffer.byteLength(canonicalJson(content), 'utf8');
      const padded = paddedLength(content, {});
      assert.ok(padded >= needed && padded - needed < STEP, `${String(needed)} in ${String(padded)}`);
      assert.equal((padded + NONCE + TAG) % STEP, 0);
    }
  });
});

describe('what the codes stand for', () => {
  const tally = { id: 'x', kind: 'test-tally', v: 1, at: instantText(START), rev: {}, day: dayText(Temporal.PlainDate.from('2026-12-07')), occ: 'a:b' };

  it('is a kind, a day of that kind and an occurrence of that kind, and nothing for a setting', () => {
    assert.deepEqual(codeTexts('facts', tally), { kind: '["kind","test-tally"]', day: '["day","test-tally","2026-12-07"]', occ: '["occ","test-tally","a:b"]' });
    assert.deepEqual(codeTexts('records', tally), { kind: '["kind","test-tally"]' });
    assert.deepEqual(codeTexts('settings', tally), {});
    const { occ: _occ, ...without }: Envelope & { occ: string } = tally;
    assert.deepEqual(Object.keys(codeTexts('facts', without)), ['kind', 'day'], 'no occurrence, no code');
  });

  it('is never one text for two things, however they are cut', () => {
    const texts = [codeText('kind', 'a'), codeText('day', 'a', 'b'), codeText('occ', 'a', 'b'), codeText('day', 'a","b'), codeText('day', 'a,b'), codeText('kind', 'a', 'b')];
    assert.equal(new Set(texts).size, texts.length);
  });
});

const code = (value: number): Bytes => new Uint8Array(CODE).fill(value);

describe('the binding', () => {
  it('changes with the store and with every field that is readable, wherever a code is moved to', () => {
    const entry = { id: 'a', v: 1, kind: code(1), day: code(2), occ: code(3) };
    const { occ: _occ, ...noOcc } = entry;
    const { day: _day, ...noDay } = entry;
    const texts = [
      bindingText('facts', entry),
      bindingText('records', entry),
      bindingText('facts', { ...entry, id: 'b' }),
      bindingText('facts', { ...entry, v: 2 }),
      bindingText('facts', { ...entry, kind: code(4) }),
      bindingText('facts', { ...entry, day: code(4) }),
      bindingText('facts', { ...entry, occ: code(4) }),
      bindingText('facts', { ...entry, day: code(3), occ: code(2) }),
      bindingText('facts', noOcc),
      bindingText('facts', noDay),
      bindingText('facts', { ...noDay, occ: code(2) }),
      bindingText('facts', { ...noOcc, day: code(3) }),
    ];
    assert.equal(new Set(texts).size, texts.length);
    assert.equal(bindingText('settings', { id: 'theme', v: 1 }), '["settings","theme",1,null,null,null]');
  });
});

describe('the stored shapes', () => {
  const kind = code(1);
  const day = code(2);
  const sealed = new Uint8Array(STEP);

  it('take exactly their fields, in bytes of the right length, so an entry that is not encrypted has none of them', () => {
    const fact = { id: 'a', v: 1, kind, day, occ: day, sealed };
    const { occ: _occ, ...noOcc } = fact;
    assert.ok(SEALED_SHAPES.facts.decode(fact, '').ok);
    assert.ok(SEALED_SHAPES.facts.decode(noOcc, '').ok);
    assert.ok(SEALED_SHAPES.records.decode({ id: 'a', v: 1, kind, sealed }, '').ok);
    assert.ok(SEALED_SHAPES.settings.decode({ id: 'theme', v: 1, sealed }, '').ok);
    for (const wrong of [
      { ...fact, name: 'Maa' },
      { ...fact, kind: 'session' },
      { ...fact, day: '2026-12-07' },
      { ...fact, day: new Uint8Array(CODE + 1) },
      { ...fact, sealed: new Uint8Array(0) },
      { ...fact, sealed: new Uint8Array(STEP - 1) },
      { ...fact, sealed: [...sealed] },
      { ...fact, v: '1' },
      { id: 'a', v: 1, sealed },
      { id: 'a', kind: 'session', v: 1, at: instantText(START), rev: {}, day: '2026-12-07', state: 'done' },
      null,
    ]) {
      assert.ok(!SEALED_SHAPES.facts.decode(wrong, '').ok, JSON.stringify(wrong));
    }
  });

  it('are laid out anew: a database that is not encrypted is an older layout, which is left as it is', () => {
    assert.deepEqual(FORMAT_LEDGER.layouts, { device: { current: 2, readable: [2] }, person: { current: 2, readable: [2] } });
  });
});

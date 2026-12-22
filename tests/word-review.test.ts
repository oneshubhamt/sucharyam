/**
 * No Hindi or Kannada line is added or changed without its blind review (owner, 22 Dec 2026;
 * docs/LANGUAGE.md). This checks the record of the review, not the words: only record what was done.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  REVIEWED_LANGUAGES,
  bareFor,
  briefFor,
  contextOf,
  currentLines,
  parseLedger,
  readLedger,
  unreviewed,
  withReview,
} from '../tools/word-review.ts';

const ledger = readLedger();

describe('the Hindi and Kannada review', () => {
  for (const lang of REVIEWED_LANGUAGES) {
    it(`has seen every ${lang} line as it is worded now, against its English as it is now`, () => {
      const left = unreviewed(currentLines(lang), ledger[lang], 'blind').map((line) => line.key);
      assert.deepEqual(left, [], 'these lines need the blind review: follow docs/LANGUAGE.md, then "npm run words -- record"');
    });

    it(`keeps no ${lang} line the app no longer has`, () => {
      const keys = new Set(currentLines(lang).map((line) => line.key));
      assert.deepEqual(Object.keys(ledger[lang]).filter((key) => !keys.has(key)), []);
    });
  }

  it('can tell a reviewer where every line shows and who reads it', () => {
    assert.deepEqual(currentLines('hi').filter((line) => contextOf(line.key) === undefined).map((line) => line.key), []);
  });
});

describe('the review ledger', () => {
  const line = { key: 'a.b', en: 'Save', text: 'सेव करें' };
  const done = withReview(withReview({}, [line], [line], 'blind', '2026-12-22'), [line], [line], 'reader', '2027-01-05');

  it('takes a reviewed line as reviewed, and a new one as not', () => {
    assert.deepEqual(unreviewed([line], done, 'blind'), []);
    assert.deepEqual(unreviewed([line], {}, 'blind'), [line]);
  });

  it('asks again, in every round, when the translation or the English changes', () => {
    for (const changed of [{ ...line, text: 'सहेजें' }, { ...line, en: 'Keep' }]) {
      assert.deepEqual(unreviewed([changed], done, 'blind'), [changed]);
      const again = withReview(done, [changed], [changed], 'blind', '2027-02-01');
      assert.deepEqual(unreviewed([changed], again, 'blind'), []);
      assert.deepEqual(unreviewed([changed], again, 'reader'), [changed], 'the native reader has not seen the new wording');
    }
  });

  it('records only the lines a round saw, and drops lines the app no longer has', () => {
    const other = { key: 'c.d', en: 'Back', text: 'वापस' };
    assert.deepEqual(Object.keys(withReview(done, [line, other], [line], 'blind', '2027-02-01')), ['a.b']);
    assert.deepEqual(Object.keys(withReview(done, [other], [other], 'blind', '2027-02-01')), ['c.d']);
  });

  it('refuses a round without a date, and a file it cannot read', () => {
    assert.throws(() => withReview({}, [line], [line], 'blind', 'today'), /Give the date/u);
    assert.throws(() => parseLedger('{"hi":{}}'), /has no kn/u);
    assert.throws(() => parseLedger('{"hi":{"a":{"en":"Save"}},"kn":{}}'), /hi a is not a review/u);
  });
});

describe('the blind packets', () => {
  const lines = currentLines('kn');

  it('never show a writer our translation, nor a back-translator the English or the key', () => {
    const brief = briefFor(lines);
    const bare = bareFor(lines);
    assert.doesNotMatch(brief, /[\p{Script=Kannada}\p{Script=Devanagari}]/u);
    for (const { key } of lines) assert.ok(!bare.includes(key), key);
    assert.doesNotMatch(bare, /\b(?:the|and|this|save)\b/iu);
  });
});

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { RULES } from '../../../core/rules.ts';
import { LANGUAGES } from '../../../domain/choices.ts';
import { en } from './en.ts';
import { hi } from './hi.ts';
import { kn } from './kn.ts';
import { countWords, simpleLabelProblems, wordsFor } from './words.ts';

/** A label of exactly `n` words. */
function wordsLong(n: number): string {
  return Array.from({ length: n }, () => 'शब्द').join(' ');
}

/** A language's own name, Simple's two-script name in English, and a library's own name are the only words in another script. */
function own(key: string): boolean {
  return key.startsWith('language.') || key === 'presentation.simple' || key === 'figure.credit';
}

function text(word: unknown): string {
  return typeof word === 'string' ? word : '';
}

describe('the word list, in English, Hindi and Kannada', () => {
  it('has the same keys in Hindi and Kannada as in English (the compiler checks this too)', () => {
    for (const list of [hi, kn]) assert.deepEqual(Object.keys(list).sort(), Object.keys(en).sort());
  });

  it('speaks each language in its own script: no Hindi left in the Kannada list, nor Kannada in the Hindi', () => {
    for (const [key, word] of Object.entries(kn)) if (!own(key)) assert.doesNotMatch(text(word), /\p{Script=Devanagari}/u, `kn ${key}`);
    for (const [key, word] of Object.entries(hi)) if (!own(key)) assert.doesNotMatch(text(word), /\p{Script=Kannada}/u, `hi ${key}`);
    for (const [key, word] of Object.entries(en)) if (!own(key)) assert.doesNotMatch(text(word), /[\p{Script=Devanagari}\p{Script=Kannada}]/u, `en ${key}`);
    const same = Object.entries(kn).filter(([key, word]) => key !== 'app.name' && !own(key) && word === Reflect.get(en, key));
    assert.deepEqual(same, [], 'no English line left in the Kannada list');
  });

  it('gives every language a full list', () => {
    for (const lang of LANGUAGES) {
      const list = wordsFor(lang);
      for (const key of Object.keys(en)) assert.ok(key in list, `${lang} has ${key}`);
    }
  });

  it('has no empty words and no exclamation marks (PLAN §4: plain words), with or without values', () => {
    for (const [lang, list] of Object.entries({ en, hi, kn })) {
      for (const [key, word] of Object.entries(list)) {
        const shown = typeof word === 'function' ? word('a value') : word;
        assert.ok(shown.trim().length > 0, `${lang} ${key} is not empty`);
        assert.ok(!shown.includes('!'), `${lang} ${key} has no exclamation mark`);
        if (typeof word === 'function') assert.ok(shown.includes('a value'), `${lang} ${key} shows its value`);
      }
    }
  });

  it('keeps every Simple label within the word limit, in every language', () => {
    assert.deepEqual(simpleLabelProblems({ en, hi, kn }), []);
  });
});

describe('the Simple word-limit check', () => {
  const limit = RULES.simpleLabelMaxWords;

  it('counts words, not symbols, in every language', () => {
    assert.equal(countWords('ಫಿಸಿಯೋಗಾಗಿ'), 1);
    assert.equal(countWords('ಇಂದು ಬೇಡ'), 2);
    assert.equal(countWords('हो गया'), 2);
    assert.equal(countWords('आज नहीं'), 2);
    assert.equal(countWords('दाल · रोटी'), 2);
    assert.equal(countWords('  Not   today  '), 2);
    assert.equal(countWords('15 मिनट'), 2);
    assert.equal(countWords(''), 0);
  });

  it('fails a Simple label one word over the limit, and passes one at the limit', () => {
    const problems = simpleLabelProblems({
      hi: { 'simple.atLimit': wordsLong(limit), 'simple.over': wordsLong(limit + 1) },
    });
    assert.deepEqual(problems, [{ lang: 'hi', key: 'simple.over', problem: 'too long', words: limit + 1 }]);
  });

  it('fails a Simple label that takes values, since Simple shows no numbers', () => {
    const problems = simpleLabelProblems({ en: { 'simple.count': (n: number) => `${String(n)} done` } });
    assert.deepEqual(problems, [{ lang: 'en', key: 'simple.count', problem: 'not plain text' }]);
  });

  it('leaves labels of other presentations alone', () => {
    assert.deepEqual(simpleLabelProblems({ en: { 'gym.long': 'a label of more than four plain words' } }), []);
  });
});

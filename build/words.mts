/**
 * The Hindi and Kannada review (docs/LANGUAGE.md).
 *
 * - npm run words                        what each language still needs, round by round
 * - npm run words -- packet hi [all]     writes the blind packets to .tmp/words/hi/ (the unreviewed lines, or all)
 * - npm run words -- record hi blind 2026-12-22 [key …]
 *                                        records a round that was really done, for its unreviewed lines or the keys named
 */

import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../tools/repo.ts';
import {
  REVIEWED_LANGUAGES,
  ROUNDS,
  bareFor,
  briefFor,
  fullFor,
  currentLines,
  readLedger,
  unreviewed,
  withReview,
  writeLedger,
} from '../tools/word-review.ts';

function stop(why: string): never {
  console.error(why);
  process.exit(1);
}

const [command, language, ...rest] = process.argv.slice(2);
const ledger = readLedger();

if (command === undefined) {
  for (const lang of REVIEWED_LANGUAGES) {
    const lines = currentLines(lang);
    console.log(`${lang}: ${String(lines.length)} lines`);
    for (const round of ROUNDS) {
      const left = unreviewed(lines, ledger[lang], round);
      const names = left.length === 0 || left.length === lines.length ? '' : `: ${left.map((line) => line.key).join(', ')}`;
      console.log(`  ${round}: ${String(left.length)} to do${names}`);
    }
  }
  process.exit(0);
}

const lang = REVIEWED_LANGUAGES.find((one) => one === language) ?? stop(`Name a language: ${REVIEWED_LANGUAGES.join(' or ')}.`);
const lines = currentLines(lang);

if (command === 'packet') {
  const chosen = rest[0] === 'all' ? lines : unreviewed(lines, ledger[lang], 'blind');
  if (chosen.length === 0) stop(`Every ${lang} line has had its blind review. Add "all" to review them again.`);
  // One folder each, so a reviewer given one never comes across another.
  for (const [name, text] of [['brief', briefFor(chosen)], ['bare', bareFor(chosen)], ['full', fullFor(chosen)]] as const) {
    const folder = path.join(ROOT, '.tmp', 'words', lang, name);
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, `${name}.md`), `${text}\n`, 'utf8');
  }
  console.log(`${String(chosen.length)} lines in .tmp/words/${lang}/: brief/ for writers, bare/ for back-translators, full/ for critics.`);
} else if (command === 'record') {
  const [roundName, date = '', ...keys] = rest;
  const round = ROUNDS.find((one) => one === roundName) ?? stop(`Name the round: ${ROUNDS.join(', ')}.`);
  const unknown = keys.filter((key) => !lines.some((line) => line.key === key));
  if (unknown.length > 0) stop(`No such line: ${unknown.join(', ')}.`);
  const seen = keys.length === 0 ? unreviewed(lines, ledger[lang], round) : lines.filter((line) => keys.includes(line.key));
  writeLedger({ ...ledger, [lang]: withReview(ledger[lang], lines, seen, round, date) });
  console.log(`${lang}: ${String(seen.length)} lines recorded as ${round}, ${date}.`);
} else {
  stop('Use: npm run words [-- packet <language> [all] | -- record <language> <round> <date> [key …]]');
}

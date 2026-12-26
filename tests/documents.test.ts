/**
 * The documents hold together: every link leads somewhere, every section that is named exists, every document is in the
 * one list, and the folders whose work has a rule book bring it in.
 */

import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { ROOT } from '../tools/repo.ts';

const read = (file: string): string => readFileSync(path.join(ROOT, file), 'utf8');
const DOCS = readdirSync(path.join(ROOT, 'docs')).filter((name) => name.endsWith('.md'));
/** The folders with rules of their own, and the books they bring in. */
const RULED = {
  'content/exercises': ['EXERCISE_RULES.md'],
  'content/movements': ['FIGURE.md', 'EXERCISE_RULES.md'],
  'tools/figure': ['FIGURE.md'],
} as const;
const PAGES = ['AGENTS.md', 'content/README.md', ...Object.keys(RULED).map((folder) => `${folder}/AGENTS.md`), ...DOCS.map((name) => `docs/${name}`)];

const LINK = /\[(?<said>[^\]]*)\]\((?<to>[^)#\s]+)[^)]*\)(?: §(?<after>\d+))?/gu;
const linksIn = (file: string): readonly { readonly to: string; readonly section: string | undefined }[] =>
  [...read(file).matchAll(LINK)].flatMap(({ groups }) => {
    const to = groups?.['to'];
    if (to === undefined || /^[a-z]+:/u.test(to)) return [];
    return [{ to: path.join(path.dirname(file), to), section: groups?.['after'] ?? /§(?<number>\d+)/u.exec(groups?.['said'] ?? '')?.groups?.['number'] }];
  });

describe('the documents', () => {
  it('link only to what is there, and to sections that exist', () => {
    const wrong = PAGES.flatMap((file) => linksIn(file).flatMap(({ to, section }) => {
      if (!existsSync(path.join(ROOT, to))) return [`${file} links to ${to}, which is not there`];
      return section !== undefined && to.endsWith('.md') && !new RegExp(`^#+ ${section}\\.`, 'mu').test(read(to)) ? [`${file} names §${section} of ${to}, which it has not`] : [];
    }));
    assert.deepEqual(wrong, []);
  });

  it('are all in the one list', () => {
    const list = read('docs/MASTER_PLAN.md');
    const unlisted = DOCS.filter((name) => !['MASTER_PLAN.md', 'README.md'].includes(name) && !list.includes(`](${name})`));
    assert.deepEqual(unlisted, []);
  });

  for (const [folder, books] of Object.entries(RULED)) {
    it(`bring the rule book into ${folder}`, () => {
      const lines = read(`${folder}/CLAUDE.md`).split('\n');
      assert.deepEqual(['@AGENTS.md', ...books.map((book) => `@../../docs/${book}`)].filter((line) => !lines.includes(line)), []);
    });
  }
});

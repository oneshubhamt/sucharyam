import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { ROOT } from '../repo.ts';
import { INDEX_FILE, MOVEMENT_NAMES, fileOf, indexFile, movementFile } from './write.ts';

const FOLDER = path.join(ROOT, 'content', 'figure');
const isUpToDate = (file: string, made: string): void =>
  // Only whether: the difference between two such files says nothing to anyone.
  assert.ok(fs.readFileSync(path.join(FOLDER, file), 'utf8') === made, `content/figure/${file} is not what the figure's tools make now: run "npm run figure:movements"`);

describe("the figure's finished movements", () => {
  it('are the ones written, each found by its name', () => {
    assert.deepEqual(fs.readdirSync(path.join(FOLDER, 'showings')).sort(), MOVEMENT_NAMES.map((name) => path.basename(fileOf(name))).sort());
    isUpToDate(INDEX_FILE, indexFile());
  });

  for (const name of MOVEMENT_NAMES) it(`are what the tools make now: ${name}`, () => isUpToDate(fileOf(name), movementFile(name)));
});

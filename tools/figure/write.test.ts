import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { PERSON_IDS } from '../../source/domain/figure-person.ts';
import { ROOT } from '../repo.ts';
import { DRAWN_FROM_FILE, INDEX_FILE, MOVEMENT_NAMES, drawnFrom, fileOf, indexFile, movementFile, pictureOf } from './write.ts';

const FOLDER = path.join(ROOT, 'content', 'figure');
const isUpToDate = (file: string, made: string): void =>
  // Only whether: the difference between two such files says nothing to anyone.
  assert.ok(fs.readFileSync(path.join(FOLDER, file), 'utf8') === made, `content/figure/${file} is not what the figure's tools make now: run "npm run figure:movements"`);

describe("the figure's finished movements", () => {
  it('are the ones written, each found by its name, on every person', () => {
    const there = fs.readdirSync(path.join(FOLDER, 'showings'), { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.json'));
    assert.deepEqual(there.map((file) => `showings/${file}`).sort(), MOVEMENT_NAMES.flatMap((name) => PERSON_IDS.map((person) => fileOf(name, person))).sort());
    isUpToDate(INDEX_FILE, indexFile());
  });

  it('have still pictures, drawn since the movement or the person last changed', () => {
    const drawn: unknown = JSON.parse(fs.readFileSync(path.join(FOLDER, DRAWN_FROM_FILE), 'utf8'));
    const pictures = MOVEMENT_NAMES.flatMap((name) => PERSON_IDS.map((person) => [pictureOf(name, person), drawnFrom(name, person)]));
    assert.deepEqual(drawn, Object.fromEntries(pictures), 'run "npm run figure:pictures"');
    for (const [file] of pictures) assert.ok(fs.existsSync(path.join(FOLDER, String(file))), file);
  });

  for (const name of MOVEMENT_NAMES) it(`are what the tools make now: ${name}`, () => {
    for (const person of PERSON_IDS) isUpToDate(fileOf(name, person), movementFile(name, person));
  });
});

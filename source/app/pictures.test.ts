/** The pictures of a programme are fetched until they are all really on the phone, and no others. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { setImmediate as turn } from 'node:timers/promises';
import { Pictures } from './pictures.ts';

/** A phone with a network that can go, and room that can run out. */
function phone() {
  const held = new Set<string>();
  const asked: string[] = [];
  let again: (() => void)[] = [];
  const state = { online: true, room: Infinity };
  const pictures = new Pictures({
    held: (address) => Promise.resolve(held.has(address)),
    inCharge: () => Promise.resolve(),
    fetch: (address) => {
      asked.push(address);
      if (!state.online) return Promise.reject(new Error('no network'));
      if (held.size < state.room) held.add(address);
      return Promise.resolve();
    },
    anotherChance: () => new Promise((resolve) => again.push(resolve)),
  });
  const chance = async (): Promise<void> => {
    const waiting = again;
    again = [];
    for (const go of waiting) go();
    await turn();
  };
  return { held, asked, state, pictures, chance };
}

describe('the pictures of a programme', () => {
  it('are fetched once, only those missing, and are saved once every one is on the phone', async () => {
    const { held, asked, pictures } = phone();
    held.add('person');
    const saving = pictures.save(['person', 'heel-slide', 'walking']);
    assert.equal(saving.saved, false);
    await saving.whenSaved;
    assert.equal(saving.saved, true);
    assert.deepEqual(asked, ['heel-slide', 'walking']);
    assert.equal(pictures.save(['person', 'heel-slide', 'walking']), saving);
    await turn();
    assert.equal(asked.length, 2);
  });

  it('are not called saved while one is missing, and are tried again when the network is back', async () => {
    const { asked, state, pictures, chance } = phone();
    state.online = false;
    const saving = pictures.save(['heel-slide']);
    await turn();
    assert.equal(saving.saved, false);
    await chance();
    assert.deepEqual([saving.saved, asked.length], [false, 2]);
    state.online = true;
    await chance();
    assert.equal(saving.saved, true);
  });

  it('are not called saved where the phone had no room to keep them', async () => {
    const { state, pictures, chance } = phone();
    state.room = 1;
    const saving = pictures.save(['person', 'heel-slide']);
    await turn();
    assert.equal(saving.saved, false);
    state.room = 2;
    await chance();
    assert.equal(saving.saved, true);
  });

  it('are given up once another person or programme needs others', async () => {
    const { asked, state, pictures, chance } = phone();
    state.online = false;
    const old = pictures.save(['ankle-pumps']);
    await turn();
    state.online = true;
    const now = pictures.save(['walking']);
    await chance();
    assert.deepEqual([old.saved, now.saved], [false, true]);
    assert.deepEqual(asked, ['ankle-pumps', 'walking']);
  });
});

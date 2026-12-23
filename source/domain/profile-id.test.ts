import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isProfileId, makeProfileId } from './profile-id.ts';

const RANDOM = '3f9c2b1e7a604d1c8e5b2f90a1c3d4e6';

describe('profile ids', () => {
  it('are prof_ and 32 hex digits of chance, made from nothing else', () => {
    assert.equal(makeProfileId(RANDOM), `prof_${RANDOM}`);
    assert.ok(isProfileId(`prof_${'0'.repeat(32)}`));
  });

  it('refuse anything else, an id that holds a name or a time among them', () => {
    for (const id of [
      'prof_maa_miw2k7c0_3f9c2b1e',
      `prof_maa${RANDOM.slice(3)}`,
      `prof_${RANDOM.slice(1)}`,
      `prof_${RANDOM}0`,
      `prof_${RANDOM.toUpperCase()}`,
      `prof-${RANDOM}`,
      RANDOM,
      ` prof_${RANDOM}`,
      `prof_${RANDOM}\n`,
      `prof_${RANDOM.slice(1)}~`,
      '',
    ]) {
      assert.equal(isProfileId(id), false, JSON.stringify(id));
    }
    for (const [index, value] of [null, undefined, 42, {}, [`prof_${RANDOM}`]].entries()) {
      assert.equal(isProfileId(value), false, `non-string ${String(index)}`);
    }
    for (const random of ['', '3f9c2b1e', `${RANDOM.slice(1)}X`]) assert.throws(() => makeProfileId(random), RangeError);
  });
});

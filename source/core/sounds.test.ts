import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { soundKey, soundsFor } from './sounds.ts';

describe('the sound of a step', () => {
  const files = { [soundKey('Hold for 3.')]: 'hold.mp3', [soundKey('Lower slowly.')]: 'lower.mp3' };

  it('is the same file wherever the words are the same, however they were typed', () => {
    assert.deepEqual(soundsFor(['Hold for 3.', 'Lower slowly.', 'Hold for 3.'], files), ['hold.mp3', 'lower.mp3', 'hold.mp3']);
    assert.equal(soundKey('\u0958'), soundKey('\u0915\u093C'), 'one letter, typed as one sign or as two');
    assert.match(soundKey(''), /^[0-9a-f]{16}$/u);
  });

  it('is gone once the words change, and with it the sound of all the steps', () => {
    assert.equal(soundsFor(['Hold for 5.', 'Lower slowly.'], files), null);
  });
});

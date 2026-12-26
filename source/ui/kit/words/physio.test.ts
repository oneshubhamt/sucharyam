import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { idText, rangeText } from './physio.ts';

describe('what the physiotherapist reads of an exercise', () => {
  it('says a range as it is measured: which way, and no number below 0', () => {
    assert.equal(rangeText('ankle.flex', [-40, 15]), 'Ankle: 40° plantarflexion to 15° dorsiflexion');
    assert.equal(rangeText('knee.flex', [0, 60]), 'Knee: 0° to 60° flexion');
    assert.equal(rangeText('hip.flex', [-20, 0]), 'Hip: 20° to 0° extension');
    assert.equal(rangeText('hip.flex', [-20, -5]), 'Hip: 20° to 5° extension');
    assert.equal(rangeText('ankle.flex', [5, 20]), 'Ankle: 5° to 20° dorsiflexion');
  });

  it('writes the ids of muscles, things and precautions as words', () => {
    assert.equal(idText(['gluteus-medius', 'soleus']), 'gluteus medius, soleus');
  });
});

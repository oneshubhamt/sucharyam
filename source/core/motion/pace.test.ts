import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { RULES } from '../rules.ts';
import { paceAfter } from './pace.ts';

/** So many seconds of pictures, so many a second. */
const at = (pictures: number, seconds = 2.5): number[] => Array.from({ length: Math.ceil(pictures * seconds) }, () => 1 / pictures);

describe('the pace the figure is drawn at', () => {
  it('says nothing before enough was seen', () => {
    assert.equal(paceAfter('full', []), null);
    assert.equal(paceAfter('full', at(10, RULES.paceSkipSeconds + RULES.paceWatchSeconds / 2)), null);
  });

  it('stays in full on a phone that keeps up, at thirty pictures a second too', () => {
    for (const pictures of [120, 60, 30]) assert.equal(paceAfter('full', at(pictures)), 'full');
  });

  it('goes softer on a slow phone, and still only where softer does not help', () => {
    assert.equal(paceAfter('full', at(15)), 'softer');
    assert.equal(paceAfter('full', at(2)), 'softer');
    assert.equal(paceAfter('softer', at(15)), 'softer');
    assert.equal(paceAfter('softer', at(3)), 'still');
  });

  it('passes over a slow start, and one long wait', () => {
    assert.equal(paceAfter('full', [0.2, 0.2, 0.2, ...at(60)]), 'full');
    assert.equal(paceAfter('full', [...at(60), 0.8]), 'full');
  });
});

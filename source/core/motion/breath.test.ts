/** The belly that rises with a breath. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BELLY, belliesOut } from './person.ts';

const MIDDLE = 100;

describe('a breath', () => {
  it('lifts the front of the belly, most in its middle, and never the back or the chest', () => {
    assert.equal(belliesOut([0, MIDDLE, 12], MIDDLE), 1);
    assert.equal(belliesOut([0, MIDDLE, -8], MIDDLE), 0);
    assert.ok(belliesOut([0, MIDDLE + 25, 12], MIDDLE) * BELLY.rises < 0.01);
    assert.ok(belliesOut([8, MIDDLE, 12], MIDDLE) < 0.7);
  });

  it('has no edge where it begins', () => {
    for (let z = -1; z < 14; z += 0.1) assert.ok(Math.abs(belliesOut([0, MIDDLE, z + 0.1], MIDDLE) - belliesOut([0, MIDDLE, z], MIDDLE)) < 0.04, String(z));
  });
});

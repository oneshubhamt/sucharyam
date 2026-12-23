import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { typedWhole } from './typed.ts';

describe('a number as it was typed', () => {
  it('is read with commas and spaces, and in the digits of each language', () => {
    for (const typed of ['21500', '21,500', ' 21 500 ', '२१५००', '೨೧೫೦೦', '２１５００']) assert.equal(typedWhole(typed), 21_500, typed);
    assert.equal(typedWhole('0'), 0);
  });

  it('is none where it is not a whole number', () => {
    for (const typed of ['', ' ', 'many', '12.5', '-3', '1e3', '1234567890']) assert.equal(typedWhole(typed), null, typed);
  });
});

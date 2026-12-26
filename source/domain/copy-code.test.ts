import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { inGroups, typedCode } from './copy-code.ts';

const CODE = '01234567890123456789';

const inScript = (zero: number): string => Array.from(CODE, (digit) => String.fromCodePoint(zero + Number(digit))).join('');

describe('the code of a saved copy', () => {
  it('is read however it is typed: with spaces, dashes, or the digits of Hindi and Kannada', () => {
    for (const typed of [CODE, inGroups(CODE), ' 0123-4567–8901 2345\u00a06789\n', inScript(0x966), inScript(0xce6)]) assert.equal(typedCode(typed), CODE, typed);
  });

  it('is refused unless it is twenty digits', () => {
    for (const typed of ['', CODE.slice(1), `${CODE}0`, CODE.replace('0', 'O')]) assert.equal(typedCode(typed), null, typed);
  });

  it('is written in groups of four', () => {
    assert.equal(inGroups(CODE), '0123 4567 8901 2345 6789');
    assert.equal(inGroups('12345678'), '1234 5678');
  });
});

/**
 * The code that opens a person's saved copies (SECURITY §4): twenty digits the app makes, one code for each person, kept
 * among their own records so that it can be shown again. The same form opens the researcher's key file.
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { guarded } from './codec.ts';
import { declareRecord } from './kinds.ts';

declare const COPY_CODE: unique symbol;
/** Twenty digits, checked to be so. */
export type CopyCode = string & { readonly [COPY_CODE]: true };

export function isCopyCode(value: unknown): value is CopyCode {
  return typeof value === 'string' && value.length === PRODUCTION_LIMITS.copyCodeDigits && /^[0-9]+$/u.test(value);
}

/** The first digit of each script a code may be typed in: a phone set to Hindi or Kannada may write its own. */
const ZEROS = [0x30, 0x966, 0xce6] as const;

/** The code in what was typed, whatever stands between its groups, or `null` if it is not one. */
export function typedCode(typed: string): CopyCode | null {
  const digits = Array.from(typed.normalize('NFKC').replace(/[\s\u2010-\u2015.,-]+/gu, ''), (sign) => {
    const point = sign.codePointAt(0) ?? 0;
    const zero = ZEROS.find((first) => point >= first && point < first + 10);
    return zero === undefined ? '?' : String(point - zero);
  });
  const code = digits.join('');
  return isCopyCode(code) ? code : null;
}

/** The code in groups of four, as it is written down. */
export const inGroups = (digits: string): string => digits.replace(/\d{4}(?=\d)/gu, '$& ');

export const COPY_CODE_KIND = declareRecord({
  kind: 'copy-code',
  format: FORMAT_LEDGER.kinds['copy-code'],
  fields: { code: guarded(isCopyCode, 'is not a code of twenty digits') },
  longest: { code: '0'.repeat(PRODUCTION_LIMITS.copyCodeDigits) },
  onePer: [],
  sync: { key: 'id', fingerprint: 'fields', shard: 'single', conflict: 'laterWins', tombstones: false, send: 'settle' },
});

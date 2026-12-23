/** Reading a number as it was typed. */

/** The first digit of each script a phone's keyboard may write numbers in, beside the plain ones: Devanagari and Kannada. */
const ZEROS = [0x966, 0xce6] as const;

/** A whole number however it was written ("21,500", "२१५००"), or null if it is not one. */
export function typedWhole(typed: string): number | null {
  const plain = typed
    .normalize('NFKC')
    .replace(/[\s,]/gu, '')
    .replace(/[\u0966-\u096f\u0ce6-\u0cef]/gu, (digit) => String(Math.min(...ZEROS.map((zero) => digit.charCodeAt(0) - zero).filter((value) => value >= 0))));
  return /^\d{1,9}$/u.test(plain) ? Number(plain) : null;
}

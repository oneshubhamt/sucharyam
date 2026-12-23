/** Reading a number as it was typed. */

/** A whole number as people here write it ("21,500", "1,00,000", "२१५००"), or null if it is not one. */
export function typedWhole(typed: string): number | null {
  const plain = typed
    .trim()
    // Devanagari's and Kannada's digits: each script has its own block of 128 characters, laid out alike.
    .replace(/[\u0966-\u096f\u0ce6-\u0cef]/gu, (digit) => String((digit.charCodeAt(0) - 0x966) % 0x80));
  if (!/^\d+(?:[, ]\d{2,3})*$/u.test(plain)) return null;
  const digits = plain.replace(/[, ]/gu, '');
  return digits.length <= 9 ? Number(digits) : null;
}

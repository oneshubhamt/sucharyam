/**
 * Which sound belongs to which words (PLAN §10, "Heard as well as read"). A sound is found by its wording alone, so every
 * exercise with the same step plays the same file, and a step whose words change has no sound until one is made for them.
 */

const OFFSET = 0xcbf29ce484222325n;
const PRIME = 0x100000001b3n;

/** The name of the sound of these words: FNV-1a, 64 bits, letter by letter. That no two wordings share one is tested (`tests/sounds.test.ts`). */
export function soundKey(words: string): string {
  let hash = OFFSET;
  for (const letter of words.normalize('NFC')) hash = BigInt.asUintN(64, (hash ^ BigInt(letter.codePointAt(0) ?? 0)) * PRIME);
  return hash.toString(16).padStart(16, '0');
}

/** The sounds of these lines, in order; null unless every one has its own, since half of the steps are worse than none. */
export function soundsFor(lines: readonly string[], files: Readonly<Record<string, string>>): readonly string[] | null {
  const found = lines.flatMap((line) => files[soundKey(line)] ?? []);
  return found.length === lines.length ? found : null;
}

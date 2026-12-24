/** The glow of the muscles an exercise is for: warm where they work, cool where they are stretched. */

import type { MuscleId } from '../../../domain/muscles.ts';

/** Which muscles work, the hardest (1) and those that help (2), and how much of the full colour helping gets. */
export interface Working {
  readonly muscles: Readonly<Partial<Record<MuscleId, 1 | 2>>>;
  readonly help: number;
  /** They are being stretched, not working: they glow in the other colour. */
  readonly stretched: boolean;
}

/** Marigold: well away from every skin tone. Beside skin, orange or peach would look like bare skin. */
const WARM = '#fbbe2a';
/** And where a muscle only helps, or is only starting: the same yellow, paler, so that it never fades into beige. */
const WARM_PALE = '#fbe08f';
/** A muscle that is stretched is a calm blue instead, darker than the yellow is light, so that nobody mistakes one for the other, however they see colours. */
const COOL = '#4a74e0';
const COOL_PALE = '#8fa8ee';
/** The glow of muscles that work, or are stretched: in full, and paler. */
export const glowOf = ({ stretched }: Working): readonly [full: string, pale: string] => (stretched ? [COOL, COOL_PALE] : [WARM, WARM_PALE]);

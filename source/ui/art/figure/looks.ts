/**
 * How a person is coloured (PLAN §10): clothed, in calm colours. The body is neutral and cool clothes
 * surround it, so the one warm colour on the picture is the muscle at work.
 */

import type { PartId, PersonId } from '../../../domain/figure-person.ts';
import type { MuscleId } from '../../../domain/muscles.ts';

/** Which muscles work, the hardest (1) and those that help (2), and how much of the full colour helping gets. */
export interface Working {
  readonly muscles: Readonly<Partial<Record<MuscleId, 1 | 2>>>;
  readonly help: number;
}

export interface Look {
  /** The parts to draw, back to front, each with its lit and its shaded colour. */
  readonly show: readonly (readonly [part: PartId, light: string, dark: string])[];
  readonly face: HTMLImageElement;
  readonly skin: string;
  /** The colour of the top's edges, and whether it opens at the neck. */
  readonly band: string;
  readonly opens: boolean;
  /** Grey coming in at the temples: how much. */
  readonly greying: number;
  readonly parted: boolean;
}

/** The outline; how wide it is inside the figure and round it, in the same units; and the grey of greying hair. */
export const LINE = '#46352e';
export const INNER_LINE = 0.65;
export const OUTER_LINE = 1.3;
export const GREY = '#8d847c';
/** Marigold: well away from every skin tone. Beside skin, orange or peach would look like bare skin. */
export const WARM = '#fbbe2a';
/** And where a muscle only helps, or is only starting: the same yellow, paler, so that it never fades into beige. */
export const WARM_PALE = '#fbe08f';

const SKIN = '#c8946e';

export function lookOf(id: PersonId, face: HTMLImageElement): Look {
  const older = id.endsWith('older');
  const man = id.startsWith('male');
  return {
    show: [
      ['skin', SKIN, '#b07c5a'],
      ['eyes', '#fbf4ea', '#e6dace'],
      man ? ['shirt', '#7f97ad', '#647c92'] : ['shirt', '#6d9f97', '#54837c'],
      ['trousers', '#aebac2', '#8f9ca6'],
      older ? ['hair', '#a9a29a', '#8b847d'] : ['hair', '#3b302c', '#2a211e'],
    ],
    face,
    skin: SKIN,
    band: man ? '#7089a0' : '#5d9088',
    opens: !man,
    greying: older ? 0 : man ? 0.75 : 0.5,
    parted: !man,
  };
}

/** A colour written `#rrggbb` as red, green and blue from 0 to 1. */
export function colourOf(hex: string): readonly [number, number, number] {
  const part = (at: number): number => Number.parseInt(hex.slice(at, at + 2), 16) / 255;
  return [part(1), part(3), part(5)];
}

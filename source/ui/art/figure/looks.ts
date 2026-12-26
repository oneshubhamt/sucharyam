/**
 * How a person is coloured (PLAN §10): clothed, in calm colours. The body is neutral and cool clothes
 * surround it, so the one warm colour on the picture is the muscle at work;
 * a muscle that is stretched has a colour of its own.
 */

import type { PartId, PersonId } from '../../../domain/figure-person.ts';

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

/** Plain walking shoes: the upper, lit and shaded, and the edge of the sole. */
export const SHOES = { light: '#66707c', dark: '#505a66', sole: '#e6dfd2' } as const;

/** The outline; how wide it is inside the figure and round it, in the same units; and the grey of greying hair. */
export const LINE = '#46352e';
export const INNER_LINE = 0.65;
export const OUTER_LINE = 1.3;
export const GREY = '#c6bfb7';

const SKIN = '#c8946e';

export function lookOf(id: PersonId, face: HTMLImageElement): Look {
  const older = id.endsWith('older');
  const man = id.startsWith('male');
  return {
    show: [
      ['skin', SKIN, '#b07c5a'],
      ['eyes', '#e2d4c5', '#c9b8a8'],
      man ? ['shirt', '#7f97ad', '#647c92'] : ['shirt', '#6d9f97', '#54837c'],
      ['trousers', '#aebac2', '#8f9ca6'],
      older ? (man ? ['hair', '#aaa39c', '#857d77'] : ['hair', '#98918b', '#79716c']) : ['hair', '#3a2f2b', '#271e1b'],
    ],
    face,
    skin: SKIN,
    band: man ? '#7089a0' : '#5d9088',
    opens: !man,
    greying: older ? (man ? 0.6 : 0.45) : 0,
    parted: !man,
  };
}

/** A colour written `#rrggbb` as red, green and blue from 0 to 1. */
export function colourOf(hex: string): readonly [number, number, number] {
  const part = (at: number): number => Number.parseInt(hex.slice(at, at + 2), 16) / 255;
  return [part(1), part(3), part(5)];
}

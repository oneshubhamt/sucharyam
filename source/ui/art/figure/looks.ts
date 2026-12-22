/**
 * How a person is coloured (PLAN §10): clothed, in the calm colours of the simple look, or as the muscle
 * map of the detailed one. The body is neutral and cool clothes surround it, so the one warm colour on the
 * picture is the muscle at work.
 */

import type { PersonId, FigureLook, PartId } from '../../../domain/figure-person.ts';

export type Picture = HTMLCanvasElement | HTMLImageElement | ImageBitmap;

/** Which muscles work, the hardest (1) and those that help (2), and how much of the full colour helping gets. */
export interface Working {
  readonly muscles: Readonly<Partial<Record<string, 1 | 2>>>;
  readonly help: number;
}

export interface Look {
  /** The parts to draw, back to front, each with its lit and its shaded colour. */
  readonly show: readonly (readonly [part: PartId, light: string, dark: string])[];
  readonly face: Picture;
  readonly skin: string;
  readonly line: string;
  /** The outline's width inside the figure and round it, in the same units. */
  readonly inner: number;
  readonly outer: number;
  readonly hardest: string;
  readonly helping: string;
  readonly working: Working;
  /** The colour of the top's edges, and whether it opens at the neck. */
  readonly band?: string;
  readonly opens?: boolean;
  /** Grey coming in at the temples: its colour, and how much. */
  readonly grey?: readonly [string, number];
  readonly parted: boolean;
  /** The detailed look: the drawn map, where the working muscles are on it, its relief, and whether the plain top and shorts are on. */
  readonly map?: { readonly colours: Picture; readonly work: Picture; readonly relief: Picture };
  readonly clothed: boolean;
}

/** Marigold: well away from every skin tone. Beside skin, orange or peach would look like bare skin. */
const MARIGOLD = '#fbbe2a';
/** On the detailed look's pale tissues a deeper colour is needed, and helping muscles are clearer in a lighter one. */
const HARDEST = '#de8a22';
const HELPING = '#edb05a';

export interface LookPictures {
  readonly face: Picture;
  readonly map?: NonNullable<Look['map']>;
}

export function lookOf(id: PersonId, look: FigureLook, pictures: LookPictures, working: Working, clothed: boolean): Look {
  const older = id.endsWith('older');
  const man = id.startsWith('male');
  const { face, map } = pictures;
  if (look === 'detailed' && map !== undefined) {
    return {
      show: [['body', '#dcc3ac', '#bfa48e'], ['eyes', '#fffaf2', '#e6dace'], older ? ['hair', '#b5aca2', '#988e84'] : ['hair', '#7d6c60', '#66574d']],
      face,
      map,
      skin: '#e2cdb8',
      line: '#5e463a',
      inner: 0.75,
      outer: 1.3,
      hardest: HARDEST,
      helping: HELPING,
      working,
      parted: !man,
      clothed,
    };
  }
  return {
    show: [
      ['skin', '#c8946e', '#b07c5a'],
      ['eyes', '#fbf4ea', '#e6dace'],
      man ? ['shirt', '#7f97ad', '#647c92'] : ['shirt', '#6d9f97', '#54837c'],
      ['trousers', '#aebac2', '#8f9ca6'],
      older ? ['hair', '#a9a29a', '#8b847d'] : ['hair', '#3b302c', '#2a211e'],
    ],
    face,
    skin: '#c8946e',
    line: '#46352e',
    inner: 0.65,
    outer: 1.3,
    hardest: MARIGOLD,
    helping: MARIGOLD,
    working,
    band: man ? '#7089a0' : '#5d9088',
    opens: !man,
    ...(older ? {} : { grey: ['#8d847c', man ? 0.75 : 0.5] as const }),
    parted: !man,
    clothed: true,
  };
}

/**
 * An exercise as one of the figure's people does it (PLAN §10): worked out beforehand, with every hand,
 * foot and back on what holds it, so that a phone only has to play it. One small file a person and exercise,
 * in `content/figure/showings/`, written by `npm run figure:movements` and never by hand.
 */

import type { JointId, Side, View } from './figure.ts';

type Point = readonly [number, number, number];

/** The furniture's simple shapes. Lengths are centimetres. */
export type Shape =
  /** Its front (z) tipped down by `tipped` degrees about its middle. */
  | { readonly is: 'box'; readonly at: Point; readonly size: Point; readonly round: number; readonly tipped?: number }
  | { readonly is: 'rod'; readonly from: Point; readonly to: Point; readonly radius: number; readonly end: number }
  /** Plump, and dented where a head lies (`x`, `z`, how deep, how wide). */
  | { readonly is: 'pillow'; readonly at: Point; readonly half: Point; readonly dent: readonly [number, number, number, number] }
  /** A pillow's stitched line, a little inside its edge. */
  | { readonly is: 'seam'; readonly at: Point; readonly half: Point }
  /** A towel rolled up along x, and the spiral that shows at one end of it. */
  | { readonly is: 'roll'; readonly at: Point; readonly half: number; readonly radius: number }
  | { readonly is: 'spiral'; readonly at: Point; readonly half: number; readonly radius: number; readonly end: -1 | 1 };

/** What the furniture keeps the light from: its legs, as sticks with a radius at each end, and one soft rectangle. */
export interface Shades {
  readonly sticks: readonly (readonly [Point, number, Point, number])[];
  readonly pad?: { readonly middle: readonly [number, number]; readonly half: readonly [number, number]; readonly height: number; readonly blur: number };
}

export interface FurniturePiece {
  readonly shape: Shape;
  readonly light: string;
  readonly dark?: string;
  /** Its outline. Without one it is drawn bare, with no shadow on it: a seam, a handle. */
  readonly line?: string;
  /** Drawn only when seen from this side: a wall. */
  readonly faces?: Point;
  /** Gives by so much (cm) under who sits on it: they are drawn over what they press in. */
  readonly gives?: number;
  /** Goes along with the movement: a cloth under a heel. */
  readonly carried?: true;
}

/**
 * A strap that does not give, or a band that does: a flat strip through these places, in order. Each goes along with
 * the part of the body it lies on or is held in, or stays in the room where it is tied to something.
 */
export interface Strap {
  readonly points: readonly {
    readonly on?: `${Side}.${'thigh' | 'shank' | 'foot' | 'hand'}`;
    /** From that part's own joint, in its own directions, as is the way across the strip. */
    readonly at: Point;
    readonly across: Point;
    readonly wide: number;
  }[];
  /** Of a band: how long (cm) it is before it is pulled. */
  readonly slack?: number;
}

/** An arrow beside a part of the body that moves the way it points. */
export interface Cue {
  readonly at: JointId;
  /** Where it starts, from that joint, and where it points. */
  readonly from: Point;
  readonly way: Point;
  /** The seconds it comes and goes in. */
  readonly during: readonly [number, number];
  /** It stays until then once it has come, through the hold. */
  readonly until?: number;
  /** Drawn on the nearer picture. */
  readonly near?: true;
}

/**
 * A muscle that is stretched is seen to be pulled: a line beside it from one joint to the other, pointing both
 * ways, that grows as the pull does, stays through the hold and goes as it eases.
 */
export interface Pull {
  readonly from: JointId;
  readonly to: JointId;
  /** Where its middle is on the way from one to the other: half way unless given. */
  readonly middle?: number;
  /** How far (cm) it is beside them, to the right of the way from one to the other as the picture shows it. */
  readonly beside: number;
  /** The seconds it grows in, stays until, and is gone by. */
  readonly grows: readonly [number, number];
  readonly stays: number;
  readonly gone: number;
}

/** A second, nearer picture, for a movement too small to see in the whole one. */
export interface Nearer {
  readonly at: JointId;
  /** What is in its middle, from that joint as the movement starts, and how many centimetres tall it is. */
  readonly shift: Point;
  readonly tall: number;
  readonly view: View;
  /** Which upper corner it is in, where the right one would hide what moves; in a mirror, the other. */
  readonly corner?: 'left';
  /** The muscle at work, not the movement: then where the leg began is not drawn. */
  readonly shows?: 'muscle';
}

/** How far a picture may be turned and tilted, in degrees. Without `yaw` it turns all the way round. */
export interface Freedom {
  readonly yaw?: readonly [number, number];
  readonly pitch: readonly [number, number];
}

export interface Showing {
  readonly seconds: number;
  /** Moments a second in the track. */
  readonly rate: number;
  /** Its moments, as `readTrack` in `core/motion/showing.ts` reads them. */
  readonly track: string;
  /** How far the breath is in (0 to 1), moment by moment, where the belly is seen to breathe. */
  readonly breath?: readonly number[];
  /** The legs whose muscles warm. */
  readonly works: readonly Side[];
  readonly view: View;
  readonly turns?: Freedom;
  readonly nearer?: Nearer;
  readonly cues: readonly Cue[];
  readonly pull?: Pull;
  /** Shoes are worn. */
  readonly shod?: true;
  /** Seconds of the moments that explain it as still pictures. */
  readonly stills: readonly number[];
  readonly furniture: readonly FurniturePiece[];
  readonly strap?: Strap;
  readonly shades: Shades;
  /** A tiled floor, on which one sees where each foot stands. */
  readonly tiled?: true;
  /** A path underfoot, that goes back this far (cm), and steadily, each time the movement repeats: walking on the spot. */
  readonly goesBack?: number;
  /** The outermost points of the body through the whole movement, which the picture has to hold. */
  readonly bounds: readonly Point[];
  /** Ends the top at this standing height, for sitting and lying. */
  readonly hem: number | null;
  /** Ends one trouser leg at this standing height, where that leg rests on its heel: the bare heel is seen to touch. */
  readonly cuffs?: { readonly side: Side; readonly at: number };
}

/** Whether this is a finished movement: they are only ever written by the figure's tools, so one mark of it is enough. */
export const isShowing = (value: unknown): value is Showing => typeof value === 'object' && value !== null && 'track' in value && typeof value.track === 'string';

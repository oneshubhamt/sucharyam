/** The things an exercise uses, as the app draws them: neutral, and paler than the person, every edge rounded. */

import { aboutX, add, apply, subtract, type Vec } from '../../source/core/motion/space.ts';
import type { FurniturePiece, Shape } from '../../source/domain/figure-showing.ts';

/** A piece, and whether it gives: an arm may lie a little way in a mattress, not in a table. */
export interface Piece extends Omit<FurniturePiece, 'carried'> {
  readonly soft?: true;
}

const LINE = '#94867a';
const WOOD = { light: '#d9c9b1', line: LINE } as const;
const DARK_WOOD = { light: '#cbb89d', line: LINE } as const;
const SEAT = { light: '#e3d9ca', line: LINE } as const;

const box = (at: Vec, size: Vec, round: number): Extract<Shape, { is: 'box' }> => ({ is: 'box', at, size, round });
const rod = (from: Vec, to: Vec, radius: number, end = radius): Shape => ({ is: 'rod', from, to, radius, end });
const ENDS = [-1, 1] as const;

/** A rail with rounded edges: half its width, its thickness, and how round it is. */
export interface Rail {
  readonly half: number;
  readonly thick: number;
  readonly round: number;
}
/** An arm rest for a forearm to lie on; and one narrow enough for a hand to close round its end. */
export const ARM_REST: Rail = { half: 4.2, thick: 3.4, round: 1.6 };
export const HELD_REST: Rail = { half: 3, thick: 4.2, round: 1.5 };

/** How far (cm) a point is from a box with rounded edges; less than nothing inside it. */
export function outsideBox({ at, size, round, tipped = 0 }: Omit<Extract<Shape, { is: 'box' }>, 'is'>, point: Vec): number {
  const from = apply(aboutX(-tipped), subtract(point, at));
  const [x, y, z] = [Math.abs(from[0]) - size[0] / 2 + round, Math.abs(from[1]) - size[1] / 2 + round, Math.abs(from[2]) - size[2] / 2 + round];
  return Math.hypot(Math.max(0, x), Math.max(0, y), Math.max(0, z)) + Math.min(0, Math.max(x, y, z)) - round;
}

export interface ChairSize {
  /** The front edge of the seat (z), how high it is, and how wide and deep. */
  readonly front: number;
  readonly seat: number;
  readonly wide: number;
  readonly deep: number;
  readonly rest: Rail;
  /** How far out the middle of each arm rest is, and how high its top. */
  readonly restOut: number;
  readonly restHigh: number;
  /** Where the level part of the arm rests ends in front (z). On those made to push up from, the end to be held slopes down from there, so long. */
  readonly restFront: number;
  readonly grip?: number;
  /** A plain chair has none of them. */
  readonly plain?: boolean;
}
/** How many degrees the end to be held slopes down, so that a hand that pushes on it need not fold back. */
export const GRIP_SLOPES = 46;
/** Where the front legs stand (z): at the seat's corners, or, where the arm rests are made to push up from, under the end of their level part. */
export const frontLegAt = ({ front, restFront, grip }: Pick<ChairSize, 'front' | 'restFront' | 'grip'>): number => (grip === undefined ? Math.min(front - 3, restFront - 5) : restFront - 5);
/** How far behind the seat the top of a chair's back leans. */
export const BACK_LEANS = 5;

/** A firm chair with a back and arm rests, facing forward. */
export function chair(size: ChairSize): readonly Piece[] {
  const { front, seat, wide, deep, rest, restOut, restHigh, restFront, grip, plain = false } = size;
  const half = wide / 2;
  const behind = (by: number): number => front - by;
  const top = seat + 45;
  const leg = (x: number, foot: number, high: number, head = foot): Piece => ({ shape: rod([x, 0, behind(foot)], [x, high, behind(head)], 1.6, 1.9), ...WOOD });
  const slat = (high: number, back: number, plank: Vec, round: number): Piece => ({ shape: box([0, high, behind(deep + back)], plank, round), ...WOOD });
  /** A length of arm rest, from here to there along its own slope from where it is highest. */
  const restFrom = (x: number, slope: number, from: number, to: number): Piece => {
    const middle = apply(aboutX(slope), [0, -rest.thick / 2, (from + to) / 2]);
    const shape = box(add([x * restOut, restHigh, restFront], middle), [rest.half * 2, rest.thick, to - from], rest.round);
    return { shape: slope === 0 ? shape : { ...shape, tipped: slope }, ...SEAT };
  };
  const restLong = restFront - behind(deep + 4);
  return [
    ...(plain ? [] : ENDS).flatMap((x) => [restFrom(x, 0, -restLong, 0), ...(grip === undefined ? [] : [restFrom(x, GRIP_SLOPES, -0.6, grip)])]),
    ...ENDS.map((x) => leg(x * (half - 3), front - frontLegAt(size), plain ? seat - 2 : restHigh - rest.thick + 0.8)),
    ...ENDS.map((x) => leg(x * (half - 3), deep - 1, top - 3, deep + BACK_LEANS)),
    { shape: box([0, seat - 5.5, behind(deep / 2)], [wide - 4, 5, deep - 5], 1.2), ...WOOD },
    // From the front legs to the back ones, one rail holding the seat and one below it.
    ...ENDS.flatMap((x) => [[seat - 5.5, 1.7], [seat * 0.38, 1.1]].map(([high = 0, thick = 0]): Piece => ({ shape: rod([x * (half - 3), high, frontLegAt(size)], [x * (half - 3), high, behind(deep - 1 + (BACK_LEANS + 1) * (high / (top - 3)))], thick), ...WOOD }))),
    { shape: box([0, seat - 1.8, behind(deep / 2)], [wide, 4.4, deep], 2), ...SEAT },
    slat(top, BACK_LEANS, [wide + 1, 6.5, 3], 1.4),
    slat(seat + 26, 2.8, [wide - 7, 4.5, 2], 0.9),
    slat(seat + 13, 1.4, [wide - 7, 4.5, 2], 0.9),
  ];
}

/** A firm, flat cushion that raises a seat; `at` is the middle of its top. */
export const cushion = ([x, top, z]: Vec, wide: number, thick: number, deep: number): Piece => ({
  shape: box([x, top - thick / 2, z], [wide, thick, deep], 2.2),
  light: '#b9a7a0',
  line: LINE,
  soft: true,
});

/** A wall and its skirting, behind the person (1) or in front (-1), seen only from the side the person is on. */
export const wall = (z: number, faces: 1 | -1 = 1, wide = 120, tall = 148): readonly Piece[] => [
  { shape: box([0, tall / 2, z - 1.5 * faces], [wide, tall, 3], 0.4), light: '#e9e2d6', dark: '#e4dccf', line: '#d8cfc1', faces: [0, 0, faces] },
  { shape: box([0, 4, z + 0.4 * faces], [wide, 8, 1.2], 0.3), light: '#ddd4c6', dark: '#d8cebf', line: '#d0c6b7', faces: [0, 0, faces] },
];

/** A firm bed, its head behind (or, `sideways`, to the right); `middle` is the middle of its top, `long` and `wide` its size. */
export function bed([x, top, z]: Vec, long: number, wide: number, sideways: boolean): readonly Piece[] {
  const lengthwise = (along: number, y: number, across: number): Vec => (sideways ? [along, y, across] : [across, y, along]);
  const place = (along: number, y: number, across: number): Vec => {
    const [dx, , dz] = lengthwise(along, y, across);
    return [x + dx, y, z + dz];
  };
  const thick = 14;
  const leg = (end: number, side: number): Piece => {
    const [along, across] = [end * (long / 2 - 7), side * (wide / 2 - 6)];
    return { shape: rod(place(along, 0, across), place(along, top - thick - 5, across), 2.4, 2.8), ...DARK_WOOD };
  };
  return [
    ...ENDS.flatMap((end) => ENDS.map((side) => leg(end, side))),
    { shape: box(place(0, top - thick - 4, 0), lengthwise(long + 2, 7, wide + 1), 1.8), ...DARK_WOOD },
    { shape: box(place(-(long / 2 + 2.4), top - 8, 0), lengthwise(3.6, 54, wide + 1), 1.7), ...DARK_WOOD },
    { shape: box(place(0, top - thick / 2, 0), lengthwise(long, thick, wide), 4.5), light: '#c3cec4', line: '#8b998f', soft: true },
  ];
}

/** A plump pillow, dented where the head lies, and the stitched line that shows it is a pillow from above too. */
export const pillow = (at: Vec, half: Vec, dent: Extract<Shape, { is: 'pillow' }>['dent']): readonly Piece[] => [
  { shape: { is: 'pillow', at, half, dent }, light: '#f4f0e8', line: LINE, soft: true },
  { shape: { is: 'seam', at, half }, light: '#c9bfae' },
];

/** A towel rolled up across the bed, its spiral showing at each end. */
export const towel = (at: Vec, half: number, radius: number): readonly Piece[] => [
  { shape: { is: 'roll', at, half, radius }, light: '#b79bab', line: '#75606c', soft: true },
  ...ENDS.map((end): Piece => ({ shape: { is: 'spiral', at, half, radius, end }, light: '#8d7381' })),
];

/** A smooth cloth, so wide, to slide under a heel or a foot. */
export const cloth = (at: Vec, wide: number, long: number): Piece => ({ shape: box(at, [wide, 0.9, long], 0.44), light: '#b7c4d6', line: '#7f8da0' });

/** How far (cm) a counter's top reaches out over its cupboards: room for the toes of a foot a step ahead. */
const OVERHANG = 10;
/** A kitchen counter the person faces, its front edge at `front`. */
export function counter(front: number, top: number): readonly Piece[] {
  const [wide, deep] = [124, 48];
  const [under, inner] = [front + OVERHANG, deep - OVERHANG];
  const door = (side: -1 | 1): readonly Piece[] => {
    const x = side * (wide / 4 - 0.5);
    const handle = x - side * (wide / 4 - 6);
    return [
      { shape: box([x, top / 2 + 1, under + 3.2], [wide / 2 - 5, top - 20, 1.4], 0.6), light: '#e0d6c6', line: '#b9ab99' },
      { shape: rod([handle, top - 26, under + 1.7], [handle, top - 14, under + 1.7], 0.7), light: '#a4968a' },
    ];
  };
  return [
    { shape: box([0, (top - 4) / 2 + 3.5, under + inner / 2 + 3], [wide - 4, top - 11, inner - 4], 1), light: '#d8cdbb', line: LINE },
    { shape: box([0, 4, under + inner / 2 + 7], [wide - 8, 8, inner - 10], 0.5), light: '#b7aa98', line: LINE },
    ...ENDS.flatMap(door),
    { shape: box([0, top - 2, front + deep / 2], [wide, 4, deep + 2], 1.4), light: '#c3b49c', line: LINE },
  ];
}

/** Half as thick as a heavy table's leg is wide. */
export const TABLE_LEG = 4;
/** A heavy table the person faces, its front edge at `front`, one of its front legs straight ahead of `x`. */
export function table(front: number, top: number, x: number): readonly Piece[] {
  const [wide, deep] = [130, 70];
  const [near, far] = [x, x + wide - 16];
  const middle = (near + far) / 2;
  const ends = [front + 7, front + deep - 7];
  return [
    ...[near, far].flatMap((leg) => ends.map((z): Piece => ({ shape: box([leg, (top - 4) / 2, z], [TABLE_LEG * 2, top - 4, TABLE_LEG * 2], 1), ...DARK_WOOD }))),
    ...ends.map((z): Piece => ({ shape: box([middle, top - 10, z], [far - near, 13, 2.8], 0.6), ...WOOD })),
    { shape: box([middle, top - 2, front + deep / 2], [wide, 4, deep], 1.4), light: '#c3b49c', line: LINE },
  ];
}

/** How thick (its radius, cm) a hand rail is. */
export const RAIL_THICK = 1.9;
/** One firm step, the middle of its front edge there (x, z), as high as that. */
export const step = ([x, front]: readonly [x: number, z: number], high: number, wide: number, deep: number): readonly Piece[] => [
  { shape: box([x, (high - 2.4) / 2, front + deep / 2 + 1], [wide - 2, high - 2.4, deep - 2], 0.6), ...DARK_WOOD },
  { shape: box([x, high - 1.2, front + deep / 2], [wide, 2.4, deep], 0.8), light: '#c3b49c', line: LINE },
];
/** A rail so high along one side, on two posts fixed to the floor, from here to there (z). */
export const handRail = (x: number, high: number, from: number, to: number): readonly Piece[] => [
  ...[from + 5, to - 5].flatMap((z): readonly Piece[] => [
    { shape: rod([x, 0, z], [x, high, z], 1.5), ...WOOD },
    { shape: rod([x, 0, z], [x, 1, z], 4.4, 3.6), ...DARK_WOOD },
  ]),
  { shape: rod([x, high, from], [x, high, to], RAIL_THICK), ...DARK_WOOD },
];

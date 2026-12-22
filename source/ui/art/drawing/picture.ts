/**
 * The simple drawing as data (PLAN §10): from the figure at a moment, seen from somewhere, the shapes to
 * draw, back to front. Pure: the browser's part, `simple-drawing.ts`, only puts these on the page.
 *
 * A part of the body is drawn as one: its outline first, then its colours over it, so no line crosses it
 * where a sleeve meets an arm or a thigh meets a shin.
 */

import type { Eye } from '../../../core/motion/camera.ts';
import type { Frame } from '../../../core/motion/skeleton.ts';
import { outward } from '../../../core/motion/skeleton.ts';
import { aboutX, add, apply, reversed, compose, type Turn, type Vec } from '../../../core/motion/space.ts';
import { EFFORTS, SIDES, type BodyId, type Effort, type Side } from '../../../domain/figure.ts';
import { MUSCLE_IDS } from '../../../domain/muscles.ts';
import type { Highlights } from '../view.ts';
import { FLESH } from './flesh.ts';
import { MUSCLE_AREAS, type Surface } from './muscle-areas.ts';
import { areaOf, edgesOf, fill, hullOf, pathOf, project, rounded, shadeOf, stationsOf, stationAt, straightPath, tubePath, wrapped, type Area, type Bone, type Outline, type Point, type Section, type Station, type TubeShape } from './tube.ts';

export type Tone = 'line' | 'skin' | 'shirt' | 'trousers' | 'hair' | 'shade' | 'face' | 'smile' | 'wood' | 'wood-side' | Effort;

export interface Mark {
  readonly id: string;
  readonly tone: Tone;
  readonly path: string;
}

export interface Part {
  readonly id: string;
  readonly marks: readonly Mark[];
}

/** From the viewer's upper left, a little in front. */
const LIGHT: Point = [-0.55, -0.5, 0.66];

const FOOT_ROUND = 3;
const STEP = 0.25;

interface Shapes {
  readonly trunk: TubeShape;
  readonly shirt: TubeShape;
  readonly leg: TubeShape;
  readonly trousers: TubeShape;
  readonly arm: TubeShape;
  readonly sleeve: TubeShape;
  readonly foot: TubeShape;
  readonly head: TubeShape;
  readonly hair: TubeShape;
  readonly thumb: TubeShape;
  readonly bun: TubeShape;
}

const tube = (sections: readonly Section[], round: number, start = 0, end = 0): TubeShape => ({ sections: rounded(fill(sections, STEP), start, end), round });

function shapesOf(id: BodyId): Shapes {
  const flesh = FLESH[id];
  return {
    trunk: tube(flesh.trunk, 5, 0.1),
    shirt: tube(flesh.shirt, 5),
    leg: tube(flesh.leg, 4.5, 0.2),
    trousers: tube(flesh.trousers, 4.5, 0.2),
    arm: tube(flesh.arm, 3, 0.15, 0.1),
    sleeve: tube(flesh.sleeve, 3, 0.05),
    foot: tube(flesh.foot, FOOT_ROUND, 0.08, 0.07),
    head: tube(flesh.head, 1, 0.05),
    hair: tube(flesh.hair, 1, 0.05),
    thumb: tube([[0, 1.2, 1.2, 1.2], [1, 1, 1, 1]], 1, 0.2, 0.2),
    bun: tube([[0, 1.5, 1.5, 1.5], [0.25, 3.4, 3.4, 3.4], [0.5, 4, 4, 4], [0.75, 3.4, 3.4, 3.4], [1, 1.5, 1.5, 1.5]], 1),
  };
}

const SHAPES: Readonly<Record<BodyId, Shapes>> = { female: shapesOf('female'), male: shapesOf('male') };

/** The hair: all of the crown, and round the back to the temples. */
const HAIR: Area = [
  [-0.1, -145, -35],
  [0.15, -168, -12],
  [0.4, -178, -2],
  [0.52, -186, 6],
  [0.62, -202, 22],
  [0.7, -226, 46],
  [0.76, -262, 82],
  [0.79, -269, 89],
  [1.1, -269, 89],
];

const joined = (outlines: readonly Outline[]): string => outlines.map((outline) => pathOf(outline)).join('');

/** A tube and how it is coloured. */
function dress(id: string, tone: Tone, stations: readonly Station[]): readonly Mark[] {
  return [
    { id, tone, path: tubePath(stations) },
    { id: `${id}-shade`, tone: 'shade', path: joined(shadeOf(stations, LIGHT)) },
  ];
}

/** A muscle's area for the other side of the trunk. */
const mirrored = (area: Area): Area => area.map(([at, from, to]) => [at, 180 - to, 180 - from]);

/** The muscles at work on a surface: one shape for each effort, the hardest on top. */
function muscleMarks(highlights: Highlights, on: Surface, stations: readonly Station[]): readonly Mark[] {
  const reach = [stations[0]?.at ?? 0, stations.at(-1)?.at ?? 0] as const;
  return reversed(EFFORTS).map((effort): Mark => {
    const areas = MUSCLE_IDS.filter((id) => highlights[id] === effort)
      .flatMap((id) => MUSCLE_AREAS[id])
      .filter((muscle) => muscle.on === on)
      .flatMap(({ area }) => (on === 'trunk' ? [area, mirrored(area)] : [area]));
    return { id: effort, tone: effort, path: areas.map((area) => joined(areaOf(within(stations, area, reach), area))).join('') };
  });
}

/** Ovals close enough together along an area to draw its ends well. */
function within(stations: readonly Station[], area: Area, [least, most]: readonly [number, number]): readonly Station[] {
  const [from, to] = [Math.max(least, area[0]?.[0] ?? 0), Math.min(most, area.at(-1)?.[0] ?? 0)];
  const pieces = 6;
  return Array.from({ length: pieces + 1 }, (_, piece) => stationAt(stations, from + ((to - from) * piece) / pieces));
}

const bone = (from: Vec, to: Vec, turn: Turn): Bone => ({ from, to, turn });

function headMarks(frame: Frame, eye: Eye, shapes: Shapes): { readonly behind: readonly Mark[]; readonly before: readonly Mark[] } {
  const { at, turn } = frame.trunk;
  const size = frame.body.head;
  const place = (x: number, y: number, z: number): Vec => add(at.skull, apply(turn.head, [x, y * size, z]));
  const bones = [bone(at.skull, place(0, 1, 0), turn.head)];
  const head = stationsOf(shapes.head, bones, eye, 1);
  const hair = stationsOf(shapes.hair, bones, eye, 1);
  const faces = (x: number, z: number): number => project(eye, apply(turn.head, [x, 0, z]))[2];
  const oval = (x: number, y: number, z: number, across: Vec, tall: number): string => {
    const [cx, cy] = project(eye, place(x, y, z));
    const [ax, ay] = project(eye, apply(turn.head, across));
    const [ux, uy] = project(eye, apply(turn.head, [0, tall, 0]));
    return pathOf([0, 1, 2, 3, 4, 5, 6, 7].map((step): readonly [number, number] => {
      const angle = (step * Math.PI) / 4;
      return [cx + Math.cos(angle) * ax + Math.sin(angle) * ux, cy + Math.cos(angle) * ay + Math.sin(angle) * uy];
    }));
  };
  const eyes = [1, -1].map((side) => (faces(side * 0.3, 0.95) > 0.12 ? oval(side * 3.2, 0.33, 8.6, [0.72, 0, -0.24 * side], 0.95) : '')).join('');
  const mouth = faces(0, 1) > 0.25 ? pathOf([-1.7, -0.9, 0, 0.9, 1.7].map((x): readonly [number, number] => {
    const [px, py] = project(eye, place(x, 0.075 + 0.012 * x * x, 8.9 - 0.12 * x * x));
    return [px, py];
  }), false) : '';
  const ears = [1, -1].map((side) => (faces(side, 0) > 0.2 ? oval(side * 7.9, 0.27, -0.6, [0, 0, 1.5], 2.3) : '')).join('');
  const bunMarks: readonly Mark[] = frame.body.id === 'female' ? dress('bun', 'hair', stationsOf(shapes.bun, [bone(place(0, 0.45, -10.4), place(0, 0.92, -10.4), turn.head)], eye, 1)) : [];
  const bunBehind = faces(0, 1) > -0.1;
  const hairPath = joined(areaOf(hair, HAIR));
  const outline = tubePath(head) + hairPath;
  const line: Mark = { id: 'bun-line', tone: 'line', path: bunMarks[0]?.path ?? '' };
  const bun = bunMarks.length === 0 ? [] : [line, ...bunMarks];
  return {
    behind: bunBehind ? bun : [],
    before: [
      { id: 'head-line', tone: 'line', path: outline },
      ...dress('head', 'skin', head),
      { id: 'ears', tone: 'skin', path: ears },
      { id: 'hair', tone: 'hair', path: hairPath },
      { id: 'eyes', tone: 'face', path: eyes },
      { id: 'mouth', tone: 'smile', path: mouth },
      ...(bunBehind ? [] : bun),
    ],
  };
}

function legMarks(frame: Frame, side: Side, eye: Eye, shapes: Shapes, highlights: Highlights): readonly Mark[] {
  const { at, turn } = frame.legs[side];
  const outer = outward(side);
  const bones = [bone(at.hip, at.knee, turn.thigh), bone(at.knee, at.ankle, turn.shank)];
  const leg = stationsOf(shapes.leg, bones, eye, outer);
  const trousers = stationsOf(shapes.trousers, bones, eye, outer);
  const { ankleHeight, foot: long } = frame.body;
  const sole = (z: number): Vec => add(at.ankle, apply(turn.foot, [0, 2.2 - ankleHeight, z]));
  const foot = wrapped(stationsOf(shapes.foot, [bone(sole(-0.17 * long), sole(0.77 * long), compose(turn.foot, aboutX(-90)))], eye, outer));
  return [
    { id: 'line', tone: 'line', path: tubePath(leg) + pathOf(foot) + tubePath(trousers) },
    { id: 'foot', tone: 'skin', path: pathOf(foot) },
    ...dress('leg', 'skin', leg),
    ...dress('trousers', 'trousers', trousers),
    ...muscleMarks(highlights, 'leg', [...trousers, ...leg.filter((station) => station.at > (trousers.at(-1)?.at ?? 0))]),
  ];
}

interface ArmStations {
  readonly arm: readonly Station[];
  readonly sleeve: readonly Station[];
  readonly thumb: readonly Station[];
}

function armStations(frame: Frame, side: Side, eye: Eye, shapes: Shapes): ArmStations {
  const { at, turn } = frame.arms[side];
  const outer = outward(side);
  const { hand } = frame.body;
  const inHand = (y: number, z: number): Vec => add(at.wrist, apply(turn.hand, [0, -y * hand, z * hand]));
  const bones = [bone(at.shoulder, at.elbow, turn.upperArm), bone(at.elbow, at.wrist, turn.forearm), bone(at.wrist, inHand(1, 0), turn.hand)];
  return {
    arm: stationsOf(shapes.arm, bones, eye, outer),
    sleeve: stationsOf(shapes.sleeve, bones, eye, outer),
    thumb: stationsOf(shapes.thumb, [bone(inHand(0.12, 0.14), inHand(0.5, 0.3), turn.hand)], eye, outer),
  };
}

function armMarks({ arm, sleeve, thumb }: ArmStations, highlights: Highlights): readonly Mark[] {
  const bare = arm.filter(({ at }) => at >= 0.5);
  const lower = sleeve.filter(({ at }) => at >= 0.35);
  return [
    { id: 'line', tone: 'line', path: tubePath(bare) + tubePath(thumb) + tubePath(lower, true) },
    ...dress('thumb', 'skin', thumb),
    ...dress('arm', 'skin', bare),
    ...dress('sleeve', 'shirt', sleeve),
    ...muscleMarks(highlights, 'arm', [...sleeve, ...arm.filter((station) => station.at > (sleeve.at(-1)?.at ?? 0))]),
  ];
}

function trunkMarks(frame: Frame, eye: Eye, shapes: Shapes, highlights: Highlights, sleeves: readonly (readonly Station[])[]): readonly Mark[] {
  const { at, turn } = frame.trunk;
  const bones = [
    bone(at.pelvis, at.waist, turn.pelvis),
    bone(at.waist, at.ribs, turn.waist),
    bone(at.ribs, at.neck, turn.chest),
    bone(at.neck, at.skull, turn.neck),
  ];
  const trunk = stationsOf(shapes.trunk, bones, eye, 1);
  const shirt = stationsOf(shapes.shirt, bones, eye, 1);
  const hips = trunk.filter((station) => station.at <= 0.5);
  const neck = trunk.filter((station) => station.at >= 2.8);
  const caps = sleeves.map((sleeve) => tubePath(sleeve.filter((station) => station.at <= 0.5)));
  const head = headMarks(frame, eye, shapes);
  const [one, other] = edgesOf(hips.filter((station) => station.at >= -0.36));
  return [
    ...head.behind,
    { id: 'line', tone: 'line', path: pathOf(one, false) + pathOf(other, false) + tubePath(shirt) + caps.join('') + tubePath(neck) },
    ...dress('hips', 'trousers', hips),
    ...dress('neck', 'skin', neck),
    { id: 'caps', tone: 'shirt', path: caps.join('') },
    ...dress('shirt', 'shirt', shirt),
    ...muscleMarks(highlights, 'trunk', [...hips.filter((station) => station.at < (shirt[0]?.at ?? 0)), ...shirt, ...neck.filter((station) => station.at > (shirt.at(-1)?.at ?? 0))]),
    ...head.before,
  ];
}

/** A box of wood: its edges' corners, seen from anywhere, with the faces turned from the light darker. */
function box(id: string, eye: Eye, min: Vec, max: Vec): readonly Mark[] {
  const corner = (x: number, y: number, z: number): readonly [number, number] => {
    const [px, py] = project(eye, [x === 0 ? min[0] : max[0], y === 0 ? min[1] : max[1], z === 0 ? min[2] : max[2]]);
    return [px, py];
  };
  const all = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => corner(x, y, z))));
  const top = eye.toward[1] > 0 ? straightPath(hullOf([corner(0, 1, 0), corner(1, 1, 0), corner(1, 1, 1), corner(0, 1, 1)])) : '';
  const whole = straightPath(hullOf(all));
  return [
    { id: `${id}-line`, tone: 'line', path: whole },
    { id: `${id}-sides`, tone: 'wood-side', path: whole },
    { id: `${id}-top`, tone: 'wood', path: top },
  ];
}

/** Where a chair stands under a figure sitting on it. */
export interface Seat {
  /** The middle of the seat, its height, and how far it reaches. */
  readonly at: Vec;
  readonly halfWide: number;
  readonly behind: number;
  readonly ahead: number;
}

/** A chair fitted to a figure as it sits: the seat meets the underside of the thighs. */
export function seatFor(frame: Frame): Seat {
  const { hip, knee } = frame.legs.left.at;
  const [, , , under] = FLESH[frame.body.id].trousers[0] ?? [0, 0, 0, 0];
  const middle = frame.trunk.at.pelvis;
  const slope = (hip[1] + knee[1]) / 2;
  return { at: [middle[0], Math.min(hip[1], slope) - under + 0.6, middle[2]], halfWide: frame.body.hipHalf + 13, behind: 15, ahead: (knee[2] - hip[2]) * 0.62 };
}

function chairMarks(seat: Seat, eye: Eye): readonly Mark[] {
  const [x, y, z] = seat.at;
  const { halfWide: w, behind, ahead } = seat;
  const leg = (id: string, lx: number, lz: number, top: number): readonly Mark[] => box(id, eye, [x + lx - 1.6, 0, z + lz - 1.6], [x + lx + 1.6, top, z + lz + 1.6]);
  const nearSide = eye.toward[0] > 0 ? 1 : -1;
  const [far, near] = [-nearSide * (w - 2), nearSide * (w - 2)];
  const backrest = [...leg('post-far', far, -behind + 1.6, y + 38), ...box('rest', eye, [x - w, y + 22, z - behind + 0.4], [x + w, y + 38, z - behind + 2.8]), ...leg('post-near', near, -behind + 1.6, y + 22)];
  const front = [...leg('leg-far', far, ahead - 2, y - 2), ...leg('leg-near', near, ahead - 2, y - 2)];
  const slab = box('seat', eye, [x - w, y - 3, z - behind], [x + w, y, z + ahead]);
  return eye.toward[2] > 0 ? [...backrest, ...front, ...slab] : [...front, ...slab, ...backrest];
}

export interface Scene {
  readonly frame: Frame;
  readonly eye: Eye;
  readonly highlights?: Highlights;
  readonly seats?: readonly Seat[];
}

/** The part of the picture some pictures fill: left, top, width and height, in the paths' tenths of a centimetre. */
export function reachOf(pictures: readonly (readonly Part[])[], margin = 40): readonly [left: number, top: number, width: number, height: number] {
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const parts of pictures) {
    for (const { path } of parts.flatMap(({ marks }) => marks)) {
      let [x, y] = [0, 0];
      for (const [, step, numbers = ''] of path.matchAll(/([MLQc])([-\d ]*)/gu)) {
        const pairs = [...numbers.matchAll(/(-?\d+) (-?\d+)/gu)].map(([, across, down]): readonly [number, number] => (step === 'c' ? [x + Number(across), y + Number(down)] : [Number(across), Number(down)]));
        for (const [across, down] of pairs) {
          [left, right] = [Math.min(left, across), Math.max(right, across)];
          [top, bottom] = [Math.min(top, down), Math.max(bottom, down)];
        }
        [x, y] = pairs.at(-1) ?? [x, y];
      }
    }
  }
  return [left - margin, top - margin, right - left + 2 * margin, bottom - top + 2 * margin];
}

/** Everything to draw, back to front. */
export function pictureOf({ frame, eye, seats = [], highlights = {} }: Scene): readonly Part[] {
  const shapes = SHAPES[frame.body.id];
  const near = (at: Vec): number => project(eye, at)[2];
  const nearest = near(frame.legs.left.at.hip) + near(frame.legs.left.at.knee) > near(frame.legs.right.at.hip) + near(frame.legs.right.at.knee) ? 'left' : 'right';
  const legs = nearest === 'left' ? (['right', 'left'] as const) : (['left', 'right'] as const);
  const chestNear = near(frame.trunk.at.ribs);
  const arms = SIDES.map((side) => ({ side, by: (near(frame.arms[side].at.elbow) + near(frame.arms[side].at.wrist) + near(frame.arms[side].at.shoulder)) / 3 - chestNear + 4 })).sort((a, b) => a.by - b.by);
  const stations = { left: armStations(frame, 'left', eye, shapes), right: armStations(frame, 'right', eye, shapes) };
  const arm = (side: Side): Part => ({ id: `arm-${side}`, marks: armMarks(stations[side], highlights) });
  const chair: readonly Part[] = seats.map((seat, index) => ({ id: `chair-${String(index)}`, marks: chairMarks(seat, eye) }));
  const inFront = eye.toward[2] >= 0;
  return [
    ...(inFront ? chair : []),
    ...arms.filter(({ by }) => by < 0).map(({ side }) => arm(side)),
    ...legs.map((side): Part => ({ id: `leg-${side}`, marks: legMarks(frame, side, eye, shapes, highlights) })),
    { id: 'trunk', marks: trunkMarks(frame, eye, shapes, highlights, [stations.left.sleeve, stations.right.sleeve]) },
    ...arms.filter(({ by }) => by >= 0).map(({ side }) => arm(side)),
    ...(inFront ? [] : chair),
  ];
}


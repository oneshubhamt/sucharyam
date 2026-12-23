/** Furniture fitted to the person who uses it: every size and place comes from where their own surface is. */

import type { Contact, Furniture, Patch } from '../../content/movements/movement.ts';
import { RELAXED, posePerson, type Person } from '../../source/core/motion/person.ts';
import { outward } from '../../source/core/motion/skeleton.ts';
import { NONE, add, clamp, type Vec } from '../../source/core/motion/space.ts';
import type { Shades } from '../../source/domain/figure-showing.ts';
import type { Side } from '../../source/domain/figure.ts';
import { bodyPoints } from './body-points.ts';
import { ARM_REST, BACK_LEANS, bed, blanket, chair, cloth, counter, pillow, towel, wall, type Piece } from './furniture.ts';
import { skinOf } from './patches.ts';
import { placeFigure } from './pose.ts';
import { holdsOf, settle, type Settled } from './settle.ts';
import { clearance, level, type Support, type Supports } from './supports.ts';
import type { WholeKey } from './timeline.ts';
import { widthsAt } from './widths.ts';

export interface Fitted {
  readonly supports: Supports;
  readonly pieces: readonly Piece[];
  /** Goes along under a part of the body. */
  readonly carried?: { readonly piece: Piece; readonly under: Patch };
  readonly shades: Shades;
  /** About where the hips are as the movement starts, before the body is settled. */
  readonly start: Vec;
}

/** What is fitted to: a person, and the movement as it is written, with every angle of its key poses. */
export interface Fitting {
  readonly person: Person;
  readonly contacts: readonly Contact[];
  readonly keys: readonly [WholeKey, ...WholeKey[]];
}

const without = (contacts: readonly Contact[], ...left: readonly string[]): readonly Contact[] => contacts.filter((contact) => !left.includes(contact.do) && !('on' in contact && left.includes(contact.on)));

/** How high beds are, in centimetres. */
const BED = 42;

function fitBed({ person, contacts, keys: [first] }: Fitting, { lying, towelUnder, clothUnder }: Extract<Furniture, { is: 'bed' }>): Fitted {
  const skin = skinOf(person);
  const sideways = lying === 'on the right side';
  const start: Vec = [0, BED + 10, 0];
  const settled = (supports: Supports, held: readonly Contact[]): Settled => settle({ skin, supports, contacts: held }, { pose: first.pose, root: start, holds: holdsOf({}) });

  // The pillow is as thick as the head is high once the back lies down, and a little more, for the head to sink in.
  const flat = settled({ bed: { top: level(BED) } }, without(contacts, 'pillow', 'towel', 'arm', 'hand'));
  const [x, y, z] = skin.points(flat.frame, sideways ? 'head.right' : 'head.back', RELAXED).reduce((lowest, point) => (point[1] < lowest[1] ? point : lowest));
  const head = Math.max(BED + 5, y + 2.6);
  const half = (head - BED + 1.2) / 2;
  const supports: Supports = { bed: { top: level(BED) }, pillow: { top: level(head) } };

  const [long, wide] = [person.body.height + 54, 92];
  const middle: Vec = sideways ? [12 - person.body.height * 0.04, BED, 2] : [0, BED, 14 + person.body.height * 0.02];
  const pieces = [
    ...bed(middle, long, wide, sideways),
    ...(sideways ? pillow([x - 11, BED + half - 0.6, z - 10], [20, half, 24], [x, z, 1.6, 13]) : pillow([0, BED + half - 0.6, z - 1], [31, half, 20], [0, z, 1.6, 12])),
  ];
  const shades: Shades = {
    sticks: [],
    pad: { middle: [middle[0], middle[2]], half: sideways ? [long / 2, wide / 2] : [wide / 2, long / 2], height: BED - 14, blur: 16 },
  };
  const fitted = { supports, pieces, shades, start, ...(clothUnder && { carried: { piece: cloth([0, BED + 0.2, 0]), under: `${clothUnder}.heel` as const } }) };
  if (towelUnder === undefined) return fitted;

  const about = placeFigure(person.body, first.pose, start).legs[towelUnder].at.knee[2];
  const rolled = fitTowel(towelUnder, about, (support) => settled({ ...supports, towel: support }, without(contacts, 'arm', 'hand')));
  return { ...fitted, supports: { ...supports, towel: rolled.support }, pieces: [...pieces, ...rolled.pieces] };
}

/** A towel is rolled as thick as it takes for the knee on it to start bent about so many degrees, within reason. */
const TOWEL_BENDS = 38;
const TOWEL_RADIUS = [4.5, 8] as const;
function fitTowel(side: Side, about: number, settled: (towel: Support) => Settled): { readonly support: Support; readonly pieces: readonly Piece[] } {
  const rolled = (middle: number, radius: number): Support => ({
    top: (_, z) => (Math.abs(z - middle) > radius ? null : BED + radius + Math.sqrt(radius ** 2 - (z - middle) ** 2) - 0.4),
  });
  let [x, z, radius] = [0, about, 6];
  for (let i = 0; i < 9; i += 1) {
    const { frame, pose } = settled(rolled(z, radius));
    const { knee } = frame.legs[side].at;
    [x, z] = [knee[0], knee[2] - 1];
    radius = clamp(radius + (TOWEL_BENDS - pose[`${side}.knee.flex`]) * 0.09, ...TOWEL_RADIUS);
  }
  return { support: rolled(z, radius), pieces: towel([x + outward(side) * 2, BED + radius - 0.4, z], 20, radius) };
}

const FLOOR: Support = { top: level(0) };
const FEET_FLAT: readonly Contact[] = [{ do: 'feet' }, { do: 'plant', side: 'left', on: 'floor' }, { do: 'plant', side: 'right', on: 'floor' }];

function fitChair({ person, contacts, keys }: Fitting, { raised }: Extract<Furniture, { is: 'chair' }>): Fitted {
  const skin = skinOf(person);
  const { body } = person;
  const [first] = keys;

  // The seat is where the thighs are with the feet on the floor.
  const seated = settle({ skin, supports: { floor: FLOOR }, contacts: [{ do: 'feet' }] }, { pose: first.pose, root: NONE, holds: holdsOf({}) });
  const start = seated.root;
  const pointsOf = (patches: readonly Patch[]): readonly Vec[] => patches.flatMap((patch) => skin.points(seated.frame, patch, RELAXED));
  const seat = clearance(pointsOf(['left.thigh.back', 'right.thigh.back']), FLOOR.top) + 1.6;
  const knee = seated.frame.legs.left.at.knee[2];
  // To stand up, one sits near the front, and the seat is clear of the calves all the way.
  const calves = keys.flatMap(({ pose }) => {
    const { frame } = settle({ skin, supports: { floor: FLOOR }, contacts: FEET_FLAT }, { pose, root: start, holds: holdsOf({}), anchors: seated.anchors });
    return skin.points(frame, 'left.calf', RELAXED).filter(([, y]) => y < seat + 2);
  });
  const front = raised === true ? Math.min(knee - 22, ...calves.map(([, , z]) => z - 0.6)) : knee - 11;
  const deep = Math.max(41, front - Math.min(...pointsOf(['seat']).map(([, , z]) => z)) + 1);
  const lift = raised === true ? clamp(seat - 41, 6, 12) : 0;
  // Its front edge is rounded, so that weight comes on to it gently.
  const seatTop: Support = { top: (_, z) => (z > front ? null : seat - 3 * Math.max(0, (z - front) / 5 + 1) ** 2) };

  // The arm rests stand clear of the hips and whatever is worn, as high as an elbow that hangs by the side.
  const sat = settle({ skin, supports: { floor: FLOOR, seat: seatTop }, contacts: without(contacts, 'arm', 'hand') }, { pose: first.pose, root: start, holds: holdsOf(first) });
  const sitting = posePerson(person, sat.frame);
  const hips = bodyPoints(person)
    .map(({ of, index }) => sitting.point(of, index))
    .filter(([, y, z]) => y > seat - 2 && y < sat.frame.trunk.at.ribs[1] + 6 && z < front);
  const shoulder = add(sat.frame.arms.left.at.shoulder, skin.shoulderShift(sat.frame, 'left'));
  const restOut = Math.max(Math.max(...hips.map(([x]) => Math.abs(x))) + 1 + ARM_REST.half, shoulder[0] + 4);
  const [, forearm] = widthsAt(person, 'left.forearm', 0.2);
  const restHigh = shoulder[1] - Math.sqrt(body.upperArm ** 2 - (restOut - shoulder[0]) ** 2) * 0.985 - forearm / 2;
  const armRests: Support = { top: level(restHigh), handAt: (side) => [outward(side) * restOut, restHigh, front - 8] };

  const wide = (restOut + ARM_REST.half) * 2 - 3;
  const legs = ([-1, 1] as const).flatMap((x) => [4, deep + 1].map((back) => {
    const at = (y: number): Vec => [x * restOut, y, front - back];
    return [at(1), 1.7, at(9), 1.7] as const;
  }));
  return {
    supports: { 'floor': FLOOR, 'seat': seatTop, 'arm rests': armRests },
    pieces: [
      ...chair({ front, seat: seat - lift, wide, deep, restOut, restHigh }),
      ...(raised === true ? [...blanket([0, seat, front - deep / 2 + 1], restOut - ARM_REST.half - 0.5, lift, deep / 2 - 1), ...wall(front - deep - BACK_LEANS - 3)] : []),
    ],
    shades: { sticks: legs, pad: { middle: [0, front - deep / 2], half: [restOut + 3, deep / 2], height: seat - 5, blur: 13 } },
    start,
  };
}

function fitCounter({ person: { body } }: Fitting): Fitted {
  const top = body.height * 0.58;
  const front = body.foot * 0.75 + 9;
  return {
    supports: { floor: FLOOR, counter: { top: level(top), handAt: (side) => [outward(side) * 20, top, front + 6] } },
    pieces: counter(front, top),
    shades: { sticks: [], pad: { middle: [0, front + 26], half: [62, 24], height: 6, blur: 10 } },
    start: [0, body.thigh + body.shank + body.ankleHeight, 0],
  };
}

export function fit(furniture: Furniture, fitting: Fitting): Fitted {
  if (furniture.is === 'bed') return fitBed(fitting, furniture);
  return furniture.is === 'chair' ? fitChair(fitting, furniture) : fitCounter(fitting);
}

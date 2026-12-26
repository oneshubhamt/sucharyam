/**
 * A person's body as numbers (PLAN §10): read from its file, joined to the app's skeleton, and moved by it.
 * The body was modelled standing with its arms half raised; each segment remembers how it stood then, so a
 * pose of the skeleton says how far each has turned, and every point follows the segments that carry it.
 */

import type { Body, Side } from '../../domain/figure.ts';
import type { Bone, Column, LimbSegment, MiddleSegment, ModelJoint, PackedPart, PartId, PersonId, PersonShape, SegmentId, SideJoint } from '../../domain/figure-person.ts';
import { outward, type Frame } from './skeleton.ts';
import { LEVEL, about, aboutX, add, apply, back, between, carry, clamp, compose, cross, degrees, length, dot, radians, scale, subtract, unit, type Turn, type Vec } from './space.ts';

export interface Mesh {
  readonly positions: Float32Array;
  readonly normals: Float32Array;
  readonly triangles: Uint32Array;
}

export interface BodyPart extends Mesh {
  /** Four bones a point, and how much each carries it (of 255). */
  readonly boneIds: Uint8Array;
  readonly boneWeights: Uint8Array;
  readonly shading?: Float32Array;
  readonly trim?: Float32Array;
  readonly full?: Float32Array;
  readonly beneath?: Readonly<Record<string, Uint8Array>>;
}

/** The parts of the body the skeleton has no joint for. */
export interface Small {
  /** How far the fingers close: 0 relaxed, 1 a fist, -1 flat. */
  readonly grip: Readonly<Record<Side, number>>;
  /** How far the toes bend up, in degrees. */
  readonly toes: Readonly<Record<Side, number>>;
  /** How far the belly has risen with the breath: 0 out, 1 in. */
  readonly breath?: number;
}
/** How far (cm) an easy breath lifts the front of the belly at its middle, a little above the waist, and how far (cm) from there that fades out. */
export const BELLY = { rises: 3.4, above: 2, across: 12, along: 10, front: 5 } as const;
/** How far forward a breath has moved a place on the standing body, for each centimetre at the belly's middle. The renderer does the same (`shaders.ts`). */
export function belliesOut([x, y, z]: Vec, middle: number): number {
  const front = clamp(z / BELLY.front, 0, 1);
  return Math.exp(-((x / BELLY.across) ** 2) - ((y - middle) / BELLY.along) ** 2) * front * front * (3 - 2 * front);
}
export const RELAXED: Small = { grip: { left: 0, right: 0 }, toes: { left: 0, right: 0 } };

interface Rest {
  readonly turn: Turn;
  readonly at: Vec;
}

export interface Person {
  readonly id: PersonId;
  readonly shape: PersonShape;
  /** The person's own proportions, for the skeleton. */
  readonly body: Body;
  readonly parts: Readonly<Record<PartId, BodyPart>>;
  readonly bones: readonly Bone[];
  /** How each segment stood when the body was modelled. */
  readonly rest: ReadonlyMap<SegmentId, Rest>;
  /** From the skeleton's shoulder to this body's, arms hanging, in the chest's own directions. */
  readonly shoulder: Readonly<Record<Side, Vec>>;
  /** The line the fingers bend about. */
  readonly knuckleLine: Readonly<Record<Side, Vec>>;
}

/** How far the collar bones settle (degrees) and draw in (cm) from the modelled pose once the arms hang, and how far a shoulder rises as its arm goes overhead (cm). */
const COLLAR_SETTLES = 5;
const COLLAR_DRAWS_IN = 1.4;
const SHOULDER_RISES = 5.5;

function wordsOf(file: ArrayBuffer, [at, count, kind]: Column): Int8Array | Uint8Array | Uint16Array {
  if (kind === 'i1') return new Int8Array(file, at, count);
  return kind === 'u1' ? new Uint8Array(file, at, count) : new Uint16Array(file, at, count);
}

/** The file keeps each column's x, then its y, then its z, which squeezes better; this puts each point's together. */
function pointsOf<Values extends Float32Array | Uint8Array | Uint32Array>(file: ArrayBuffer, column: Column, into: Values): Values {
  const words = wordsOf(file, column);
  const [, count, , width, low, step] = column;
  const rows = count / width;
  for (let part = 0; part < width; part += 1) {
    for (let row = 0; row < rows; row += 1) into[row * width + part] = low + (words[part * rows + row] ?? 0) * step;
  }
  return into;
}

export function readPart(file: ArrayBuffer, packed: PackedPart): BodyPart {
  const decimals = (column: Column): Float32Array => pointsOf(file, column, new Float32Array(column[1]));
  const bytes = (column: Column): Uint8Array => pointsOf(file, column, new Uint8Array(column[1]));
  const { shading, trim, full, beneath } = packed;
  return {
    positions: decimals(packed.positions),
    normals: decimals(packed.normals),
    boneIds: bytes(packed.boneIds),
    boneWeights: bytes(packed.boneWeights),
    triangles: pointsOf(file, packed.triangles, new Uint32Array(packed.triangles[1])),
    ...(shading && { shading: decimals(shading) }),
    ...(trim && { trim: decimals(trim) }),
    ...(full && { full: decimals(full) }),
    ...(beneath && { beneath: Object.fromEntries(Object.entries(beneath).map(([muscle, column]) => [muscle, bytes(column)])) }),
  };
}

export function readParts(file: ArrayBuffer, packed: PersonShape['parts']): Person['parts'] {
  const read = (id: PartId): BodyPart => readPart(file, packed[id]);
  return { skin: read('skin'), eyes: read('eyes'), shirt: read('shirt'), trousers: read('trousers'), hair: read('hair') };
}

/** The turn whose y points along `along` and whose z is as near `forward` as that allows. */
function facing(along: Vec, forward: Vec): Turn {
  const y = unit(along);
  const x = unit(cross(y, forward));
  return back([x, y, cross(x, y)]);
}

/** The turn that takes a segment hanging along `was`, facing forward, to one along `now` facing `forward`. */
const turnedTo = (was: Vec, now: Vec, forward: Vec): Turn => compose(facing(now, forward), back(facing(was, [0, 0, 1])));
const DOWN: Vec = [0, -1, 0];

/** Joins a person's shape to the skeleton: their own proportions, and how each segment stood when modelled. */
export function personOf(id: PersonId, shape: PersonShape, bones: readonly Bone[], standard: Body, parts: Person['parts']): Person {
  const joint = (name: ModelJoint): Vec => shape.joints[name];
  const apart = (a: ModelJoint, b: ModelJoint): number => length(subtract(joint(a), joint(b)));
  const hips = scale(add(joint('left.hip'), joint('right.hip')), 0.5);
  const trunk = joint('neck')[1] - hips[1];
  const stretch = trunk / (standard.pelvis + standard.waist + standard.chest);
  const settled = (side: Side): Vec => {
    const o = outward(side);
    const collar = joint(`${side}.clavicle`);
    const arm = subtract(joint(`${side}.shoulder`), collar);
    const turn = radians(-COLLAR_SETTLES);
    const [out, rise] = [arm[0] * o, arm[1]];
    return add(collar, [(out * Math.cos(turn) - rise * Math.sin(turn)) * o, out * Math.sin(turn) + rise * Math.cos(turn), arm[2]]);
  };
  const leftShoulder = settled('left');
  const body: Body = {
    ...standard,
    hipHalf: (joint('left.hip')[0] - joint('right.hip')[0]) / 2,
    thigh: Math.sqrt(apart('left.hip', 'left.knee') ** 2 - standard.kneeInward ** 2),
    shank: apart('left.knee', 'left.ankle'),
    ankleHeight: joint('left.ankle')[1],
    pelvis: standard.pelvis * stretch,
    waist: standard.waist * stretch,
    chest: standard.chest * stretch,
    neck: joint('head')[1] - joint('neck')[1],
    shoulderHalf: leftShoulder[0] - COLLAR_DRAWS_IN,
    shoulderDrop: joint('neck')[1] - leftShoulder[1],
    upperArm: apart('left.shoulder', 'left.elbow'),
    forearm: apart('left.elbow', 'left.wrist'),
  };

  const above = (height: number): Vec => add(hips, [0, height, 0]);
  const rest = new Map<SegmentId, Rest>([
    ['pelvis', { turn: LEVEL, at: hips }],
    ['waist', { turn: LEVEL, at: above(body.pelvis) }],
    ['chest', { turn: LEVEL, at: above(body.pelvis + body.waist) }],
    ['neck', { turn: LEVEL, at: above(trunk) }],
    ['head', { turn: LEVEL, at: above(trunk + body.neck) }],
  ]);
  const ofSide = (side: Side): { readonly shoulder: Vec; readonly knuckleLine: Vec } => {
    const o = outward(side);
    const at = (name: SideJoint): Vec => joint(`${side}.${name}`);
    const from = (a: SideJoint, b: SideJoint): Vec => subtract(at(b), at(a));
    const toe = from('ankle', 'toe');
    const forward = unit([toe[0], 0, toe[2]]);
    const thumbSide = from('little', 'index');
    const foot = turnedTo(DOWN, DOWN, forward);
    const hand = turnedTo(DOWN, from('wrist', 'knuckles'), thumbSide);
    const forearm: Rest = { turn: turnedTo(DOWN, from('elbow', 'wrist'), thumbSide), at: at('elbow') };
    const stands = (part: LimbSegment, how: Rest): void => void rest.set(`${side}.${part}`, how);
    stands('thigh', { turn: turnedTo([-body.kneeInward * o, -body.thigh, 0], from('hip', 'knee'), forward), at: at('hip') });
    stands('shank', { turn: turnedTo(DOWN, from('knee', 'ankle'), forward), at: at('knee') });
    stands('foot', { turn: foot, at: at('ankle') });
    stands('toes', { turn: foot, at: at('toes') });
    stands('clavicle', { turn: LEVEL, at: at('clavicle') });
    const upperArm: Rest = { turn: turnedTo(DOWN, from('shoulder', 'elbow'), from('elbow', 'wrist')), at: at('shoulder') };
    for (const part of ['upperArm', 'upperArmNear', 'upperArmMid'] as const) stands(part, upperArm);
    for (const part of ['forearm', 'forearmNear', 'forearmMid'] as const) stands(part, forearm);
    stands('hand', { turn: hand, at: at('wrist') });
    stands('fingers', { turn: LEVEL, at: at('knuckles') });
    stands('tips', { turn: LEVEL, at: at('middles') });
    stands('thumb', { turn: LEVEL, at: at('thumbBase') });
    const palm: Vec = scale([hand[0][0], hand[1][0], hand[2][0]], -o);
    return {
      shoulder: subtract(add(settled(side), [-COLLAR_DRAWS_IN * o, 0, 0]), add(above(trunk), [body.shoulderHalf * o, -body.shoulderDrop, 0])),
      knuckleLine: unit(cross(unit(from('knuckles', 'middles')), palm)),
    };
  };
  const [left, right] = [ofSide('left'), ofSide('right')];
  return {
    id,
    shape,
    body,
    parts,
    bones,
    rest,
    shoulder: { left: left.shoulder, right: right.shoulder },
    knuckleLine: { left: left.knuckleLine, right: right.knuckleLine },
  };
}

/** How far a shoulder's own joint is from the skeleton's, as posed: it rises and draws in as the arm goes up, where the skeleton's stays. */
export function shoulderShift(person: Person, frame: Frame, side: Side): Vec {
  const { chest } = frame.trunk.turn;
  const { shoulder, elbow } = frame.arms[side].at;
  const raised = degrees(Math.acos(clamp(-dot(unit(subtract(elbow, shoulder)), apply(chest, [0, 1, 0])), -1, 1)));
  const part = clamp((raised - 50) / 110, 0, 1);
  const rise = SHOULDER_RISES * part * part * (3 - 2 * part);
  return apply(chest, add(person.shoulder[side], [-rise * 0.35 * outward(side), rise, 0]));
}

/** A segment as it is now: how far it has turned since the body was modelled, and where its joint is. */
interface Now {
  readonly turn: Turn;
  readonly at: Vec;
}
const isMiddle = (id: SegmentId): id is MiddleSegment => !id.includes('.');
function sideOf(id: Exclude<SegmentId, MiddleSegment>): readonly [Side, string] {
  const at = id.indexOf('.');
  return [id.startsWith('left') ? 'left' : 'right', id.slice(at + 1)];
}

/** A person in one pose. Each segment is worked out when first asked for: a patch of skin needs three or four, the picture all of them. */
export interface PosedPerson {
  readonly frame: Frame;
  /** Three rows of four numbers a bone, as the renderer takes them. */
  rows(): Float32Array;
  /** The breath, as the renderer takes it: how high the belly's middle is on the standing body, and how far it has risen (cm). */
  readonly belly: readonly [middle: number, risen: number];
  /** Where the point numbered `index` of a part is. */
  point(part: BodyPart, index: number): Vec;
}

export function posePerson(person: Person, frame: Frame, small: Small = RELAXED): PosedPerson {
  const { rest, bones } = person;
  const segments = new Map<SegmentId, Now>();
  const placed = new Map<number, Now>();

  const restOf = (id: SegmentId): Rest => {
    const found = rest.get(id);
    if (found === undefined) throw new Error(`${id} is not a segment of the body.`);
    return found;
  };
  const since = (id: SegmentId, turn: Turn): Turn => compose(turn, back(restOf(id).turn));
  /** A part that goes with another, and turns a little of its own. */
  const goesWith = (id: SegmentId, parent: SegmentId, own: Turn): Now => {
    const carrier = segment(parent);
    return { turn: compose(carrier.turn, own), at: add(carrier.at, apply(carrier.turn, subtract(restOf(id).at, restOf(parent).at))) };
  };
  /** The near end of a limb: it goes where the limb points, but does not turn about the limb's length with its far end. */
  const swungWith = (parent: SegmentId, id: SegmentId, next: SegmentId): Now => {
    const [before, moved] = [segment(parent), segment(id)];
    const along = subtract(restOf(next).at, restOf(id).at);
    return { turn: compose(carry(apply(before.turn, along), apply(moved.turn, along)), before.turn), at: moved.at };
  };
  const halfWay = (near: SegmentId, far: SegmentId): Now => ({ turn: between(segment(near).turn, segment(far).turn, 0.5), at: segment(far).at });
  const middle = (id: MiddleSegment): Now => {
    const { at, turn } = frame.trunk;
    const joint = { pelvis: at.pelvis, waist: at.waist, chest: at.ribs, neck: at.neck, head: at.skull }[id];
    return { turn: since(id, turn[id]), at: joint };
  };
  const limb = (id: Exclude<SegmentId, MiddleSegment>): Now => {
    const [side, part] = sideOf(id);
    const leg = frame.legs[side];
    const arm = frame.arms[side];
    const grip = small.grip[side];
    const bend = (closed: number, relaxed: number): Turn => about(person.knuckleLine[side], radians(grip * (grip > 0 ? closed : relaxed)));
    const onArm = (joint: Vec): Vec => add(joint, shoulderShift(person, frame, side));
    switch (part) {
      case 'thigh':
        return { turn: since(id, leg.turn.thigh), at: leg.at.hip };
      case 'shank':
        return { turn: since(id, leg.turn.shank), at: leg.at.knee };
      case 'foot':
        return { turn: since(id, leg.turn.foot), at: leg.at.ankle };
      case 'toes':
        return { ...goesWith(id, `${side}.foot`, LEVEL), turn: since(id, compose(leg.turn.foot, aboutX(-small.toes[side]))) };
      case 'clavicle': {
        // The collar bone reaches from the breastbone to wherever the shoulder is.
        const { chest } = frame.trunk.turn;
        const root = add(frame.trunk.at.ribs, apply(chest, subtract(restOf(id).at, restOf('chest').at)));
        const was = subtract(restOf(`${side}.upperArm`).at, restOf(id).at);
        const now = apply(back(chest), subtract(onArm(arm.at.shoulder), root));
        return { turn: compose(chest, turnedTo(was, now, [0, 0, 1])), at: root };
      }
      case 'upperArm':
        return { turn: since(id, arm.turn.upperArm), at: onArm(arm.at.shoulder) };
      case 'upperArmNear':
        return swungWith('chest', `${side}.upperArm`, `${side}.forearm`);
      case 'upperArmMid':
        return halfWay(`${side}.upperArmNear`, `${side}.upperArm`);
      case 'forearm':
        return { turn: since(id, arm.turn.forearm), at: onArm(arm.at.elbow) };
      case 'forearmNear':
        return swungWith(`${side}.upperArm`, `${side}.forearm`, `${side}.hand`);
      case 'forearmMid':
        return halfWay(`${side}.forearmNear`, `${side}.forearm`);
      case 'hand':
        return { turn: since(id, arm.turn.hand), at: onArm(arm.at.wrist) };
      case 'fingers':
        return goesWith(id, `${side}.hand`, bend(62, 18));
      case 'tips':
        return goesWith(id, `${side}.fingers`, bend(70, 30));
      case 'thumb': {
        const closing = Math.max(0, grip);
        const across = about(unit(apply(restOf(`${side}.hand`).turn, DOWN)), radians(-42 * closing * outward(side)));
        return goesWith(id, `${side}.hand`, compose(bend(30, 26), across));
      }
      default:
        throw new Error(`${id} is not a segment of the body.`);
    }
  };
  function segment(id: SegmentId): Now {
    const known = segments.get(id);
    if (known !== undefined) return known;
    const now = isMiddle(id) ? middle(id) : limb(id);
    segments.set(id, now);
    return now;
  }
  /** Where a bone puts the body: its turn, then this much along. */
  const bone = (index: number): Now => {
    const known = placed.get(index);
    if (known !== undefined) return known;
    const which = bones[index];
    if (which === undefined) throw new Error('A point of the body follows a bone it does not have.');
    const [from, to, part] = typeof which === 'string' ? [which, which, 0] : which;
    const at = segment(to);
    const turn = part === 0 ? at.turn : between(segment(from).turn, at.turn, part);
    const now = { turn, at: subtract(at.at, apply(turn, restOf(to).at)) };
    placed.set(index, now);
    return now;
  };

  const middleOfBelly = restOf('waist').at[1] + BELLY.above;
  const risen = (small.breath ?? 0) * BELLY.rises;
  return {
    frame,
    belly: [middleOfBelly, risen],
    rows() {
      const rows = new Float32Array(bones.length * 12);
      for (let index = 0; index < bones.length; index += 1) {
        const { turn, at } = bone(index);
        for (const row of [0, 1, 2] as const) rows.set([...turn[row], at[row]], index * 12 + row * 4);
      }
      return rows;
    },
    point({ positions, boneIds, boneWeights }, index) {
      const still: Vec = [positions[index * 3] ?? 0, positions[index * 3 + 1] ?? 0, positions[index * 3 + 2] ?? 0];
      const at = risen === 0 ? still : add(still, [0, 0, risen * belliesOut(still, middleOfBelly)]);
      let sum: Vec = [0, 0, 0];
      for (let k = index * 4; k < index * 4 + 4; k += 1) {
        const weight = boneWeights[k] ?? 0;
        if (weight === 0) continue;
        const now = bone(boneIds[k] ?? 0);
        sum = add(sum, scale(add(apply(now.turn, at), now.at), weight / 255));
      }
      return sum;
    },
  };
}

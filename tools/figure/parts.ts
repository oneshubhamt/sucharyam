/** The parts of a person that the resting check asks about, as points of their surface. */

import type { BearingPart, SidePart } from '../../content/movements/movement.ts';
import type { Person } from '../../source/core/motion/person.ts';
import { dot, subtract } from '../../source/core/motion/space.ts';
import { SIDES, type Side } from '../../source/domain/figure.ts';
import { along, bodyPoints, isLong, mostlyOn, restOf, type BodyPoint } from './body-points.ts';
import { LIMITS } from './limits.ts';

const WHOLE = [-Infinity, Infinity] as const;
/** Where each part is: on which segments, and which stretch of each, from its own joint (0) to the next (1); of a foot, from the ankle in lengths of the foot. */
const STRETCHES: Readonly<Record<SidePart, readonly (readonly [on: string, from: number, to: number])[]>> = {
  'buttock': [['pelvis', ...WHOLE], ['thigh', -1, 0.2]],
  'thigh': [['thigh', 0.2, 0.9]],
  // The part near the knee, still on the seat: a thigh that lifts goes up there first.
  'thigh.end': [['thigh', 0.45, 0.72]],
  'calf': [['shank', 0.12, 0.7]],
  'heel': [['foot', -1, 0.06]],
  'ball': [['foot', 0.45, 0.75]],
  'hip': [['pelvis', ...WHOLE], ['thigh', -1, 0.25]],
  'knee': [['thigh', 0.8, 2], ['shank', -1, 0.15]],
  'ankle': [['shank', 0.8, 2], ['foot', ...WHOLE]],
  'shoulder': [['upperArm', -1, 0.35], ['chest', ...WHOLE]],
  'elbow': [['upperArm', 0.82, 2], ['forearm', -1, 0.2]],
  'forearm': [['forearm', 0.12, 0.85]],
  'hand.heel': [['hand', -1, 0.4]],
  'fingers': [['fingers', ...WHOLE]],
  'hand': [['hand', ...WHOLE], ['fingers', ...WHOLE]],
};
const isPart = (name: string): name is SidePart => name in STRETCHES;

/** A point's place: its side, what it is on, and how far along that. */
interface Place {
  readonly point: BodyPoint;
  readonly side: Side;
  readonly on: string;
  readonly at: number;
}

function placeOf(person: Person, point: BodyPoint): Place {
  const segment = mostlyOn(point);
  const limb = segment.includes('.');
  const side = (limb ? segment.startsWith('left') : point.at[0] > 0) ? 'left' : 'right';
  const on = limb ? segment.slice(side.length + 1) : segment;
  if (on === 'hand' && point.fingers > 0.5) return { point, side, on: 'fingers', at: 0 };
  if (on === 'hand' && point.thumb > 0.4) return { point, side, on: 'thumb', at: 0 };
  if (isLong(segment)) return { point, side, on, at: along(person, segment, point.at) };
  if (on !== 'foot') return { point, side, on, at: 0 };
  const ankle = restOf(person, segment);
  const ahead = dot(subtract(point.at, ankle.at), [ankle.turn[0][2], 0, ankle.turn[2][2]]);
  return { point, side, on, at: ahead / person.body.foot };
}

const known = new WeakMap<Person, readonly Place[]>();
/** The whole surface but for a bun, which gives way to a pillow. */
function placesOf(person: Person): readonly Place[] {
  const places = known.get(person) ?? bodyPoints(person).filter(({ bun }) => !bun).map((point) => placeOf(person, point));
  known.set(person, places);
  return places;
}

/** The points of a part that bears weight. */
export function bearingPart(person: Person, part: BearingPart): readonly BodyPoint[] {
  const places = placesOf(person);
  const found = (test: (place: Place) => boolean): readonly BodyPoint[] => places.filter(test).map(({ point }) => point);
  if (part === 'head') return found(({ on }) => on === 'head');
  if (part === 'upper back' || part === 'chest') return found(({ on, point }) => on === 'chest' && point.at[1] > restOf(person, 'chest').at[1] + 4);
  const its = part.startsWith('left') ? 'left' : 'right';
  const name = part.slice(its.length + 1);
  if (!isPart(name)) throw new Error(`${part} is not a part of the body.`);
  // The loose hem of a shirt bears no weight.
  const loose = name === 'buttock' || name.startsWith('thigh') || name === 'hip';
  return found(({ side, on, at, point }) => side === its && !(loose && point.part === 'shirt') && STRETCHES[name].some(([segment, from, to]) => on === segment && at >= from && at <= to));
}

/** Under the arm, skin lies against the shirt this far (of the upper arm) below the sleeve's hem: that is no arm inside a shirt. */
const ARMPIT = 0.08;

/** Bare skin of an arm, and how far (cm) it may press into the shirt beside it. */
export interface BareArm {
  readonly side: Side;
  readonly name: 'hand' | 'forearm' | 'upper arm';
  readonly gives: number;
  readonly points: readonly BodyPoint[];
}
const BARE = [
  { name: 'hand', on: ['hand', 'fingers', 'thumb'], gives: LIMITS.shirt },
  { name: 'forearm', on: ['forearm'], gives: LIMITS.shirt },
  { name: 'upper arm', on: ['upperArm'], gives: LIMITS.armpit },
] as const;

/** The bare skin of each hand, forearm and upper arm below the sleeve. */
export function bareArms(person: Person): readonly BareArm[] {
  const bare = placesOf(person).filter(({ point, on, at }) => point.part === 'skin' && (on !== 'upperArm' || at > 0));
  const sleeve = Math.min(...bare.flatMap(({ on, at }) => (on === 'upperArm' ? [at] : [])));
  return SIDES.flatMap((side) =>
    BARE.map(({ name, on: segments, gives }) => ({
      side,
      name,
      gives,
      points: bare.filter((place) => place.side === side && segments.some((segment) => segment === place.on) && (place.on !== 'upperArm' || place.at > sleeve + ARMPIT)).map(({ point }) => point),
    })),
  );
}

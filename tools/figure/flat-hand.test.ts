/** The hands: four fingers side by side, that lie flat where a hand lies flat. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { RELAXED, posePerson, type Person, type PosedPerson } from '../../source/core/motion/person.ts';
import { back, degrees, dot, scale, subtract, unit, type Vec } from '../../source/core/motion/space.ts';
import { PERSON_IDS } from '../../source/domain/figure-person.ts';
import { SIDES, type Side } from '../../source/domain/figure.ts';
import { layHand } from './flat-hand.ts';
import { withArm } from './limbs.ts';
import { skinOf } from './patches.ts';
import { personFor } from './people.ts';
import { fullPose, placeFigure } from './pose.ts';

/** In degrees: how far two fingers side by side may fan apart, and how far a finger that lies flat may slope. */
const APART = 9;
const SLOPES = 14;
/** How far off what a hand lies on its fingertips may be, in centimetres. */
const OFF = 0.6;

/** The points of each finger beyond its middle joint: skin that hangs together, once that joint has parted it from the rest. */
function fingersOf({ bones, parts: { skin } }: Person, side: Side): readonly (readonly number[])[] {
  const place = (point: number): string => [0, 1, 2].map((way) => skin.positions[point * 3 + way]?.toFixed(2)).join();
  const onTip = (point: number): boolean => [0, 1, 2, 3].reduce((sum, slot) => sum + (bones[skin.boneIds[point * 4 + slot] ?? -1] === `${side}.tips` ? skin.boneWeights[point * 4 + slot] ?? 0 : 0), 0) > 200;
  const group = new Map<string, Set<number>>();
  for (let corner = 0; corner < skin.triangles.length; corner += 3) {
    const points = [...skin.triangles.subarray(corner, corner + 3)];
    if (!points.every(onTip)) continue;
    const joined = new Set([...points, ...points.flatMap((point) => [...(group.get(place(point)) ?? [])])]);
    for (const point of joined) group.set(place(point), joined);
  }
  return [...new Set(group.values())].map((points) => [...points]).filter(({ length }) => length > 8);
}

const middle = (points: readonly Vec[]): Vec => points.reduce<Vec>((sum, point) => [sum[0] + point[0] / points.length, sum[1] + point[1] / points.length, sum[2] + point[2] / points.length], [0, 0, 0]);

/** Each finger beyond its middle joint, from one side of the hand to the other: how far it slopes, how far it fans out from the one before, and its lowest point. */
function pointing(person: Person, posed: PosedPerson, side: Side): readonly { readonly slope: number; readonly fans: number; readonly lowest: number }[] {
  const { hand } = posed.frame.arms[side].turn;
  const [palm, up, over] = back(hand);
  const along = scale(up, -1);
  return fingersOf(person, side)
    .map((finger) => {
      const points = finger.map((index) => posed.point(person.parts.skin, index)).sort((a, b) => dot(a, along) - dot(b, along));
      const half = Math.floor(points.length / 2);
      const way = unit(subtract(middle(points.slice(-half)), middle(points.slice(0, half))));
      const flat = unit(subtract(way, scale(palm, dot(way, palm))));
      return { slope: Math.abs(degrees(Math.asin(way[1]))), out: degrees(Math.atan2(dot(flat, over), dot(flat, along))), lowest: Math.min(...points.map(([, y]) => y)), across: dot(middle(points), over) };
    })
    .sort((a, b) => a.across - b.across)
    .map(({ slope, out, lowest }, index, all) => ({ slope, fans: Math.abs(out - (all[index - 1]?.out ?? out)), lowest }));
}

describe('the hands', () => {
  for (const id of PERSON_IDS) {
    const person = personFor(id);
    const standing = placeFigure(person.body, fullPose({}));

    it(`have four fingers that hang side by side: ${id}`, () => {
      for (const side of SIDES) {
        const fingers = pointing(person, posePerson(person, standing, RELAXED), side);
        assert.equal(fingers.length, 4);
        for (const { fans } of fingers) assert.ok(fans < APART, `two fingers of the ${side} hand fan ${fans.toFixed(0)} degrees apart`);
      }
    });

    it(`lie flat, every finger: ${id}`, () => {
      for (const side of SIDES) {
        const { turn, high, grip } = layHand(skinOf(person), side, 'down', [0, 0, 1]);
        const arm = standing.arms[side];
        const posed = posePerson(person, withArm(standing, side, { ...arm, turn: { ...arm.turn, hand: turn, forearm: turn } }), { ...RELAXED, grip: { left: grip, right: grip } });
        const surface = posed.frame.arms[side].at.wrist[1] - high;
        const fingers = pointing(person, posed, side);
        for (const [index, { slope, fans, lowest }] of fingers.entries()) {
          assert.ok(slope < SLOPES && fans < APART, `finger ${index + 1} of the ${side} hand slopes ${slope.toFixed(0)} degrees and fans ${fans.toFixed(0)}`);
          assert.ok(Math.abs(lowest - surface) < OFF, `finger ${index + 1} of the ${side} hand is ${(lowest - surface).toFixed(1)} cm off what it lies on`);
        }
      }
    });
  }
});

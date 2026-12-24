/** Settling, on a made-up body whose flesh is a point or two behind each bone. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BODIES } from '../../content/bodies.ts';
import type { Contact, KeyPose, Patch, PoseSpec } from '../../content/movements/movement.ts';
import { RELAXED } from '../../source/core/motion/person.ts';
import type { Arm, Frame } from '../../source/core/motion/skeleton.ts';
import { NONE, add, apply, axis, length, subtract, type Turn, type Vec } from '../../source/core/motion/space.ts';
import type { Skin } from './patches.ts';
import { planOf, settledAt, type Plan } from './plan.ts';
import { fullPose } from './pose.ts';
import { holdsOf, settle, type Settled } from './settle.ts';
import { solve } from './solve.ts';
import { clearance, level, type Supports } from './supports.ts';

const body = BODIES.female;
const BED = 40;
const START: Vec = [0, 60, 0];
const near = (actual: number, expected: number, by = 0.03): void => assert.ok(Math.abs(actual - expected) <= by, `${String(actual)} is not ${String(expected)}`);

const from = (joint: Vec, turn: Turn, by: Vec): Vec => add(joint, apply(turn, by));
/** Where the flesh of each part is, from its joint, in the directions of its segment. */
function flesh({ trunk, legs, arms }: Frame, patch: Patch): Vec {
  if (patch === 'head.back') return from(trunk.at.skull, trunk.turn.head, [0, 8, -9]);
  if (patch === 'blades') return from(trunk.at.ribs, trunk.turn.chest, [0, 8, -10]);
  if (patch === 'seat') return from(trunk.at.pelvis, trunk.turn.pelvis, [0, -2, -12]);
  const side = patch.startsWith('left') ? 'left' : 'right';
  const [leg, arm, inward] = [legs[side], arms[side], side === 'left' ? -1.5 : 1.5];
  const parts = new Map<string, Vec>([
    ['heel', from(leg.at.ankle, leg.turn.foot, [0, -4, -5])],
    ['calf', from(leg.at.knee, leg.turn.shank, [0, -12, -6])],
    ['elbow', arm.at.elbow],
    ['forearm', arm.at.elbow],
    ['hand.heel', from(arm.at.wrist, arm.turn.hand, [inward, -2, 0])],
    ['palm', from(arm.at.wrist, arm.turn.hand, [inward, -7, 0])],
    ['knuckles', from(arm.at.wrist, arm.turn.hand, [inward, -8, 0])],
    ['fingers', from(arm.at.wrist, arm.turn.hand, [inward, -14, 0])],
  ]);
  const found = parts.get(patch.slice(side.length + 1));
  assert.ok(found !== undefined, patch);
  return found;
}
const skin: Skin = { body, points: (frame, patch) => [flesh(frame, patch)], lap: () => () => null, shoulderShift: () => NONE };
const highOf = ({ frame }: Settled, patch: Patch): number => flesh(frame, patch)[1];

const LIE: readonly Contact[] = [
  { do: 'drop', on: 'bed', by: ['blades'], sink: 1 },
  { do: 'turn', angle: 'pelvis.tilt', on: 'bed', by: ['seat'], sink: 1, until: 'touches' },
];
const legLies = (until: 'touches' | 'is above'): Contact => ({ do: 'turn', angle: 'right.hip.flex', on: 'bed', by: ['right.heel', 'right.calf'], sink: 0, until });
const SUPPORTS: Supports = { 'bed': { top: level(BED) }, 'arm rests': { top: level(92), handAt: (side) => [side === 'left' ? 16 : -16, 92, 28] } };
const settled = (contacts: readonly Contact[], pose: PoseSpec, root = START): Settled => settle({ skin, supports: SUPPORTS, contacts }, { pose: fullPose(pose), root, holds: holdsOf({}) });
const planned = (contacts: readonly Contact[], ...poses: readonly PoseSpec[]): Plan =>
  planOf({ skin, supports: SUPPORTS, contacts }, poses.map((pose, index): KeyPose & { readonly pose: ReturnType<typeof fullPose> } => ({ name: String(index), travel: 2, hold: 1, effort: 0, pose: fullPose(pose) })), START);

const supine = (knee: number, hip: number): PoseSpec => ({ middle: { 'pelvis.tilt': -90 }, right: { 'knee.flex': knee, 'hip.flex': hip } });
const bridge = (tilt: number): PoseSpec => ({ middle: { 'pelvis.tilt': tilt }, both: { 'hip.flex': 50, 'knee.flex': 95 } });
const bonesKeepTheirLength = ({ at }: Arm): void => {
  near(length(subtract(at.elbow, at.shoulder)), body.upperArm, 1e-6);
  near(length(subtract(at.wrist, at.elbow)), body.forearm, 1e-6);
};

describe('settling a body on what holds it', () => {
  it('finds the angle that closes a gap, and how near points are to a surface', () => {
    near(solve((angle) => angle - 12, 3), 12);
    near(solve((angle) => Math.min(angle - 5, 2), 20), 5, 0.1);
    assert.equal(clearance([[0, 5, 0], [9, 1, 0]], (x) => (x > 5 ? null : 2)), 3);
  });

  it('lays the shoulder blades and the buttocks on the bed, as deep as asked', () => {
    const lying = settled(LIE, supine(3, 0));
    near(highOf(lying, 'blades'), BED - 1);
    near(highOf(lying, 'seat'), BED - 1);
  });

  it('keeps the leg on the bed and the body still all through a heel slide', () => {
    const plan = planned([...LIE, legLies('touches')], supine(3, 0), supine(95, 45));
    const start = settledAt(plan, 0);
    for (let at = 0; at <= plan.timeline.seconds; at += 0.1) {
      const now = settledAt(plan, at);
      near(Math.min(highOf(now, 'right.heel'), highOf(now, 'right.calf')), BED, 0.06);
      near(length(subtract(now.frame.trunk.at.neck, start.frame.trunk.at.neck)), 0, 0.2);
    }
  });

  it('gives the same answer whatever was asked before, and repeats', () => {
    const plan = planned([...LIE, legLies('touches')], supine(3, 0), supine(95, 45));
    const first = settledAt(plan, 1.7);
    settledAt(plan, 4);
    assert.deepEqual(settledAt(plan, 1.7), first);
    near(settledAt(plan, 1.7 + plan.timeline.seconds).root[1], first.root[1], 1e-6);
  });

  it('lets a leg lift, and only stops it going through the bed', () => {
    const contacts = [...LIE, legLies('is above')];
    assert.equal(settled(contacts, supine(0, 35)).pose['right.hip.flex'], 35);
    const low = settled(contacts, supine(0, -30));
    near(Math.min(highOf(low, 'right.heel'), highOf(low, 'right.calf')), BED, 0.06);
  });

  it('keeps a planted foot flat and still while the hips lift', () => {
    const plan = planned([{ do: 'drop', on: 'bed', by: ['blades'], sink: 1 }, { do: 'stay', by: 'blades' }, { do: 'plant', side: 'left', on: 'bed' }], bridge(-90), bridge(-110));
    const [down, up] = [settledAt(plan, 0).frame.legs.left, settledAt(plan, 3.5).frame.legs.left];
    assert.ok(up.at.hip[1] > down.at.hip[1] + 3);
    near(length(subtract(down.at.ankle, up.at.ankle)), 0);
    near(axis(up.turn.foot, 1)[1], 1, 1e-6);
    near(length(subtract(up.at.ankle, up.at.knee)), body.shank, 1e-6);
  });

  it('takes a foot that steps with the pose, over the floor and never into the other foot, and keeps the other still', () => {
    const floor: Supports = { ...SUPPORTS, floor: { top: level(0) } };
    const steps: readonly Contact[] = [{ do: 'feet', of: 'left' }, { do: 'plant', side: 'left', on: 'floor' }, { do: 'plant', side: 'right', on: 'floor', goes: 'beside' }];
    const at = (out: number, legDown: number): Frame['legs'] => settle({ skin, supports: floor, contacts: steps }, { pose: fullPose({ both: { 'hip.abduct': out } }), root: [0, 80, 0], holds: holdsOf({ legDown }) }).frame.legs;
    const [apart, lifted, together] = [at(4, 1), at(0, 0), at(-6, 1)];
    near(apart.right.at.ankle[1], body.ankleHeight);
    near(lifted.right.at.ankle[1], body.ankleHeight + 4);
    near(together.left.at.ankle[0] - together.right.at.ankle[0], body.foot * 0.4);
    for (const { left, right } of [apart, lifted, together]) {
      near(left.at.ankle[1], body.ankleHeight);
      near(axis(right.turn.foot, 1)[1], 1, 1e-6);
    }
  });

  it('puts a hand flat on its place, its palm in the middle', () => {
    const standing = settled([{ do: 'hand', side: 'right', on: 'arm rests', fingers: [0, 0, 1], swing: 20 }], { both: { 'shoulder.flex': 20, 'elbow.flex': 40 } }, [0, 84.8, 0]);
    near(highOf(standing, 'right.hand.heel'), 92, 0.3);
    near(highOf(standing, 'right.knuckles'), 92, 0.3);
    const palm = flesh(standing.frame, 'right.palm');
    near(palm[0], -16, 1.5);
    near(palm[2], 28, 3);
    bonesKeepTheirLength(standing.frame.arms.right);
  });

  it('lays a whole arm down, elbow and hand', () => {
    const lying = settled([...LIE, { do: 'arm', side: 'left', on: 'bed', upper: [0.4, 0, 1], fore: [0.2, 0, 1], palm: 'down', sink: 1 }], supine(3, 0));
    near(highOf(lying, 'left.elbow'), BED - 1, 0.1);
    near(Math.min(highOf(lying, 'left.hand.heel'), highOf(lying, 'left.knuckles')), BED - 0.3, 0.1);
    bonesKeepTheirLength(lying.frame.arms.left);
    assert.deepEqual(lying.small.toes, RELAXED.toes);
  });
});

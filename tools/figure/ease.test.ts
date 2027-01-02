/** The arms go where they are easiest on their joints, and get there without going further than where they come from or end. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { NORMAL_RANGES } from '../../content/joints.ts';
import { MOVEMENTS } from '../../content/movements.ts';
import type { Contact } from '../../content/movements/movement.ts';
import { add, axis, mixVec, type Vec } from '../../source/core/motion/space.ts';
import { easiest, easyArm, strainOf } from './ease.ts';
import { armOnTheWay, armTo, elbowSwung, handTurn, withArm } from './limbs.ts';
import { personFor } from './people.ts';
import { settledAt } from './plan.ts';
import { armAngles, fullPose, placeFigure } from './pose.ts';
import { stageOf } from './stage.ts';

const { body } = personFor('male');
const standing = placeFigure(body, fullPose({ both: { 'shoulder.flex': 10, 'shoulder.abduct': 12, 'elbow.flex': 20 } }));
const free = standing.arms.left;
const COUNTER: Vec = add(free.at.shoulder, [4, -38, 28]);
const onCounter = easyArm(standing, 'left', armTo(body, free, COUNTER, handTurn('left', [0, 0, 1], [0, -1, 0])));

describe('an arm at ease', () => {
  it('finds what costs least', () => assert.ok(Math.abs(easiest((angle) => (angle - 31.3) ** 2, -90, 90) - 31.3) < 0.2));

  it('has its elbow where no other place is easier, below the shoulder, and its hand where it was asked', () => {
    const least = strainOf(standing, 'left', onCounter);
    for (let swing = -140; swing <= 60; swing += 10) assert.ok(strainOf(standing, 'left', elbowSwung(standing.trunk.turn.chest, onCounter, 'left', swing)) >= least - 0.01);
    assert.ok(onCounter.at.elbow[1] < free.at.shoulder[1] - 10);
    onCounter.at.wrist.forEach((at, way) => assert.ok(Math.abs(at - (COUNTER[way] ?? 0)) < 1e-6));
    assert.ok(axis(onCounter.turn.hand, 1)[2] < -0.99);
  });

  it('goes to its place with forearm and wrist never past both ends of the way', () => {
    const ends = [free, onCounter].map((arm) => armAngles(withArm(standing, 'left', arm), 'left'));
    for (const joint of ['forearm.turn', 'wrist.flex', 'wrist.side', 'wrist.twist'] as const) {
      const [from = 0, to = 0] = ends.map((angles) => angles[joint]);
      for (let part = 0; part <= 1; part += 0.1) {
        const now = armAngles(withArm(standing, 'left', armOnTheWay(standing, 'left', free, onCounter, mixVec(free.at.wrist, onCounter.at.wrist, part), { elbow: part, hand: part })), 'left')[joint];
        assert.ok(now > Math.min(from, to) - 1 && now < Math.max(from, to) + 1, `${joint} is ${now.toFixed(1)}`);
      }
    }
  });

  it('turns a hand that is written too far round, and keeps it that one way while it lies there', () => {
    const { 'heel-raise': raise } = MOVEMENTS;
    assert.ok(raise !== undefined);
    const contacts = raise.contacts.map((contact): Contact => (contact.do === 'hand' ? { ...contact, fingers: [-1, 0, 1] } : contact));
    const { plan } = stageOf(personFor('male'), { ...raise, contacts });
    const ways = [0, 0.3, 0.6].map((part) => {
      const { frame } = settledAt(plan, plan.timeline.seconds * part);
      const side = armAngles(frame, 'left')['wrist.side'];
      assert.ok(side > NORMAL_RANGES['wrist.side'][0] && side < NORMAL_RANGES['wrist.side'][1], `the wrist is bent ${side.toFixed(0)} to its side`);
      return Math.atan2(-axis(frame.arms.left.turn.hand, 1)[0], -axis(frame.arms.left.turn.hand, 1)[2]);
    });
    for (const way of ways) assert.ok(Math.abs(way - (ways[0] ?? 0)) < 0.01 && way > -Math.PI / 5);
  });
});

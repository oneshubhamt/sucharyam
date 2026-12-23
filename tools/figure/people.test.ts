/** The people's bodies: each working muscle can be told from the next, and an arm hangs and rolls as an arm does. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ARMS_HANG } from '../../content/movements/shared.ts';
import { SIT_TO_STAND_WITH_HANDS } from '../../content/movements/sit-to-stand.ts';
import { posePerson } from '../../source/core/motion/person.ts';
import { length, subtract } from '../../source/core/motion/space.ts';
import { PERSON_IDS } from '../../source/domain/figure-person.ts';
import { MUSCLE_IDS } from '../../source/domain/muscles.ts';
import { LANE } from '../../source/ui/art/figure/lanes.ts';
import { along, bodyPoints, mostlyOn } from './body-points.ts';
import { personFor } from './people.ts';
import { fullPose, placeFigure } from './pose.ts';
import { posedAt, stageOf } from './stage.ts';
import { stopAt } from './timeline.ts';

/** Two muscles are seen to touch where a point is this far (of 255) inside both: where each begins to glow. */
const BEGINS = 97;

describe('the people of the figure', () => {
  for (const id of PERSON_IDS) {
    const person = personFor(id);

    it(`keeps muscles that touch in different lanes: ${id}`, () => {
      for (const [name, { beneath = {}, positions }] of Object.entries(person.parts)) {
        for (let point = 0; point < positions.length / 3; point += 1) {
          const here = MUSCLE_IDS.filter((muscle) => (beneath[muscle]?.[point] ?? 0) > BEGINS);
          // The calf glows as one.
          const apart = here.filter((muscle) => muscle !== 'soleus' || !here.includes('gastrocnemius'));
          assert.equal(new Set(apart.map((muscle) => LANE[muscle])).size, apart.length, `${here.join(' and ')} share a lane on the ${name}`);
        }
      }
    });

    it(`stands with its arms at ease, the forearms hanging straight down: ${id}`, () => {
      const stage = stageOf(person, SIT_TO_STAND_WITH_HANDS);
      const standing = SIT_TO_STAND_WITH_HANDS.keys.findIndex(({ name }) => name === 'standing');
      const { shoulder, elbow, wrist } = posedAt(stage, stopAt(stage.plan.timeline, standing).from).frame.arms.left.at;
      assert.ok(elbow[0] - shoulder[0] < 9, `the elbow is ${(elbow[0] - shoulder[0]).toFixed(1)} cm out from the shoulder`);
      assert.ok(Math.abs(wrist[0] - elbow[0]) < 3, `the wrist is ${(wrist[0] - elbow[0]).toFixed(1)} cm out from the elbow`);
    });

    it(`rolls an arm little by little from the shoulder to the elbow: ${id}`, () => {
      const [plain, rolled] = [0, 60].map((turn) => posePerson(person, placeFigure(person.body, fullPose({ both: { ...ARMS_HANG, 'shoulder.abduct': 14, 'shoulder.rotate': -turn } }))));
      assert.ok(plain !== undefined && rolled !== undefined);
      const moved = (from: number, to: number): number => {
        const ring = bodyPoints(person).filter((point) => mostlyOn(point) === 'left.upperArm' && along(person, 'left.upperArm', point.at) > from && along(person, 'left.upperArm', point.at) < to);
        return ring.reduce((sum, { of, index }) => sum + length(subtract(rolled.point(of, index), plain.point(of, index))), 0) / ring.length;
      };
      const [near, middle, far] = [moved(0, 0.2), moved(0.4, 0.6), moved(0.8, 1)];
      assert.ok(near < middle && middle < far && near < far / 4, `moved ${[near, middle, far].map((by) => by.toFixed(1)).join(', ')} cm`);
    });
  }
});

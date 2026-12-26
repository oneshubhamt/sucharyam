/** Every plan written for someone else (`content/plans/`), held to what it says of itself (PLAN §9; RESEARCH §2). */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PRODUCTION_LIMITS } from '../contracts/production-limits.ts';
import { PLANS } from '../content/plans.ts';
import { exerciseOf, latestPlans, planOf } from '../source/app/library.ts';
import { COMPONENTS, type Exercise } from '../source/domain/exercise.ts';
import { isLibraryId } from '../source/domain/library-id.ts';
import { occurrenceKey } from '../source/domain/occurrence.ts';
import type { Plan, PlanItem } from '../source/domain/plan.ts';
import { dayText } from '../source/domain/time.ts';
import { notReady, planGaps } from '../tools/readiness.ts';

const DAY = dayText(Temporal.PlainDate.from('2026-12-23'));

function faultsOf({ id, repeat, dose, exercise, slot }: PlanItem): string[] {
  const holds: readonly (readonly [boolean, string])[] = [
    [isLibraryId(id) && occurrenceKey(id, DAY, slot).length <= PRODUCTION_LIMITS.occurrenceKeyMaxChars, 'its id cannot be stored'],
    [exerciseOf(exercise.id, exercise.version) !== undefined, 'the library has no such exercise'],
    [[dose.sets, dose.each].every((amount) => Number.isInteger(amount) && amount > 0) && dose.sets <= PRODUCTION_LIMITS.sessionSetsMax, 'its dose is not one'],
    ['every' in repeat ? Number.isInteger(repeat.every) && repeat.every > 0 : 'weekdays' in repeat ? repeat.weekdays.length > 0 : repeat.timesAWeek > 0 && repeat.timesAWeek <= 7, 'it is never due'],
  ];
  return holds.filter(([held]) => !held).map(([, why]) => why);
}

describe('the plans', () => {
  it('are whole: found by id and version, each item once, and naming exercises the library has', () => {
    for (const versions of PLANS) {
      assert.deepEqual(versions.map(({ version }) => version), versions.map((_, index) => index + 1));
      for (const plan of versions) {
        assert.equal(planOf(plan.id, plan.version), plan);
        assert.ok(plan.levels.length > 0 && plan.levels.length <= PRODUCTION_LIMITS.planLevelsMax, plan.id);
        const items = plan.levels.flat();
        assert.equal(new Set(items.map(({ id }) => id)).size, items.length, plan.id);
        for (const item of items) assert.deepEqual(faultsOf(item), [], `${plan.id}: ${item.id}`);
        const lessons = plan.teaching.map(({ id }) => id);
        assert.ok(lessons.every(isLibraryId) && new Set(lessons).size === lessons.length, plan.id);
        for (const { id, title, text } of plan.teaching) assert.ok([title, ...(text?.paragraphs ?? [])].every(({ hi, kn }) => hi !== undefined && kn !== undefined) && text?.paragraphs.length !== 0, `${plan.id}: ${id}`);
      }
    }
  });

  it('of the study hold all five components of the owner’s sister at every level, and a day goes through them in order', () => {
    const plan = planOf('before-surgery');
    assert.ok(plan !== undefined);
    for (const level of plan.levels) {
      const kinds = level.map(({ exercise }) => exerciseOf(exercise.id, exercise.version)?.kind);
      assert.deepEqual(kinds.filter((kind, index) => kind !== kinds[index - 1]), [...COMPONENTS]);
    }
  });

  it('say what is missing before a patient may have them: a check of every exercise, the words for bad pain, and the teaching', () => {
    const plan = planOf('before-surgery');
    const exercise = exerciseOf('sit-to-stand');
    assert.ok(plan !== undefined && exercise !== undefined);
    const written = { by: 'A physiotherapist', on: '2027-01-10' };
    const checked = (): Exercise => ({ ...exercise, checked: written });
    const worded: Plan = {
      ...plan,
      badPain: { ...plan.badPain, words: { message: { en: 'Words' }, ...written } },
      teaching: plan.teaching.map((page) => ({ ...page, text: { paragraphs: [{ en: 'Words' }], ...written } })),
    };
    assert.deepEqual(planGaps([worded], checked), []);
    assert.deepEqual(planGaps([{ ...plan, teaching: worded.teaching }], checked), ['No words for bad pain in the plan before-surgery.']);
    assert.deepEqual(planGaps([{ ...worded, teaching: plan.teaching.map((page) => ({ ...page, text: null })) }], checked), [`${String(plan.teaching.length)} pages about the operation not written in the plan before-surgery: ${plan.teaching.map(({ id }) => id).join(', ')}.`]);
    assert.deepEqual(planGaps([{ ...worded, teaching: [] }], checked), [], 'she may want none');
    assert.match(planGaps([worded], () => exercise).join(), /^\d+ exercises no physiotherapist has checked: ankle-pumps, /u);
    assert.equal(planGaps([worded], () => undefined).length, 1, 'an exercise the library does not have is not a checked one');
    // Which of these hold today changes as people answer; that they are asked for does not.
    assert.deepEqual(notReady('study').filter((one) => planGaps(latestPlans(), exerciseOf).includes(one)), planGaps(latestPlans(), exerciseOf));
  });
});

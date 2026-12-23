/** What a programme asks for on a day (PLAN §9), against small plans of its own. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { SessionState } from '../domain/exercise-session.ts';
import { itemOfOccurrence, occurrenceKey } from '../domain/occurrence.ts';
import type { Plan, PlanItem, Repeat } from '../domain/plan.ts';
import { dayText, type IsoDay } from '../domain/time.ts';
import { lastWeek, partlySets, programmeDay, weekUpTo, type Answer } from './programme.ts';

const on = (text: string): IsoDay => dayText(Temporal.PlainDate.from(text));
/** A Monday. */
const MONDAY = on('2026-12-21');
const WEDNESDAY = on('2026-12-23');

const item = (id: string, repeat: Repeat): PlanItem => ({ id, slot: 'any-time', exercise: { id: 'sit-to-stand', version: 1 }, dose: { sets: 3, each: 10 }, repeat });
const planOf = (...levels: readonly (readonly PlanItem[])[]): Plan => ({ id: 'a-plan', version: 1, name: { en: 'A plan' }, by: 'A test', levels, badPain: { from: 7, message: { en: 'Words' }, written: null } });
const answer = (id: string, day: IsoDay, state: SessionState): Answer => ({ occ: occurrenceKey(id, day, 'any-time'), day, state });

/** The ids of what is due, or the phase if nothing can be. */
function due(plan: Plan, day: IsoDay, week: readonly Answer[] = [], from = MONDAY, level = 1): readonly string[] | string {
  const found = programmeDay(plan, { plan: { id: plan.id, version: 1 }, level, from }, day, week);
  return found.phase === 'on' ? found.due.map((one) => one.item.id) : found.phase;
}

describe('a day of a programme', () => {
  it('has what is due every day, every few days from the start, or on its weekdays, in the plan’s order', () => {
    const plan = planOf([item('daily', { every: 1 }), item('alternate', { every: 2 }), item('strength', { weekdays: [1, 3, 5] })]);
    assert.deepEqual(due(plan, MONDAY), ['daily', 'alternate', 'strength']);
    assert.deepEqual(due(plan, on('2026-12-22')), ['daily']);
    assert.deepEqual(due(plan, WEDNESDAY), ['daily', 'alternate', 'strength']);
    assert.deepEqual(due(plan, on('2026-12-22'), [], on('2026-12-22')), ['daily', 'alternate'], 'counted from the day it starts');
  });

  it('offers what is asked for so often a week until it is kept that often: partly counts, not today does not', () => {
    const plan = planOf([item('walk', { timesAWeek: 2 })]);
    const [monday, tuesday] = [answer('walk', MONDAY, 'partly'), on('2026-12-22')];
    assert.deepEqual(due(plan, WEDNESDAY, [monday, answer('walk', tuesday, 'not-today')]), ['walk']);
    assert.deepEqual(due(plan, WEDNESDAY, [monday, answer('walk', tuesday, 'done')]), []);
    assert.deepEqual(due(plan, tuesday, [monday, answer('walk', tuesday, 'done')]), ['walk'], 'what was answered today stays to be seen');
  });

  it('shows each answer beside what it is of, and the first still open as next', () => {
    const plan = planOf([item('one', { every: 1 }), item('two', { every: 1 }), item('three', { every: 1 })]);
    const found = programmeDay(plan, { plan: { id: 'a-plan', version: 1 }, level: 1, from: MONDAY }, WEDNESDAY, [answer('one', WEDNESDAY, 'not-today'), answer('three', WEDNESDAY, 'done'), answer('two', MONDAY, 'done')]);
    assert.ok(found.phase === 'on');
    assert.deepEqual(found.due.map((one) => one.answer?.state ?? null), ['not-today', null, 'done']);
    assert.equal(found.next?.item.id, 'two');
  });

  it('is of the level the person is on, and of none where the plan has no such level', () => {
    const plan = planOf([item('easy', { every: 1 })], [item('harder', { every: 1 })]);
    assert.deepEqual(due(plan, MONDAY, [], MONDAY, 2), ['harder']);
    assert.deepEqual(due(plan, MONDAY, [], MONDAY, 3), []);
  });

  it('asks for nothing before it starts, nor from the day of the operation', () => {
    const plan = planOf([item('daily', { every: 1 })]);
    assert.equal(due(plan, MONDAY, [], WEDNESDAY), 'before');
    const at = (day: IsoDay): string => programmeDay(plan, { plan: { id: 'a-plan', version: 1 }, level: 1, from: MONDAY }, day, [], WEDNESDAY).phase;
    assert.deepEqual([at(on('2026-12-22')), at(WEDNESDAY), at(on('2026-12-24'))], ['on', 'over', 'over']);
  });
});

describe('what goes with it', () => {
  it('counts a week from its Monday', () => {
    assert.deepEqual(weekUpTo(MONDAY), [MONDAY]);
    assert.deepEqual(weekUpTo(WEDNESDAY), ['2026-12-21', '2026-12-22', '2026-12-23']);
    assert.equal(weekUpTo(on('2026-12-27')).length, 7);
    assert.equal(weekUpTo(on('2027-01-01'))[0], '2026-12-28');
    for (const day of [MONDAY, WEDNESDAY, on('2026-12-27')]) assert.deepEqual(lastWeek(day), { first: '2026-12-14', last: '2026-12-20' }, day);
  });

  it('names an occurrence by its item, day and slot', () => {
    assert.equal(occurrenceKey('sit-to-stand', WEDNESDAY, 'morning'), 'sit-to-stand:2026-12-23:morning');
    assert.equal(itemOfOccurrence('sit-to-stand:2026-12-23:morning'), 'sit-to-stand');
  });

  it('asks how many sets only where fewer than all can be counted', () => {
    assert.deepEqual(partlySets({ sets: 3, each: 10 }), [1, 2]);
    assert.deepEqual(partlySets({ sets: 1, each: 10 }), []);
  });
});

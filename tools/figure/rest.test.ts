/** Every movement on every person, held to `limits.ts`; and that the check sees what it is there to see. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MOVEMENTS } from '../../content/movements.ts';
import type { Contact, Movement, PoseSpec } from '../../content/movements/movement.ts';
import { add, type Vec } from '../../source/core/motion/space.ts';
import type { Showing } from '../../source/domain/figure-showing.ts';
import { PERSON_IDS } from '../../source/domain/figure-person.ts';
import { groundFaults } from './ground.ts';
import { insideOf, type Triangle } from './inside.ts';
import type { Faults } from './limits.ts';
import { openingFaults } from './openings.ts';
import { balanceFaults, playedFaults, speedFaults, stretchFaults } from './pace.ts';
import { personFor } from './people.ts';
import { buriedFaults, crossedFaults, gripFaults, lapFaults, restFaults, strapFaults, toeFaults, widthFaults, wristFaults } from './rest.ts';
import { showingOf } from './showing.ts';
import { stageOf, type Stage } from './stage.ts';
import { finished } from './write.ts';

/** Moments looked at through each movement, besides its key poses. */
const MOMENTS = 5;

for (const [name, movement] of Object.entries(MOVEMENTS)) {
  describe(name, () => {
    for (const id of PERSON_IDS) {
      it(`rests on what holds it, whole, without a jump and in balance: ${id}`, () => {
        const stage = stageOf(personFor(id), movement);
        const shown = finished(name, id);
        assert.deepEqual([
          ...restFaults(stage, MOMENTS),
          ...buriedFaults(stage, MOMENTS),
          ...gripFaults(stage),
          ...lapFaults(stage),
          ...toeFaults(stage),
          ...crossedFaults(stage, MOMENTS),
          ...widthFaults(stage, MOMENTS),
          ...wristFaults(stage, MOMENTS),
          ...strapFaults(stage, shown, MOMENTS),
          ...speedFaults(stage),
          ...balanceFaults(stage),
          ...playedFaults(stage, shown, MOMENTS),
          ...groundFaults(stage, shown),
          ...openingFaults(stage, shown, MOMENTS),
        ], []);
      });
    }
  });
}

/** What is changed to spoil a movement: contacts left out, and angles in every key pose. */
interface Spoiled {
  readonly without?: (contact: Contact) => boolean;
  readonly middle?: PoseSpec['middle'];
  readonly both?: PoseSpec['both'];
  readonly travel?: number;
  /** How far out a hand is laid, in lengths of the arm. */
  readonly reach?: number;
  /** Hands that should close round something lie flat on it. */
  readonly flat?: true;
}
function spoiled(name: string, { without = () => false, middle, both, travel, reach, flat }: Spoiled): Stage {
  const movement = MOVEMENTS[name];
  assert.ok(movement !== undefined);
  const laid = ({ grips, ...hand }: Extract<Contact, { do: 'hand' }>): Contact => ({ ...hand, ...(reach !== undefined && { reach: [0, 0, reach] }), ...(grips && flat !== true && { grips }) });
  const keys = movement.keys.map((key) => ({ ...key, travel: travel ?? key.travel, pose: { ...key.pose, middle: { ...key.pose.middle, ...middle }, both: { ...key.pose.both, ...both } } }));
  return stageOf(personFor('female-older'), { ...movement, keys, contacts: movement.contacts.filter((contact) => !without(contact)).map((contact) => (contact.do === 'hand' ? laid(contact) : contact)) });
}
function strapped(name: string): readonly [Stage, NonNullable<Showing['strap']>] {
  const stage = spoiled(name, {});
  const { strap } = showingOf(stage);
  assert.ok(strap !== undefined);
  return [stage, strap];
}
const ofLegs = (contact: Contact): boolean => contact.do === 'leg';
const ofArms = (contact: Contact): boolean => contact.do === 'arm' || contact.do === 'hand';
const sees = (faults: Faults, what: RegExp): void => assert.ok(faults.some((fault) => what.test(fault)), `it saw only: ${faults.join('; ')}`);

describe('the check', () => {
  it('sees a part that floats, and one that sinks', () => {
    sees(restFaults(spoiled('ankle-pumps', { without: ofLegs, both: { 'hip.flex': 10 } }), 1), /^left\.heel is .* off the bed/u);
    sees(restFaults(spoiled('ankle-pumps', { without: ofLegs, both: { 'hip.flex': -15 } }), 1), /^left\.heel is .* in the bed/u);
  });

  it('sees hands off the wall they lean on, and in it', () => {
    const leans = spoiled('calf-stretch', {});
    const { wall } = leans.fitted.supports;
    assert.ok(wall?.wall !== undefined);
    const moved = (by: number): Stage => ({ ...leans, fitted: { ...leans.fitted, supports: { ...leans.fitted.supports, wall: { ...wall, wall: (wall.wall ?? 0) + by } } } });
    assert.deepEqual(restFaults(leans, 1), []);
    sees(restFaults(moved(4), 1), /^left\.hand\.heel is .* off the wall/u);
    sees(restFaults(moved(-6), 1), /^left\.hand\.heel is .* in the wall/u);
  });

  it('sees a back off the wall behind it, and in it', () => {
    const sits = spoiled('wall-sit', {});
    const { wall } = sits.fitted.supports;
    assert.ok(wall?.wall !== undefined);
    const moved = (by: number): Stage => ({ ...sits, fitted: { ...sits.fitted, supports: { ...sits.fitted.supports, wall: { ...wall, wall: (wall.wall ?? 0) + by } } } });
    assert.deepEqual(restFaults(sits, 1), []);
    sees(restFaults(moved(-4), 1), /^upper back is .* off the wall/u);
    sees(restFaults(moved(6), 1), /^upper back is .* in the wall/u);
  });

  it('sees arms in the bed, and in the body', () => {
    sees(buriedFaults(spoiled('heel-slide', { without: ofArms, both: { 'shoulder.flex': -30 } }), 1), /is in a thing/u);
    sees(buriedFaults(spoiled('heel-slide', { without: ofArms, both: { 'shoulder.abduct': -8 } }), 1), /is in the body or its clothes/u);
  });

  it('sees hands that lie flat on what they should hold, and fingers off it or in it', () => {
    const name = 'sit-to-stand-with-hands';
    sees(gripFaults(spoiled(name, { flat: true })), /fingers do not go round/u);
    const held = spoiled(name, {});
    assert.deepEqual(gripFaults(held), []);
    /** The same hands, and the end of each arm rest so much longer. */
    const longer = (by: number): Stage => ({ ...held, fitted: { ...held.fitted, pieces: held.fitted.pieces.map((piece) => (piece.shape.is === 'box' && piece.shape.tipped !== undefined ? { ...piece, shape: { ...piece.shape, size: [piece.shape.size[0], piece.shape.size[1], piece.shape.size[2] + by * 2] } } : piece)) } });
    sees(gripFaults(longer(1.5)), /fingers are .* in what they hold/u);
    sees(gripFaults(longer(-3)), /fingers are .* off what they hold/u);
  });

  it('sees toes that reach the cupboards of a counter', () => {
    const stands = spoiled('one-foot-in-front', {});
    assert.deepEqual(toeFaults(stands), []);
    const nearer = stands.fitted.pieces.map((piece) => (piece.shape.is === 'box' ? { ...piece, shape: { ...piece.shape, at: add(piece.shape.at, [0, 0, -12]) } } : piece));
    sees(toeFaults({ ...stands, fitted: { ...stands.fitted, pieces: nearer } }), /^the right foot is .* from the cupboards, one in front/u);
  });

  it('sees a foot in the other leg, a wrist folded back, and a thigh that lifts off the seat', () => {
    sees(crossedFaults(spoiled('side-leg-lift', { without: (contact) => 'on' in contact && contact.on === 'right leg' }), 5), /foot is in the other leg/u);
    sees(wristFaults(spoiled('side-leg-lift', { reach: 0.6 }), 1), /wrist is bent/u);
    sees(restFaults(spoiled('seated-knee-extension', { both: { 'hip.flex': 92 } }), 1), /thigh\.end is .* off the seat/u);
  });

  it('sees a forearm wrung thin', () => {
    sees(widthFaults(spoiled('heel-raise', { without: ofArms, both: { 'forearm.turn': 170 } }), 1), /forearm/u);
  });

  it('sees a movement too quick, and a rise with the weight behind the feet', () => {
    sees(speedFaults(spoiled('seated-knee-extension', { travel: 0.5 })), /ankle moves at/u);
    sees(balanceFaults(spoiled('sit-to-stand', { middle: { 'pelvis.tilt': 0, 'spine.flex': 0 } })), /ahead of the heel/u);
  });

  it('sees a foot off the step it should stand on, and one in it', () => {
    const climbs = spoiled('low-step-up', {});
    const { step } = climbs.fitted.supports;
    assert.ok(step !== undefined);
    const moved = (by: number): Stage => ({ ...climbs, fitted: { ...climbs.fitted, supports: { ...climbs.fitted.supports, step: { ...step, top: (x, z) => { const top = step.top(x, z); return top === null ? null : top + by; } } } } });
    assert.deepEqual(restFaults(climbs, 1), []);
    sees(restFaults(moved(-3), 1), /^right\.(?:heel|ball) is .* off the step/u);
    sees(restFaults(moved(5), 1), /^right\.(?:heel|ball) is .* in the step/u);
  });

  it('sees weight behind the feet, unless hands that never let go carry it', () => {
    const lifts = spoiled('chair-push-up', {});
    assert.deepEqual(balanceFaults(lifts), []);
    sees(balanceFaults({ ...lifts, movement: { ...lifts.movement, bears: lifts.movement.bears.filter(({ on }) => on !== 'arm rests') } }), /ahead of the heel/u);
  });

  it('sees a stretch too slight to see, one that is not held, and one that shows no pull', () => {
    const stretch = spoiled('calf-stretch', {});
    const { pull, ...pulled } = stretch.movement;
    assert.deepEqual(stretchFaults(stretch), []);
    assert.deepEqual(stretchFaults({ ...stretch, movement: pulled }), ['it shows no pull']);
    const [ready, into] = stretch.movement.keys;
    assert.ok(ready !== undefined && into !== undefined && pull !== undefined);
    const slight = stageOf(stretch.person, { ...stretch.movement, keys: [ready, { ...into, pose: ready.pose, hold: 1 }] });
    sees(stretchFaults(slight), /^nothing goes more than/u);
    sees(stretchFaults(slight), /^it is not held/u);
  });

  it('sees a walker whose foot slips, and one whose foot leaves the ground too soon', () => {
    const walking = spoiled('walking', {});
    const shown = showingOf(walking);
    assert.deepEqual(groundFaults(walking, shown), []);
    sees(groundFaults(walking, { ...shown, goesBack: (shown.goesBack ?? 0) * 0.9 }), /foot slips/u);
    const early: Movement['contacts'] = walking.movement.contacts.map((contact) => (contact.do === 'walk' ? { ...contact, down: 0.53 } : contact));
    sees(groundFaults(walking, showingOf(stageOf(walking.person, { ...walking.movement, contacts: early }))), /off the ground it stands on/u);
  });

  it('sees a strap that goes through a leg or gives, and a band that hangs loose', () => {
    const [draws, strap] = strapped('strap-heel-slide');
    const faults = (points: typeof strap.points, slack = strap.slack): Faults => strapFaults(draws, { ...showingOf(draws), strap: { points, ...(slack !== undefined && { slack }) } }, MOMENTS);
    assert.deepEqual(faults(strap.points), []);
    // Its ends crossed over: each hand holds the other's.
    const other = { 'left.hand': 'right.hand', 'right.hand': 'left.hand' } as const;
    sees(faults(strap.points.map((place) => (place.on === 'left.hand' || place.on === 'right.hand' ? { ...place, on: other[place.on] } : place))), /goes through something/u);
    // Tied to the thigh instead of the hand, it would have to stretch.
    sees(faults(strap.points.map((place) => (place.on === 'left.hand' ? { ...place, on: 'left.thigh' as const } : place))), /longer at one moment than at another/u);
    const [pulls, band] = strapped('band-knee-straightening');
    sees(strapFaults(pulls, { ...showingOf(pulls), strap: { ...band, slack: (band.slack ?? 0) + 20 } }, MOMENTS), /^the band hangs .* loose/u);
  });

  it('sees a leg that stops inside a trouser leg cut too short', () => {
    const lifting = spoiled('straight-leg-raise', {});
    assert.deepEqual(openingFaults(lifting, { hem: null }, 1), []);
    sees(openingFaults(lifting, { hem: null, cuffs: { side: 'left', at: 45 } }, 1), /^the skin of the left\.shank stops in the open/u);
  });

  it('tells inside from outside, with a side of a box missing too', () => {
    const corners: readonly Vec[] = [[0, 0, 0], [10, 0, 0], [10, 10, 0], [0, 10, 0], [0, 0, 10], [10, 0, 10], [10, 10, 10], [0, 10, 10]];
    const corner = (index: number): Vec => corners[index] ?? [0, 0, 0];
    const box = ([[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]] as const).flatMap(([a, b, c, d]): readonly Triangle[] => [
      [corner(a), corner(b), corner(c)],
      [corner(a), corner(c), corner(d)],
    ]);
    for (const surface of [box, box.slice(0, 10)]) assert.deepEqual(insideOf(surface, [[5.2, 4.7, 5.1], [15, 4.7, 5.1], [5.2, -3, 5.1]]), [true, false, false]);
  });
});

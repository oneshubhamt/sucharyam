/** Every movement on every person, held to `limits.ts`; and that the check sees what it is there to see. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SHOWINGS } from '../../content/figure/showings.ts';
import { MOVEMENTS } from '../../content/movements.ts';
import type { Contact, PoseSpec } from '../../content/movements/movement.ts';
import type { Vec } from '../../source/core/motion/space.ts';
import { PERSON_IDS } from '../../source/domain/figure-person.ts';
import { insideOf, type Triangle } from './inside.ts';
import type { Faults } from './limits.ts';
import { balanceFaults, playedFaults, speedFaults } from './pace.ts';
import { personFor } from './people.ts';
import { buriedFaults, crossedFaults, gripFaults, restFaults, widthFaults, wristFaults } from './rest.ts';
import { stageOf, type Stage } from './stage.ts';

/** Moments looked at through each movement, besides its key poses. */
const MOMENTS = 5;

for (const [name, movement] of Object.entries(MOVEMENTS)) {
  describe(name, async () => {
    const shown = await new Map(Object.entries(SHOWINGS)).get(name)?.();
    for (const id of PERSON_IDS) {
      it(`rests on what holds it, whole, without a jump and in balance: ${id}`, () => {
        const stage = stageOf(personFor(id), movement);
        assert.ok(shown !== undefined);
        assert.deepEqual([
          ...restFaults(stage, MOMENTS),
          ...buriedFaults(stage, MOMENTS),
          ...gripFaults(stage),
          ...crossedFaults(stage, MOMENTS),
          ...widthFaults(stage, MOMENTS),
          ...wristFaults(stage, MOMENTS),
          ...speedFaults(stage),
          ...balanceFaults(stage),
          ...playedFaults(stage, shown[id], MOMENTS),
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
const ofLegs = (contact: Contact): boolean => contact.do === 'leg';
const ofArms = (contact: Contact): boolean => contact.do === 'arm' || contact.do === 'hand';
const sees = (faults: Faults, what: RegExp): void => assert.ok(faults.some((fault) => what.test(fault)), `it saw only: ${faults.join('; ')}`);

describe('the check', () => {
  it('sees a part that floats, and one that sinks', () => {
    sees(restFaults(spoiled('ankle-pumps', { without: ofLegs, both: { 'hip.flex': 10 } }), 1), /^left\.heel is .* off the bed/u);
    sees(restFaults(spoiled('ankle-pumps', { without: ofLegs, both: { 'hip.flex': -15 } }), 1), /^left\.heel is .* in the bed/u);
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

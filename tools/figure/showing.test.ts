/** What a movement written down says besides its moments: when its arrows show, and how long the clothes are. */

import assert from 'node:assert/strict';
import { it } from 'node:test';
import { FEET_TOGETHER_STAND } from '../../content/movements/balance.ts';
import { SEATED_HAMSTRING_STRETCH } from '../../content/movements/seated-hamstring-stretch.ts';
import type { Movement } from '../../content/movements/movement.ts';
import type { Showing } from '../../source/domain/figure-showing.ts';
import { personFor } from './people.ts';
import { showingOf } from './showing.ts';
import { stageOf } from './stage.ts';

const shown = (movement: Movement): Showing => showingOf(stageOf(personFor('female-older'), movement));

it('shows an arrow through a whole step, and not in the hold after it', () => {
  const [apart, lifted, together] = FEET_TOGETHER_STAND.keys;
  const [cue] = shown(FEET_TOGETHER_STAND).cues;
  assert.ok(apart && lifted && together && cue && cue.until === undefined);
  assert.ok(Math.abs(cue.during[0] - apart.hold) < 1e-6);
  assert.ok(Math.abs(cue.during[1] - (apart.hold + lifted.travel + together.travel)) < 1e-6);
});

it('ends the trousers above a heel that a leg rests on, and leaves them long over feet that stand flat', () => {
  const { cuffs } = shown(SEATED_HAMSTRING_STRETCH);
  assert.ok(cuffs?.side === 'right' && cuffs.at > personFor('female-older').body.ankleHeight);
  assert.equal(shown(FEET_TOGETHER_STAND).cuffs, undefined);
});

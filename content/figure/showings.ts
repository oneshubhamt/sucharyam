/** The movements the figure can do (PLAN §10), by the name exercises give them. Each is a file of its own, read when it is first shown. Written by `npm run figure:movements`. */

import type { PersonId } from '../../source/domain/figure-person.ts';
import type { Showing } from '../../source/domain/figure-showing.ts';

export type Showings = Readonly<Record<PersonId, Showing>>;

export const SHOWINGS = {
  'ankle-pumps': async (): Promise<Showings> => (await import('./showings/ankle-pumps.ts')).SHOWN,
  'bridge': async (): Promise<Showings> => (await import('./showings/bridge.ts')).SHOWN,
  'heel-raise': async (): Promise<Showings> => (await import('./showings/heel-raise.ts')).SHOWN,
  'heel-slide': async (): Promise<Showings> => (await import('./showings/heel-slide.ts')).SHOWN,
  'quad-set': async (): Promise<Showings> => (await import('./showings/quad-set.ts')).SHOWN,
  'seated-knee-extension': async (): Promise<Showings> => (await import('./showings/seated-knee-extension.ts')).SHOWN,
  'short-arc-quad': async (): Promise<Showings> => (await import('./showings/short-arc-quad.ts')).SHOWN,
  'side-leg-lift': async (): Promise<Showings> => (await import('./showings/side-leg-lift.ts')).SHOWN,
  'sit-to-stand': async (): Promise<Showings> => (await import('./showings/sit-to-stand.ts')).SHOWN,
  'sit-to-stand-with-hands': async (): Promise<Showings> => (await import('./showings/sit-to-stand-with-hands.ts')).SHOWN,
  'straight-leg-raise': async (): Promise<Showings> => (await import('./showings/straight-leg-raise.ts')).SHOWN,
};

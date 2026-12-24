/** The check of whoever walks: a foot that is down goes with the ground, neither off it, in it nor slipping; one that swings clears it. */

import { posePerson } from '../../source/core/motion/person.ts';
import { momentAt, readTrack } from '../../source/core/motion/showing.ts';
import type { Vec } from '../../source/core/motion/space.ts';
import type { Showing } from '../../source/domain/figure-showing.ts';
import { SIDES } from '../../source/domain/figure.ts';
import { bodyPoints, mostlyOn } from './body-points.ts';
import { LIMITS, cm, inSeconds, type Faults } from './limits.ts';
import type { Stage } from './stage.ts';

/** Moments looked at through a stride: more than a phone shows. */
const MOMENTS = 160;
/** A point this near (cm) the ground is on it. */
const ON = 0.05;

/** As it is played, all the skin of each foot is asked. */
export function groundFaults({ person, movement, plan }: Stage, { track, rate, goesBack }: Showing): Faults {
  const walk = movement.contacts.find((contact) => contact.do === 'walk');
  if (walk === undefined || goesBack === undefined) return [];
  const read = readTrack(track);
  const { seconds } = plan.timeline;
  const back = goesBack / MOMENTS;
  const times = Array.from({ length: MOMENTS + 1 }, (_, index) => (index * seconds) / MOMENTS);
  const posed = times.map((at) => {
    const { frame, small } = momentAt(read, rate, person.body, at);
    return posePerson(person, frame, small);
  });
  return SIDES.flatMap((side) => {
    const foot = bodyPoints(person).filter((point) => point.part === 'skin' && /foot|toes/u.test(mostlyOn(point)) && mostlyOn(point).startsWith(side));
    const at = posed.map((one) => foot.map(({ of, index }) => one.point(of, index)));
    const lowest = at.map((points) => Math.min(...points.map(([, y]) => y)));
    const own = (index: number): number => (index / MOMENTS + (side === 'left' ? 0.5 : 0)) % 1;
    const isDown = (index: number): boolean => own(index) < walk.down;
    const faults = lowest.flatMap((low, index): Faults => {
      const when = inSeconds(times[index] ?? 0);
      if (low < -LIMITS.footing) return [`the ${side} foot is ${cm(-low)} in the ground, ${when}`];
      if (isDown(index) && low > LIMITS.footing) return [`the ${side} foot is ${cm(low)} off the ground it stands on, ${when}`];
      return own(index) > 0.72 && own(index) < 0.88 && low < LIMITS.toesClear ? [`the ${side} foot, passing the other, is only ${cm(low)} off the ground, ${when}`] : [];
    });
    /** How far what is on the ground goes otherwise than the ground does, from one moment to the next. */
    const slips = at.slice(1).map((points, index) => {
      if (!isDown(index) || !isDown(index + 1)) return 0;
      const was = at[index] ?? [];
      const touching = points.flatMap((point, which): readonly (readonly [Vec, Vec])[] => {
        const before = was[which];
        return before !== undefined && before[1] < (lowest[index] ?? 0) + ON && point[1] < (lowest[index + 1] ?? 0) + ON ? [[before, point]] : [];
      });
      const [x, z] = ([0, 2] as const).map((way) => touching.reduce((sum, [from, to]) => sum + to[way] - from[way], 0) / Math.max(1, touching.length));
      return touching.length === 0 ? 0 : Math.hypot(x ?? 0, (z ?? 0) + back);
    });
    const slipped = slips.reduce((sum, slip) => sum + slip, 0);
    return [...faults, ...(slipped > LIMITS.slip ? [`the ${side} foot slips ${cm(slipped)} on the ground in a step`] : [])];
  });
}

/**
 * The day something counts on (PLAN §9): it runs from 04:00 to 04:00 in the person's own time zone, so a
 * late dinner belongs to the day it ends. The moment is passed in; nothing here reads the clock.
 */

import { dayText, type IsoDay, type TimeZoneId } from '../domain/time.ts';
import { RULES } from './rules.ts';

export function dayOf(moment: Temporal.Instant, timeZone: TimeZoneId): IsoDay {
  const local = moment.toZonedDateTimeISO(timeZone);
  const date = local.toPlainDate();
  // The clock's own hour, not hours taken away, so a day the clocks change still starts at 04:00.
  return dayText(local.hour < RULES.dayStartHour ? date.subtract({ days: 1 }) : date);
}

/** When the next day starts, by the clock where the person is, so an app left open can show it then. */
export function nextDayStart(moment: Temporal.Instant, timeZone: TimeZoneId): Temporal.Instant {
  return Temporal.PlainDate.from(dayOf(moment, timeZone))
    .add({ days: 1 })
    .toZonedDateTime({ timeZone, plainTime: Temporal.PlainTime.from({ hour: RULES.dayStartHour }) })
    .toInstant();
}

/** Whole days from one day to another; negative if `to` is earlier. */
export function daysBetween(from: IsoDay, to: IsoDay): number {
  return Temporal.PlainDate.from(from).until(Temporal.PlainDate.from(to), { largestUnit: 'day' }).days;
}

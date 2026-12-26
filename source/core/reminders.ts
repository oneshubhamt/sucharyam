/**
 * Reminders in the phone's own calendar (PLAN §11). An app on the web cannot ring while it is closed, so each slot of the
 * day becomes an event that repeats every day. It is named only by the app: a calendar shows on the lock screen, so
 * nothing in it says anything of health, exercise or a study (SECURITY §5).
 *
 * An iPhone is given one calendar file with them all; Google's calendar, which opens no file on a phone, one link for each.
 */

import { canonicalJson } from '../domain/kinds.ts';
import { SLOTS, type PlanItem, type SlotId } from '../domain/plan.ts';
import { isClockTime, type ClockTime, type Ring } from '../domain/reminders.ts';
import { dayText, type IsoDay } from '../domain/time.ts';
import { daysBetween } from './day.ts';
import { RULES } from './rules.ts';

/** The slots of the day these exercises stand in, in the day's order. */
export const slotsOf = (items: readonly PlanItem[]): readonly SlotId[] => SLOTS.filter((slot) => items.some((item) => item.slot === slot));

const HOURS: { readonly [K in SlotId]: number } = {
  'any-time': RULES.reminderAnyTimeHour,
  morning: RULES.reminderMorningHour,
  afternoon: RULES.reminderAfternoonHour,
  evening: RULES.reminderEveningHour,
};

/** The time a slot's reminder is offered at. */
export function firstTime(slot: SlotId): ClockTime {
  const time = `${String(HOURS[slot]).padStart(2, '0')}:00`;
  if (!isClockTime(time)) throw new RangeError(`The rules have no time for ${slot}.`);
  return time;
}

/** Exercises for before an operation end the day before it, and so do their reminders. */
export function ringAt(slot: SlotId, time: ClockTime, operationDay: IsoDay | undefined): Ring {
  return { slot, time, ...(operationDay === undefined ? {} : { until: dayText(Temporal.PlainDate.from(operationDay).subtract({ days: 1 })) }) };
}

/** How reminders stand beside what the calendar was given: `changed` if it has an older one for any of them. */
export type RingState = 'new' | 'given' | 'changed';
export function ringsState(rings: readonly Ring[], given: readonly Ring[]): RingState {
  const before = rings.map((ring) => given.find(({ slot }) => slot === ring.slot));
  if (before.every((one) => one === undefined)) return 'new';
  return before.every((one, at) => one !== undefined && canonicalJson(one) === canonicalJson(rings[at])) ? 'given' : 'changed';
}

/** A reminder as a calendar takes it: its first moment, by the clock wherever the phone is, and on how many days it rings (`null`: every day from then on). */
interface CalendarEvent {
  /** `20261225T100000` */
  readonly start: string;
  readonly days: number | null;
}

const stamp = (at: Temporal.PlainDateTime): string => at.toString({ smallestUnit: 'second', calendarName: 'never' }).replace(/[-:]/gu, '');
const startOf = ({ time }: Ring, from: IsoDay): Temporal.PlainDateTime => Temporal.PlainDate.from(from).toPlainDateTime(Temporal.PlainTime.from(time));

/** `ring` as it rings from the day `from`. */
export const eventOf = (ring: Ring, from: IsoDay): CalendarEvent => ({
  start: stamp(startOf(ring, from)),
  days: ring.until === undefined ? null : Math.max(1, daysBetween(from, ring.until) + 1),
});

/** A count of days means the same to every calendar, where a last moment does not. */
const repeats = ({ days }: CalendarEvent): string => `RRULE:FREQ=DAILY${days === null ? '' : `;COUNT=${String(days)}`}`;

/** The address that opens Google's calendar with one reminder ready to save. */
export function googleAddress(ring: Ring, from: IsoDay, name: string): string {
  const event = eventOf(ring, from);
  const end = stamp(startOf(ring, from).add({ minutes: RULES.reminderMinutes }));
  const asked = { action: 'TEMPLATE', text: name, dates: `${event.start}/${end}`, recur: repeats(event) };
  return `https://calendar.google.com/calendar/render?${Object.entries(asked).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&')}`;
}

/*
 * What follows also runs in the service worker, which has no Temporal on the phones that need the fallback for it.
 */

/** The calendar file, made at `made` (an instant as text). `newId` gives each event a name of its own, so that adding it again never changes or hides another. */
export function calendarText(events: readonly CalendarEvent[], name: string, made: string, newId: () => string): string {
  const madeAt = made.replace(/[-:]|\.\d+/gu, '');
  const lines = events.flatMap((event) => [
    'BEGIN:VEVENT',
    `UID:${newId()}`,
    `DTSTAMP:${madeAt}`,
    `DTSTART:${event.start}`,
    `DURATION:PT${String(RULES.reminderMinutes)}M`,
    repeats(event),
    `SUMMARY:${name}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${name}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
  ]);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${name}//EN`, ...lines, 'END:VCALENDAR', ''].join('\r\n');
}

/** The reminders as an address carries them to the service worker: times and days, and nothing else. */
export const calendarQuery = (events: readonly CalendarEvent[]): string => `?${events.map(({ start, days }) => (days === null ? start : `${start}-${String(days)}`)).join('_')}`;

/** Whether `20261225T100000` is a day and a time that there are. */
function isMoment(start: string): boolean {
  const text = start.replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})$/u, '$1-$2-$3T$4:$5:$6.000Z');
  const at = new Date(text);
  return !Number.isNaN(at.getTime()) && at.toISOString() === text;
}

/** The reminders an address asks for, or `null` if it is not one that `calendarQuery` makes. */
export function readCalendarQuery(query: string): readonly CalendarEvent[] | null {
  const parts = query.slice(1).split('_');
  if (parts.length > SLOTS.length) return null;
  const events: CalendarEvent[] = [];
  for (const part of parts) {
    const [, start, days] = /^(\d{8}T\d{6})(?:-([1-9]\d{0,3}))?$/u.exec(part) ?? [];
    if (start === undefined || !isMoment(start)) return null;
    events.push({ start, days: days === undefined ? null : Number(days) });
  }
  return events;
}

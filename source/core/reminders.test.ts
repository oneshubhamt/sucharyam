/** Reminders for the phone's calendar (PLAN §11): what the calendar is given, and that it names nothing but the app. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SLOTS } from '../domain/plan.ts';
import { isClockTime, type ClockTime } from '../domain/reminders.ts';
import { dayText, type IsoDay } from '../domain/time.ts';
import { calendarQuery, calendarText, eventOf, firstTime, googleAddress, readCalendarQuery, ringAt, ringsState } from './reminders.ts';

const on = (text: string): IsoDay => dayText(Temporal.PlainDate.from(text));
const at = (text: string): ClockTime => {
  assert.ok(isClockTime(text), text);
  return text;
};
const FROM = on('2026-12-25');

/** A calendar's lines, unfolded and split at their first colon. */
const linesOf = (text: string): readonly string[] => text.split('\r\n');

describe('a reminder', () => {
  it('is offered at a time for every slot, and ends the day before the operation', () => {
    for (const slot of SLOTS) assert.ok(isClockTime(firstTime(slot)), slot);
    assert.deepEqual(ringAt('morning', at('07:30'), undefined), { slot: 'morning', time: '07:30' });
    assert.deepEqual(ringAt('morning', at('07:30'), on('2027-01-01')), { slot: 'morning', time: '07:30', until: '2026-12-31' });
  });

  it('is known for what the calendar was given, or for changed since', () => {
    const [morning, evening] = [ringAt('morning', at('08:00'), undefined), ringAt('evening', at('18:00'), undefined)];
    assert.equal(ringsState([morning, evening], []), 'new');
    assert.equal(ringsState([morning, evening], [evening, morning]), 'given');
    assert.equal(ringsState([morning, evening], [morning]), 'changed');
    assert.equal(ringsState([ringAt('morning', at('09:00'), undefined)], [morning]), 'changed');
    assert.equal(ringsState([ringAt('morning', at('08:00'), on('2027-01-01'))], [morning]), 'changed');
  });
});

describe('the calendar file', () => {
  it('rings every day by the clock where the phone is, for as many days as there are, and says only the name of the app', () => {
    const rings = [ringAt('morning', at('08:00'), on('2026-12-31')), ringAt('evening', at('18:15'), undefined)];
    let made = 0;
    const text = calendarText(rings.map((ring) => eventOf(ring, FROM)), 'SwasthOS', '2026-12-24T12:30:45.678Z', () => `id-${String((made += 1))}`);
    const lines = linesOf(text);
    assert.deepEqual([lines[0], lines[1], lines.at(-2), lines.at(-1)], ['BEGIN:VCALENDAR', 'VERSION:2.0', 'END:VCALENDAR', '']);
    assert.ok(!text.replaceAll('\r\n', '').includes('\n'));
    assert.deepEqual(lines.filter((line) => line.startsWith('DTSTART')), ['DTSTART:20261225T080000', 'DTSTART:20261225T181500']);
    assert.deepEqual(lines.filter((line) => line.startsWith('DTSTAMP')), ['DTSTAMP:20261224T123045Z', 'DTSTAMP:20261224T123045Z'], 'the moment it was made, in UTC');
    // The 25th to the 30th, the day before the operation: six days.
    assert.deepEqual(lines.filter((line) => line.startsWith('RRULE')), ['RRULE:FREQ=DAILY;COUNT=6', 'RRULE:FREQ=DAILY']);
    assert.equal(new Set(lines.filter((line) => line.startsWith('UID'))).size, 2);
    assert.equal(lines.filter((line) => line === 'BEGIN:VALARM').length, 2);
    for (const line of lines.filter((one) => /^(?:SUMMARY|DESCRIPTION)/u.test(one))) assert.match(line, /^(?:SUMMARY|DESCRIPTION):SwasthOS$/u);
    assert.ok(!/health|exercise|study|knee|physio|location|url/iu.test(text), text);
  });

  it('is asked for by an address that can say times and days, and nothing else', () => {
    const events = [eventOf(ringAt('morning', at('08:00'), on('2026-12-31')), FROM), eventOf(ringAt('evening', at('18:15'), undefined), FROM)];
    assert.equal(calendarQuery(events), '?20261225T080000-6_20261225T181500');
    assert.deepEqual(readCalendarQuery(calendarQuery(events)), events);
    for (const other of ['', '?', '?SUMMARY:Hello', '?20261225T080000%0D%0ASUMMARY', '?20261225T080000-0', '?20261225T080000_', '?20261325T080000', '?20260230T080000', '?20261225T250000', `?${Array.from({ length: 5 }, () => '20261225T080000').join('_')}`]) {
      assert.equal(readCalendarQuery(other), null, other);
    }
  });

  it('is a link for Google’s calendar, one reminder at a time', () => {
    const address = new URL(googleAddress(ringAt('evening', at('23:55'), on('2026-12-31')), FROM, 'SwasthOS'));
    assert.equal(address.origin, 'https://calendar.google.com');
    assert.deepEqual(Object.fromEntries(address.searchParams), { action: 'TEMPLATE', text: 'SwasthOS', dates: '20261225T235500/20261226T000500', recur: 'RRULE:FREQ=DAILY;COUNT=6' });
  });
});

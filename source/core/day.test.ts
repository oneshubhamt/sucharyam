/** The day runs from 04:00 to 04:00 in the person's own time zone (PLAN §9), also where the clocks change. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isIsoDay, timeZoneOf, type IsoDay } from '../domain/time.ts';
import { dayOf, daysBetween, nextDayStart } from './day.ts';

const KOLKATA = timeZoneOf('Asia/Kolkata');

function at(local: string, zone = 'Asia/Kolkata'): Temporal.Instant {
  return Temporal.PlainDateTime.from(local).toZonedDateTime(zone).toInstant();
}

/** When the next day starts, as the clock there shows it. */
function next(local: string, zone: string): string {
  return nextDayStart(at(local, zone), timeZoneOf(zone)).toZonedDateTimeISO(zone).toPlainDateTime().toString();
}

function day(text: string): IsoDay {
  assert.ok(isIsoDay(text));
  return text;
}

describe('the day something counts on', () => {
  it('starts at 04:00: a minute before still belongs to the day before', () => {
    assert.equal(dayOf(at('2026-12-22T03:59:59.999'), KOLKATA), '2026-12-21');
    assert.equal(dayOf(at('2026-12-22T04:00'), KOLKATA), '2026-12-22');
    assert.equal(dayOf(at('2026-12-22T23:59'), KOLKATA), '2026-12-22');
    assert.equal(dayOf(at('2027-01-01T01:00'), KOLKATA), '2026-12-31', 'over a new year');
  });

  it("is the person's own, wherever the moment falls elsewhere", () => {
    const moment = at('2026-12-22T05:00');
    assert.equal(dayOf(moment, timeZoneOf('America/New_York')), '2026-12-21');
  });

  it('starts at 04:00 by the clock on the days the clocks change', () => {
    const zone = 'Europe/London';
    for (const date of ['2026-03-29', '2026-10-25']) {
      assert.equal(dayOf(at(`${date}T04:00`, zone), timeZoneOf(zone)), date);
      assert.notEqual(dayOf(at(`${date}T03:59`, zone), timeZoneOf(zone)), date);
    }
  });

  it('says when the next day starts: always later, never a day away twice, on the days the clocks change too', () => {
    assert.equal(next('2026-12-22T03:59', 'Asia/Kolkata'), '2026-12-22T04:00:00');
    assert.equal(next('2026-12-22T04:00', 'Asia/Kolkata'), '2026-12-23T04:00:00', 'at 04:00 the new day has started');
    assert.equal(next('2026-12-31T23:00', 'Asia/Kolkata'), '2027-01-01T04:00:00');
    assert.equal(next('2026-03-28T12:00', 'Europe/London'), '2026-03-29T04:00:00', 'the clocks go forward that night');
    assert.equal(next('2026-10-24T12:00', 'Europe/London'), '2026-10-25T04:00:00', 'and back');
  });

  it('counts whole days between two days, over months and years, negative going back', () => {
    assert.equal(daysBetween(day('2026-12-22'), day('2027-02-10')), 50);
    assert.equal(daysBetween(day('2027-02-10'), day('2026-12-22')), -50);
    assert.equal(daysBetween(day('2026-12-22'), day('2026-12-22')), 0);
  });
});

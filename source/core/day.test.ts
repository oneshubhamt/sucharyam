/** The day runs from 04:00 to 04:00 in the person's own time zone (PLAN §9), also where the clocks change. */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isIsoDay, timeZoneOf, type IsoDay } from '../domain/time.ts';
import { dayOf, daysBetween } from './day.ts';

const KOLKATA = timeZoneOf('Asia/Kolkata');

function at(local: string, zone = 'Asia/Kolkata'): Temporal.Instant {
  return Temporal.PlainDateTime.from(local).toZonedDateTime(zone).toInstant();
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

  it('counts whole days between two days, over months and years, negative going back', () => {
    assert.equal(daysBetween(day('2026-12-22'), day('2027-02-10')), 50);
    assert.equal(daysBetween(day('2027-02-10'), day('2026-12-22')), -50);
    assert.equal(daysBetween(day('2026-12-22'), day('2026-12-22')), 0);
  });
});

/**
 * Reminders for whoever is on a programme (PLAN §11), part of "set up for someone else": one time for each slot of the day
 * the exercises stand in, handed to the phone's own calendar, which is what rings. An Android phone's calendar is opened
 * with one reminder at a time; any other is given one file with them all, by the service worker, since an iPhone offers
 * to add only a file that comes from an address.
 *
 * What the calendar was given is noted, so that the app can say when it is no longer right. It cannot look into it.
 */

import { CALENDAR_ADDRESS } from '../../../contracts/canonical-identities.ts';
import { noteReminders } from '../../app/reminders.ts';
import { itemsAt } from '../../core/programme.ts';
import { calendarQuery, calendarText, eventOf, firstTime, googleAddress, ringAt, ringsState, slotsOf, type RingState } from '../../core/reminders.ts';
import { EDITION } from '../../domain/edition.ts';
import type { SlotId } from '../../domain/plan.ts';
import { isClockTime, type ClockTime, type Ring } from '../../domain/reminders.ts';
import { action, field } from '../kit/controls.ts';
import { el } from '../kit/dom.ts';
import { saveFile } from '../kit/share.ts';
import { card, line, type Tone } from '../kit/surfaces.ts';
import type { TextKey } from '../kit/words/words.ts';
import type { Now } from './programme.ts';
import type { ScreenView } from './screen.ts';

/** Times chosen here and not handed to the calendar yet, for one person. */
let chosen: { readonly by: string; readonly times: Partial<Record<SlotId, ClockTime>> } | null = null;

const SAYS: { readonly [K in RingState]: { readonly key: TextKey; readonly tone: Tone } | null } = {
  new: null,
  given: { key: 'reminders.given', tone: 'info' },
  changed: { key: 'reminders.changed', tone: 'caution' },
};

const android = (): boolean => /Android/u.test(navigator.userAgent);

/** The way into the calendar: a link, so that a phone opens what it leads to as it opens any other. */
function adding(view: ScreenView, id: string, rings: readonly Ring[]): HTMLElement {
  const { words, today } = view;
  const note = (): void => {
    void view.act(null, noteReminders(rings));
  };
  const [first] = rings;
  if (android() && first !== undefined) {
    const link = el('a', { class: 'button secondary', id, href: googleAddress(first, today, EDITION.name), target: '_blank', rel: 'noopener noreferrer' }, [words['reminders.add']]);
    link.addEventListener('click', note);
    return link;
  }
  const events = rings.map((ring) => eventOf(ring, today));
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller !== null) {
    const link = el('a', { class: 'button secondary', id, href: `${CALENDAR_ADDRESS}${calendarQuery(events)}` }, [words['reminders.add']]);
    link.addEventListener('click', note);
    return link;
  }
  return action('secondary', [words['reminders.add']], () => {
    saveFile(`${EDITION.name}.ics`, calendarText(events, EDITION.name, new Date().toISOString(), () => crypto.randomUUID()), 'text/calendar');
    note();
  }, { id });
}

/** The card, or nothing where there is nothing to be reminded of and nothing left in the calendar. */
export function remindersCard(view: ScreenView, now: Now | null): readonly HTMLElement[] {
  const { words, reminders: given, profile, canWrite } = view;
  const slots = now === null || now.phase === 'over' ? [] : slotsOf(itemsAt(now.plan, now.level));
  const left = given.filter(({ slot }) => !slots.includes(slot));
  if (!canWrite || (slots.length === 0 && left.length === 0)) return [];

  const ringOf = (slot: SlotId): Ring => {
    const time = (chosen?.by === profile.id ? chosen.times[slot] : undefined) ?? given.find((ring) => ring.slot === slot)?.time ?? firstTime(slot);
    return ringAt(slot, time, view.study.setup?.operationDay);
  };
  /** The times of these slots, then how the calendar stands and the way into it, which follow what is typed. */
  const together = (these: readonly SlotId[], id: string): readonly HTMLElement[] => {
    const way = el('div', { class: 'stack' });
    const draw = (): void => {
      const rings = these.map(ringOf);
      const says = SAYS[ringsState(rings, given)];
      way.replaceChildren(...(says === null ? [] : [line(words[says.key], says.tone)]), adding(view, id, rings));
    };
    draw();
    const times = these.map((slot) =>
      field({
        id: `reminder-${slot}`,
        label: words[`reminders.${slot}`],
        value: ringOf(slot).time,
        type: 'time',
        onInput: (value) => {
          if (!isClockTime(value)) return;
          chosen = { by: profile.id, times: { ...(chosen?.by === profile.id ? chosen.times : {}), [slot]: value } };
          draw();
        },
      }),
    );
    return [...times, way];
  };
  const asked = slots.length === 0 ? [] : [
    el('p', {}, [words['reminders.line']]),
    ...(android() ? slots.flatMap((slot) => together([slot], `reminder-add-${slot}`)) : together(slots, 'reminder-add')),
    ...(android() ? [el('p', { class: 'muted' }, [words['reminders.google']])] : []),
  ];
  const over = left.length === 0 ? [] : [
    line(words['reminders.over'], 'caution'),
    action('quiet', [words['reminders.deleted']], () => {
      void view.act(null, noteReminders([], left.map(({ slot }) => slot)));
    }, { id: 'reminder-deleted' }),
  ];
  return [card('reminders', words['reminders.title'], [el('div', { class: 'stack' }, [...asked, ...over])])];
}

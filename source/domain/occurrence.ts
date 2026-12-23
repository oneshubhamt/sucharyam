/**
 * An occurrence (PLAN §9): one item of a plan, on one day, in one slot. Its key, `item:day:slot`, is what a session
 * records, so its form never changes.
 */

import type { SlotId } from './plan.ts';
import type { IsoDay } from './time.ts';

export const occurrenceKey = (item: string, day: IsoDay, slot: SlotId): string => `${item}:${day}:${slot}`;

/** The plan's item a key names. */
export const itemOfOccurrence = (key: string): string => key.slice(0, key.indexOf(':'));

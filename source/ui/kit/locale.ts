/**
 * How numbers and dates are written in each language: India's own forms, from the browser. Digits are the
 * browser's default for the language (Latin ones); which digits the owner's mother reads best is decided
 * with her in phase 2 (STATUS §3).
 */

import type { Language } from '../../domain/choices.ts';
import type { IsoDay, IsoInstant } from '../../domain/time.ts';

const LOCALES: { readonly [K in Language]: string } = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' };

/** The order languages are offered in, at first run and in settings: Hindi first (PLAN §5). */
export const LANGUAGE_ORDER = ['hi', 'en', 'kn'] as const satisfies readonly Language[];

export function localeOf(lang: Language): string {
  return LOCALES[lang];
}

/** A day as Today heads it: the weekday, the date and the month ("Tuesday, 22 December"). */
export function dayName(day: IsoDay, lang: Language): string {
  return Temporal.PlainDate.from(day).toLocaleString(localeOf(lang), { weekday: 'long', day: 'numeric', month: 'long' });
}

/** Two days as a stretch of time, as each language writes it: "14 – 20 December". */
export function dayRange(first: IsoDay, last: IsoDay, lang: Language): string {
  return new Intl.DateTimeFormat(localeOf(lang), { day: 'numeric', month: 'long', timeZone: 'UTC' }).formatRange(new Date(`${first}T00:00Z`), new Date(`${last}T00:00Z`));
}

/** A date in full, with its year. */
export function fullDate(day: IsoDay, lang: Language): string {
  return Temporal.PlainDate.from(day).toLocaleString(localeOf(lang), { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
}

/** When something happened, by the clock here: the date and the time. */
export function momentText(at: IsoInstant, lang: Language): string {
  // Each by itself: a browser that joins them puts words of its own between and after, which a line around them cannot know.
  const [instant, locale] = [Temporal.Instant.from(at), localeOf(lang)];
  return `${instant.toLocaleString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}, ${instant.toLocaleString(locale, { hour: 'numeric', minute: '2-digit' })}`;
}

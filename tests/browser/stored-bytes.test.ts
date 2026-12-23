/**
 * Nothing a person records lies readable in the browser's storage (SECURITY §3, §7), in a real browser: after a
 * person, a study setup, sessions and measurements are saved, every value of every store of every database, and
 * localStorage, is searched for what was saved, as text and as bytes.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Page } from 'playwright';
import { DATABASES, LOCAL_STORAGE_KEYS } from '../../contracts/canonical-identities.ts';
import { SETTING_KEYS } from '../../source/domain/settings.ts';
import { asText } from './as-text.ts';
import type { Step } from './harness.ts';
import { journey, makePerson, openApp, openedEntries, openHarness, rootOf, run } from './pages.ts';

const NAME = 'Shakuntala माँ';
const AT = '2026-11-03T06:17:41.123Z';
const DAY = '2026-11-03';
const SESSION = {
  at: AT,
  day: DAY,
  occ: `sit-to-stand:${DAY}:morning`,
  state: 'partly',
  plan: { id: 'before-surgery', version: 3 },
  exercise: { id: 'chair-rise', version: 2 },
  did: { sets: 2, each: 9 },
  supervised: true,
  pain: 2,
} as const;
const STEPS: readonly Step[] = [
  { op: 'create', kind: 'study-setup', content: { code: 'TKR-012', operationDay: '2027-02-10', logs: ['weekly-steps'] } },
  { op: 'create', kind: 'session', content: SESSION },
  { op: 'create', kind: 'session', content: { ...SESSION, state: 'not-today', pain: 0 } },
  { op: 'create', kind: 'measurement', content: { at: AT, day: DAY, measure: 'weekly-steps', value: 21507, site: 'knee:left', how: 'questionnaire' } },
];

/** What was saved, a piece at a time: names, codes, days, moments, answers, and the words that say what they are. */
const SAVED = [
  'Shakuntala', 'माँ', 'TKR-012', '2027-02-10', 'weekly-steps', AT, DAY, 'sit-to-stand', ':morning', 'partly', 'not-today', 'before-surgery',
  'chair-rise', '"sets":2', 'supervised', '"pain"', '"value":21507', 'knee:left', 'questionnaire', 'study-setup', 'session', 'measurement', 'Asia/Kolkata',
] as const;

/** Where in `texts` a piece can be read: in the text itself, or in bytes as UTF-8 or as UTF-16 either way round. */
function found(texts: Readonly<Record<string, string>>, piece: string): string[] {
  const utf16 = Buffer.from(piece, 'utf16le');
  const forms = [piece, JSON.stringify(piece).slice(1, -1), ...[Buffer.from(piece, 'utf8'), utf16, Buffer.from(utf16).swap16()].map((bytes) => bytes.toString('hex'))];
  return Object.entries(texts).filter(([, text]) => forms.some((form) => text.includes(form))).map(([where]) => where);
}

async function everything(page: Page): Promise<Readonly<Record<string, string>>> {
  return page.evaluate(async () => window.harness.everything());
}

describe('the stored bytes', () => {
  it('hold nothing of what was saved, in any store of any database or in localStorage', async () => {
    await journey(async (context) => {
      const harness = await openHarness(context);
      const profile = await makePerson(harness, { name: NAME, lang: 'hi', presentation: 'simple', theme: 'dark', scale: 1.375 });
      assert.equal((await run(harness, profile, STEPS)).status, 'written');
      const app = await openApp(context);
      assert.equal((await rootOf(app)).start, 'ready', 'the app has read it, and stored what it stores');
      const stored = await everything(harness);

      const person = `${DATABASES.person.name}${profile}`;
      assert.deepEqual(
        Object.keys(stored).sort(),
        [
          ...DATABASES.device.stores.map((store) => `${DATABASES.device.name} ${store}`),
          ...DATABASES.person.stores.map((store) => `${person} ${store}`),
          ...Object.values(LOCAL_STORAGE_KEYS).map((key) => `localStorage ${key}`),
        ].sort(),
        'every place was searched, and there is no other',
      );
      for (const piece of SAVED) assert.deepEqual(found(stored, piece), [], piece);

      // This device's id says what the device is. It is kept where the app's bookkeeping needs it, and beside no entry.
      const { device } = await harness.evaluate(() => ({ device: /inst_[a-z]+_[a-z]+/u.exec(JSON.stringify(Object.entries(localStorage)))?.[0] ?? '' }));
      assert.ok(device.length > 0);
      const bookkeeping = [`${DATABASES.device.name} device`, `${person} meta`, `localStorage ${LOCAL_STORAGE_KEYS.storageHealth}`];
      assert.deepEqual(found(stored, device).filter((where) => !bookkeeping.includes(where)), []);
      // Of the look, one word can be read, so that the page opens in it.
      assert.deepEqual(found(stored, 'dark'), [`localStorage ${LOCAL_STORAGE_KEYS.theme}`]);
      for (const look of ['1.375', '"hi"', 'simple']) assert.deepEqual(found(stored, look), [], look);
      // Of a setting, only which it is.
      for (const key of SETTING_KEYS) assert.ok(found(stored, key).includes(`${person} settings`), key);

      // The search does find what is there to be found: in the same entries once opened, with this device's id among them.
      const kinds = ['profile', 'study-setup', 'session', 'measurement'];
      const opened = Object.fromEntries(await Promise.all(kinds.map(async (kind) => [kind, await asText(await openedEntries(harness, profile, kind))] as const)));
      assert.deepEqual([...SAVED, device].filter((piece) => piece !== 'Asia/Kolkata' && found(opened, piece).length === 0), []);
      // And in bytes, however they are written.
      for (const encoding of ['utf8', 'utf16le'] as const) {
        const bytes = await asText(new Uint8Array(Buffer.from(`xx${JSON.stringify(SESSION)}${NAME}`, encoding)));
        assert.deepEqual(['partly', '"pain"', DAY, 'माँ'].filter((piece) => found({ bytes }, piece).length === 0), [], encoding);
      }
    });
  });
});

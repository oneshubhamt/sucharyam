/**
 * The service worker (BUILD §2): it keeps the app's own files so the app opens with no network. It is
 * never a data authority: it holds no one's records and answers only for the files the build listed.
 *
 * - **Installing** fetches the version's `now` files (the shell and every screen) into a cache of its
 *   own, each checked against the hash the build gave, or takes them from the last version's cache where
 *   they are the same. If any fails, the version is not installed and the one in use stays.
 * - **`later` files** (the fonts, the Temporal fallback, the library) are kept as they are first used.
 *   The Temporal fallback is kept at once by a browser that lacks Temporal, which cannot start without it.
 * - **A new version waits** until every window of the old one has closed, or the page asks it to take
 *   over because the person chose to update. The first version ever installed takes over at once.
 * - **Reminders:** at one address it makes the file that a phone's calendar takes (`core/reminders.ts`), from the times in
 *   the address and nothing else. An iPhone offers to add only a file that comes from an address.
 * - **Taking over** keeps one version back, so another tab still showing it can load its screens.
 */

import { CACHES, CALENDAR_ADDRESS } from '../../contracts/canonical-identities.ts';
import { calendarText, readCalendarQuery } from '../core/reminders.ts';
import { EDITION } from '../domain/edition.ts';
import { readWorkerMessage } from '../domain/worker-message.ts';

declare const self: ServiceWorkerGlobalScope;

/** One of the app's files: its path from the app's root (`''` is the page itself) and its hash. */
export interface AppFile {
  readonly path: string;
  /** `sha256-<base64>`, which the browser checks as it fetches. */
  readonly integrity: string;
  /** `now`: kept when the version installs. `later`: when first used. `no-temporal`: now, where Temporal is missing. */
  readonly keep: 'now' | 'later' | 'no-temporal';
}

/** What the build puts at the top of the built worker (`tools/build-app.ts`). */
declare const APP_BUILD: { readonly fingerprint: string; readonly files: readonly AppFile[] };

const CACHE = `${CACHES.app}${APP_BUILD.fingerprint}`;
const ROOT = self.registration.scope;
const FILES = new Map(APP_BUILD.files.map((file) => [new URL(file.path, ROOT).href, file]));

/** Fetches one of the app's files, asking the server whether its copy is current, and refuses any other bytes. */
async function fetchFile(url: string, file: AppFile): Promise<Response> {
  const response = await fetch(url, { cache: 'no-cache', integrity: file.integrity, credentials: 'same-origin' });
  if (!response.ok) throw new Error(`${file.path} answered ${String(response.status)}`);
  return response;
}

async function install(): Promise<void> {
  const existed = await caches.has(CACHE);
  try {
    await fill();
  } catch (error) {
    if (!existed) await caches.delete(CACHE);
    throw error;
  }
}

async function fill(): Promise<void> {
  const cache = await caches.open(CACHE);
  const lacksTemporal = !Reflect.has(self, 'Temporal');
  await Promise.all(
    [...FILES].map(async ([url, file]) => {
      // Files in assets/ are named by their content, so the same name in any cache is the same file.
      const held = file.path.startsWith('assets/') ? await caches.match(url) : undefined;
      if (held !== undefined) await cache.put(url, held);
      else if (file.keep === 'now' || (file.keep === 'no-temporal' && lacksTemporal)) await cache.put(url, await fetchFile(url, file));
    }),
  );
}

async function activate(): Promise<void> {
  const others = (await caches.keys()).filter((name) => name.startsWith(CACHES.app) && name !== CACHE);
  await Promise.all(others.slice(0, -1).map((name) => caches.delete(name)));
  await self.clients.claim();
}

async function keep(paths: readonly string[]): Promise<void> {
  const cache = await caches.open(CACHE);
  await Promise.all(
    paths.map(async (path) => {
      const { href } = new URL(path, ROOT);
      const file = FILES.get(href);
      if (file !== undefined && (await cache.match(href)) === undefined) await cache.put(href, await fetchFile(href, file));
    }),
  );
}

/** The app's file from this version's cache (or, for an older tab's screen, the last one's), else from the network. */
async function answer(event: FetchEvent, url: string): Promise<Response> {
  const cache = await caches.open(CACHE);
  const held = (await cache.match(url)) ?? (url.startsWith(`${ROOT}assets/`) ? await caches.match(url) : undefined);
  if (held !== undefined) return held;
  const file = FILES.get(url);
  if (file === undefined) return fetch(event.request);
  // Not the file the build made, perhaps from a newer deployment: the browser's own request decides.
  const fetched = await fetchFile(url, file).catch(() => null);
  if (fetched === null) return fetch(event.request);
  // Kept before it is handed over, so whoever has it can count on it being there. A full disk must not cost them the file itself.
  await cache.put(url, fetched.clone()).catch(() => null);
  return fetched;
}

/** The reminders the address asks for, or an answer that there are none. */
function calendar(query: string): Response {
  const asked = readCalendarQuery(query);
  if (asked === null) return new Response(null, { status: 404 });
  const headers = { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `inline; filename="${EDITION.name}.ics"`, 'X-Content-Type-Options': 'nosniff' };
  return new Response(calendarText(asked, EDITION.name, new Date().toISOString(), () => crypto.randomUUID()), { headers });
}

self.addEventListener('install', (event) => {
  event.waitUntil(install());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(activate());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.href.startsWith(`${ROOT}${CALENDAR_ADDRESS}`)) {
    event.respondWith(calendar(url.search));
    return;
  }
  url.search = '';
  url.hash = '';
  // Every address of the app is the one page (`#/today`), so opening it is asking for the page.
  const href = url.href === new URL('index.html', ROOT).href ? ROOT : url.href;
  if (FILES.has(href) || href.startsWith(`${ROOT}assets/`)) event.respondWith(answer(event, href));
});

self.addEventListener('message', (event) => {
  const message = readWorkerMessage(event.data);
  if (message?.ask === 'activate') event.waitUntil(self.skipWaiting());
  // A file that cannot be fetched now is kept when it is next used.
  if (message?.ask === 'keep') event.waitUntil(keep(message.paths).catch(() => null));
});

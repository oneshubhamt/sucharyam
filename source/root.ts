/**
 * The composition root: the one module that wires the data layer to the rest (BUILD §1). `main.ts`
 * imports it and calls `start` once Temporal is there, or its fallback could not be fetched. Loading it
 * does nothing else, so no module it imports may use Temporal while it loads: only once `start` runs.
 *
 * It starts the app:
 *
 * 1. The start-up capability check names any feature the browser lacks, before anything opens storage.
 * 2. The device's database says who is using the app, and their database says how it looks. The page's
 *    root element is set from that, and `data-start` says what start-up found. Until then only light or
 *    dark is known, from the early boot script, and nothing is drawn.
 * 3. What start-up found is shown: the person's app (`ui/shell.ts`), the first run, a choice of person,
 *    or a plain line saying what went wrong. After a first run or a choice, start-up runs again, so the
 *    app always starts the one way.
 * 4. When another tab changes this person's data, the screen that needs it is drawn again; when it puts a saved copy in
 *    their place, this one starts again as whoever is there now.
 * 5. Once something is on screen, the app's files are kept for offline use, and a new version, when one
 *    is ready, is offered in one line (`app/updates.ts`).
 */

import type { Language } from './domain/choices.ts';
import type { ProfileId } from './domain/profile-id.ts';
import type { DeviceStore } from './domain/store.ts';
import { timeZoneOf } from './domain/time.ts';
import { paintFromSettings, type FirstPaint } from './core/first-paint.ts';
import { bringBackWith, unlessMovedOn, type BringBack } from './app/bring-back.ts';
import { ErrorLog } from './app/diagnostics.ts';
import { bringsBack } from './app/files.ts';
import { createProfile } from './app/profiles.ts';
import { Session } from './app/session.ts';
import { startUp, type Lost, type StartUp } from './app/start-up.ts';
import { Updates } from './app/updates.ts';
import { storageFeatures } from './data/capabilities.ts';
import { browserEnvironment, type StorageEnvironment } from './data/environment.ts';
import { createStorage, type Storage } from './data/storage.ts';
import { browserFeatures, missingFeatures } from './ui/kit/capabilities.ts';
import { applyFirstPaint, readFirstPaint } from './ui/kit/first-paint.ts';
import { hashOf } from './ui/kit/routes.ts';
import { wordsFor } from './ui/kit/words/words.ts';
import { bringBack } from './ui/bring-back.ts';
import { showFirstRun } from './ui/first-run.ts';
import { AppShell } from './ui/shell.ts';
import { showBringBack, showChoose, showCleared, showError, showSettingsProblem, showStopped, showUnsupported, type WaysOn } from './ui/start-screens.ts';
import { showUpdateLine } from './ui/update-line.ts';

interface App {
  readonly page: HTMLElement;
  readonly container: HTMLElement;
  readonly environment: StorageEnvironment;
  readonly storage: Storage;
  readonly errors: ErrorLog;
  readonly firstPaint: FirstPaint;
  readonly updates: Updates;
  /** The person's app, once it is what the page shows. */
  readonly open: { shell: AppShell | null; session: Session | null };
}

type Ready = Extract<StartUp, { readonly status: 'ready' }>;

function report(app: App, where: string, error: unknown): void {
  app.errors.record(where, error, app.environment.now());
}

function retry(): void {
  window.location.reload();
}

function retryOnToday(): void {
  window.location.hash = hashOf('today');
  retry();
}

/** Starts again from the device's database, after the device's list changed (a first run, a choice). */
function again(app: App, device: DeviceStore): void {
  device.close();
  begin(app).catch((error: unknown) => {
    report(app, 'start-up', error);
  });
}

/** Bringing back a saved copy in place of `instead`; the page then starts again, on that person's day. */
function wayBack(app: App, { device, lost: instead }: Lost, settled: () => Promise<void> = async () => Promise.resolve()): BringBack {
  return bringBackWith({ storage: app.storage, device, instead, random: app.environment.randomHex, settled, startAgain: retryOnToday });
}

/** The same as start-up offers it, where nobody's data is open. */
function offerCopy(app: App, lost: Lost, lang: Language): HTMLElement | null {
  if (!bringsBack) return null;
  return bringBack({
    words: wordsFor(lang),
    lang,
    way: wayBack(app, lost),
    replaces: false,
    report: (where, error) => {
      report(app, where, error);
    },
  });
}

/** The ways on where someone's data is gone or will not open. */
const waysOn = (app: App, lost: Lost): WaysOn => ({
  copy: offerCopy(app, lost, app.firstPaint.lang),
  startAgain: () => {
    firstRun(app, lost.device, lost.lost);
  },
});

/** The first run, or a fresh start in place of `instead`, whose data is gone or will not open. */
function firstRun(app: App, device: DeviceStore, instead: readonly ProfileId[] = []): void {
  applyFirstPaint(app.page, app.firstPaint);
  showFirstRun({
    page: app.page,
    container: app.container,
    firstPaint: app.firstPaint,
    bringBack: bringsBack
      ? (lang, back) => {
          const copy = offerCopy(app, { device, lost: instead }, lang);
          if (copy !== null) showBringBack(app.container, wordsFor(lang), copy, back);
        }
      : null,
    create: async (lang, preset, name) => {
      try {
        await unlessMovedOn(device, instead, async () => {
          const timeZone = timeZoneOf(Temporal.Now.timeZoneId());
          const made = await createProfile(
            app.storage,
            device,
            { name, lang, presentation: preset.id, timeZone, scale: preset.scale },
            app.environment.now(),
            app.environment.randomHex,
            instead,
          );
          made.person.close();
        });
      } catch (error) {
        report(app, 'first run', error);
        throw error;
      }
      again(app, device);
    },
  });
}

async function showPerson(app: App, started: Ready): Promise<void> {
  const { page, container, firstPaint } = app;
  const words = wordsFor(started.settings?.lang ?? firstPaint.lang);
  if (started.settings === null) {
    applyFirstPaint(page, { ...firstPaint, profileScope: started.profile.id });
    showSettingsProblem(container, words, started.held.length > 0);
    return;
  }
  applyFirstPaint(page, paintFromSettings(started.settings, started.profile.id));
  const session = new Session({
    storage: app.storage,
    device: started.device,
    person: started.person,
    profile: started.profile,
    now: () => app.environment.now(),
    errors: app.errors,
  });
  const shell = new AppShell(
    {
      page,
      container,
      session,
      profile: started.profile,
      notices: started.notices,
      updates: app.updates,
      bringBack: wayBack(app, { device: started.device, lost: [started.profile.id] }, async () => session.settled()),
      trial: document.querySelector('meta[name="trial"]') !== null,
      report: (where, error) => {
        report(app, where, error);
      },
    },
    started.settings,
  );
  app.open.session = session;
  app.open.shell = shell;
  // Nothing more can be saved or read until the database is opened again, so the page starts again.
  started.person.lost
    .then(async () => session.settled())
    .then(retry, (error: unknown) => {
      report(app, 'open again', error);
    });
  const leaveIfReplaced = async (): Promise<void> => {
    if ((await started.device.state()).profiles.includes(started.profile.id)) return;
    await session.settled();
    retry();
  };
  app.storage.onNotice((notice) => {
    if (notice.database === 'device') {
      leaveIfReplaced().catch((error: unknown) => {
        report(app, 'open again', error);
      });
      return;
    }
    if (notice.profile !== started.profile.id) return;
    if (!notice.stores.includes('settings') && !shell.needsAny(notice.stores)) return;
    shell.follow().catch((error: unknown) => {
      report(app, 'follow', error);
    });
  });
  await shell.start();
}

/**
 * Offers a new version, if one is ready: in the person's app, or above a line saying why it did not open
 * (settings a newer version saved are the case that most needs it). A first run is left alone: its page
 * has just been fetched.
 */
function offerUpdate(app: App): void {
  if (!app.updates.ready) return;
  if (app.open.shell !== null) {
    app.open.shell.offerUpdate().catch((error: unknown) => {
      report(app, 'update', error);
    });
    return;
  }
  if (app.page.dataset['start'] === 'first-run') return;
  showUpdateLine(app.container, wordsFor(app.firstPaint.lang), app.updates, (where, error) => {
    report(app, where, error);
  });
}

/** Keeps the app's files for offline use and follows new versions. The app is on screen already. */
async function keepOffline(app: App): Promise<void> {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    app.updates.returned().catch((error: unknown) => {
      report(app, 'look for a new version', error);
    });
  });
  try {
    await app.updates.start();
  } catch (error) {
    // The app works online without it; the next start tries again.
    report(app, 'keep offline', error);
  }
}

async function show(app: App, started: StartUp): Promise<void> {
  const words = wordsFor(app.firstPaint.lang);
  switch (started.status) {
    case 'ready':
      await showPerson(app, started);
      return;
    case 'first-run':
      firstRun(app, started.device);
      return;
    case 'choose':
      applyFirstPaint(app.page, app.firstPaint);
      showChoose(app.container, words, started.profiles, (id) => {
        started.device.setActive(id).then(
          () => {
            again(app, started.device);
          },
          (error: unknown) => {
            report(app, 'choose', error);
          },
        );
      });
      return;
    case 'cleared':
      applyFirstPaint(app.page, app.firstPaint);
      showCleared(app.container, words, waysOn(app, started));
      return;
    case 'stopped':
      applyFirstPaint(app.page, app.firstPaint);
      showStopped(app.container, words, started.reason, retry, started.over === null ? null : waysOn(app, started.over));
      return;
  }
}

async function begin(app: App): Promise<void> {
  try {
    const started = await startUp(app.storage);
    await show(app, started);
    // Set last: it says the page now shows what start-up found.
    app.page.dataset['start'] = started.status;
  } catch (error) {
    report(app, 'start-up', error);
    applyFirstPaint(app.page, app.firstPaint);
    showError(app.container, wordsFor(app.firstPaint.lang), retry);
    app.page.dataset['start'] = 'error';
  }
}

export async function start(): Promise<void> {
  const page = document.documentElement;
  const container = document.getElementById('app');
  if (container === null) throw new Error('The page has no #app element.');
  const firstPaint = readFirstPaint(page);

  const missing = missingFeatures({ ...storageFeatures(), ...browserFeatures() });
  if (missing.length > 0) {
    applyFirstPaint(page, firstPaint);
    showUnsupported(container, wordsFor(firstPaint.lang), missing);
    page.dataset['start'] = 'unsupported';
    return;
  }

  const environment = browserEnvironment();
  const open: App['open'] = { shell: null, session: null };
  const updates = new Updates(
    {
      workers: 'serviceWorker' in navigator ? navigator.serviceWorker : null,
      settled: async () => open.session?.settled(),
      watchFetched: (tell) => {
        const pass = (entries: PerformanceEntryList): void => {
          tell(entries.map((entry) => entry.name));
        };
        new PerformanceObserver((list) => {
          pass(list.getEntries());
        }).observe({ type: 'resource' });
        pass(performance.getEntriesByType('resource'));
      },
      reload: retry,
      now: () => environment.now(),
    },
    () => {
      offerUpdate(app);
    },
  );
  const app: App = { page, container, environment, storage: createStorage(environment), errors: new ErrorLog(), firstPaint, updates, open };
  await begin(app);
  await keepOffline(app);
}

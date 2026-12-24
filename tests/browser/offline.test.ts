/**
 * Installing, opening offline and updating (STATUS, package 1.7), in Chromium, with the app served with
 * the hosting's own headers and a second version built from a changed copy of the source.
 *
 * - After one visit the app opens with no network, on every screen, even one never opened before.
 * - The worker keeps the app's own files and nothing else, each as the build made it.
 * - A new version waits, says so in one line, and takes over only when asked, after every write is done.
 * - Another tab still showing the old version keeps working.
 * - A deployment whose files do not match is never installed.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, beforeEach, describe, it } from 'node:test';
import type { BrowserContext, BrowserContextOptions, Page } from 'playwright';
import { CACHES, LOCKS } from '../../contracts/canonical-identities.ts';
import { planOf } from '../../source/app/library.ts';
import type { Language } from '../../source/domain/choices.ts';
import { PLACE_IDS } from '../../source/domain/presentation.ts';
import { wordsFor } from '../../source/ui/kit/words/words.ts';
import { DRAWING, ICON_FILES } from '../../tools/icons.ts';
import { ROOT } from '../../tools/repo.ts';
import { drawIcon } from './draw-icon.ts';
import { ENGINE, chromiumOnly, goOffline, keptForOffline, openAddress, trying, untilKept } from './engine.ts';
import { serveVersions } from './versions.ts';

const versions = await serveVersions();
after(async () => {
  await versions.close();
});
beforeEach(() => {
  versions.deploy(versions.first);
});

/** A context of its own; an error in a page fails the journey, but for what one causes on purpose. */
async function journey(work: (context: BrowserContext) => Promise<void>, options: BrowserContextOptions = {}, expected: readonly RegExp[] = []): Promise<void> {
  const context = await versions.browser.newContext(options);
  context.setDefaultTimeout(10_000);
  const problems: string[] = [];
  const note = (text: string): void => {
    if (!expected.some((pattern) => pattern.test(text))) problems.push(text);
  };
  context.on('page', (page) => {
    page.on('pageerror', (error) => {
      note(error.message);
    });
    page.on('console', (message) => {
      if (message.type() === 'error') note(`${message.text()} ${message.location().url}`);
    });
  });
  try {
    await work(context);
    assert.deepEqual(problems, []);
  } finally {
    await context.close();
  }
}

/** A font whose letters were never on screen while online is not there offline: the phone's own letters stand in. */
const UNUSED_FONT = ENGINE === 'chromium' ? [/ERR_FAILED .*\.woff2$/u] : [/^TypeError: Load failed$/u, /\/assets\/[^ ]*\.woff2\.?$/u];

async function started(page: Page): Promise<void> {
  await page.waitForFunction(() => document.documentElement.dataset['start'] !== undefined);
}

async function open(context: BrowserContext, hash = ''): Promise<Page> {
  const page = await context.newPage();
  await openAddress(page, `${versions.origin}/${hash}`);
  await started(page);
  return page;
}

/** First run by touch or mouse, then waits until the worker has the app's files. */
async function firstVisit(context: BrowserContext, lang: Language = 'en', preset = 'everything'): Promise<Page> {
  const page = await open(context);
  await page.click(`#first-run-${lang}`);
  await page.click(`#first-run-${preset}`);
  await page.waitForSelector('main[data-screen="today"]');
  await keptForOffline(page);
  return page;
}

async function releaseOf(page: Page): Promise<string | null> {
  return page.getAttribute('meta[name="release"]', 'content');
}

/** The paths kept in each of the app's caches, by cache name. */
async function kept(page: Page): Promise<Record<string, string[]>> {
  return page.evaluate(async (origin) => {
    const found: Record<string, string[]> = {};
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      found[name] = (await cache.keys()).map((request) => request.url.slice(origin.length + 1)).sort();
    }
    return found;
  }, versions.origin);
}

/** The new version is on the host; the page finds it, as when the app is opened again. */
async function findNewVersion(page: Page): Promise<void> {
  versions.deploy(versions.next);
  await page.reload();
  await page.waitForSelector('#update');
}

function fingerprint(release: string): string {
  return release.slice(release.indexOf('+') + 1);
}

describe('opening offline', () => {
  it('works after one visit, on every screen, with none opened before but Today', async () => {
    await journey(async (context) => {
      await (await firstVisit(context)).close();
      await goOffline(context, versions);
      for (const screen of [...PLACE_IDS, 'settings'] as const) {
        const page = await open(context, `#/${screen}`);
        await page.waitForSelector(`main[data-screen="${screen}"] h1`);
        assert.equal(await page.getAttribute('html', 'data-start'), 'ready');
        await page.close();
      }
    }, {}, UNUSED_FONT);
  });

  it("works on a patient's phone: the door and the study setup open and save with no network, in Kannada", async () => {
    await journey(async (context) => {
      await (await firstVisit(context, 'kn', 'simple')).close();
      await goOffline(context, versions);
      const page = await open(context);
      await page.click('#family-door');
      await page.click('#door-open');
      await page.click('#settings-setup');
      await page.fill('#study-code', 'TKR-012');
      await page.click('#setup-save');
      await page.click('#handover-lock');
      await page.click('#handover-icon');
      await page.click('#setup-handover');
      await page.waitForSelector('main[data-screen="today"]');
      assert.equal(await page.textContent('#family-door'), wordsFor('kn')['simple.study-door']);
    }, {}, UNUSED_FONT);
  });

  it('has the moving pictures of the whole programme, and of no other, on the phone once it says so', async () => {
    await journey(async (context) => {
      await trying(context);
      const page = await firstVisit(context, 'hi', 'simple');
      await page.click('#family-door');
      await page.click('#door-open');
      await page.click('#settings-setup');
      await page.click('#give-before-surgery');
      await page.waitForFunction((said) => document.querySelector('#pictures')?.textContent === said, wordsFor('hi')['setup.pictures']);
      const there = Object.values(await kept(page)).flat();
      const exercises = new Set(planOf('before-surgery')?.levels.flat().map(({ exercise }) => exercise.id));
      assert.equal(there.filter((file) => file.endsWith('.bin')).length, 1);
      assert.equal(there.filter((file) => file.endsWith('.json')).length, exercises.size);
      await page.close();
      await goOffline(context, versions);
      const later = await open(context);
      await later.waitForSelector('.figure-place canvas');
      await later.click('#my-day');
      await later.waitForFunction(() => document.querySelectorAll('.picture-place canvas').length === document.querySelectorAll('.picture-place').length);
    }, { reducedMotion: 'reduce' }, UNUSED_FONT);
  });

  it('works for a visitor who left before the first run, and saves what they then choose', async () => {
    await journey(async (context) => {
      const page = await open(context);
      await keptForOffline(page);
      await goOffline(context, versions);
      await page.reload();
      await started(page);
      await page.click('#first-run-hi');
      await page.click('#first-run-simple');
      await page.waitForSelector('main[data-screen="today"]');
      await page.reload();
      await started(page);
      assert.deepEqual([await page.getAttribute('html', 'lang'), await page.getAttribute('html', 'data-start')], ['hi', 'ready']);
    }, {}, UNUSED_FONT);
  });

  it("keeps every language's letters from first run, so another language can be chosen offline", async () => {
    await journey(async (context) => {
      await (await firstVisit(context, 'en')).close();
      await goOffline(context, versions);
      const page = await open(context, '#/settings');
      await page.click('label[for="lang-kn"]');
      await page.waitForFunction(() => ['400', '600'].every((weight) => [...document.fonts].some((face) => face.family.includes('Kannada') && face.weight === weight && face.status === 'loaded')));
    });
  });

  it('keeps the Hindi fonts once they are used, and shows Hindi in them offline', async () => {
    await journey(async (context) => {
      const page = await firstVisit(context, 'hi', 'simple');
      await page.reload();
      await started(page);
      await page.evaluate(async () => document.fonts.ready);
      const font = versions.first.offline.find((file) => file.path.includes('noto-sans-devanagari-400'));
      assert.ok(font?.keep === 'later');
      await untilKept(page, () => Promise.resolve([`${versions.origin}/${font.path}`]));
      await goOffline(context, versions);
      const offline = await open(context);
      await offline.waitForFunction(() => [...document.fonts].some((face) => face.family.includes('Devanagari') && face.status === 'loaded'));
    });
  });

  it('keeps the Temporal fallback where the browser needed it, so it starts offline there too', async () => {
    await journey(async (context) => {
      // Chromium's worker has Temporal; the page is made to lack it, so the page tells the worker what it fetched.
      await context.addInitScript(() => {
        Reflect.deleteProperty(globalThis, 'Temporal');
      });
      const page = await firstVisit(context);
      const fallback = versions.first.offline.filter((file) => file.keep === 'no-temporal').map((file) => `${versions.origin}/${file.path}`);
      assert.ok(fallback.length > 0);
      await untilKept(page, () => Promise.resolve(fallback));
      await goOffline(context, versions);
      assert.equal(await (await open(context)).getAttribute('html', 'data-start'), 'ready');
    });
  });

  it("keeps the app's own files and nothing else", async () => {
    await journey(async (context) => {
      const page = await firstVisit(context);
      const caches = await kept(page);
      assert.deepEqual(Object.keys(caches), [`${CACHES.app}${fingerprint(versions.first.release)}`]);
      const files = new Map(versions.first.offline.map((file) => [file.path, file.keep]));
      const [held] = Object.values(caches);
      assert.ok(held !== undefined);
      for (const file of held) assert.ok(files.has(file), `${file} is one of the app's files`);
      for (const [file, keep] of files) if (keep === 'now') assert.ok(held.includes(file), `${file} is kept from the start`);
    });
  });
});

describe('a new version', () => {
  it('waits, says so in one line, and takes over when asked, keeping what was saved', async () => {
    await journey(async (context) => {
      const page = await firstVisit(context);
      await findNewVersion(page);
      assert.equal(await releaseOf(page), versions.first.release, 'the version in use stays');
      assert.equal(await page.locator('[data-notice="notice.update"]').count(), 1);

      await page.click('#update');
      await page.waitForFunction((release) => document.querySelector('meta[name="release"]')?.getAttribute('content') === release, versions.next.release);
      await started(page);
      assert.equal(await page.getAttribute('html', 'data-start'), 'ready', 'the person is still there');
      assert.equal(await page.locator('#update').count(), 0);

      await goOffline(context, versions);
      await page.goto(`${versions.origin}/#/body`);
      await page.waitForFunction(() => document.documentElement.dataset['nextVersion'] === 'yes');
    });
  });

  it('can be put off: the line closes, and the version in use goes on, offline too', async () => {
    await journey(async (context) => {
      const page = await firstVisit(context);
      await findNewVersion(page);
      await page.click('[data-notice="notice.update"] .quiet');
      assert.equal(await page.locator('#update').count(), 0);
      await goOffline(context, versions);
      await page.click('#tab-training');
      await page.waitForSelector('main[data-screen="training"]');
      assert.equal(await releaseOf(page), versions.first.release);
    });
  });

  it('is there when the app is closed and opened again, without asking', async () => {
    await journey(async (context) => {
      const page = await firstVisit(context);
      await findNewVersion(page);
      await page.close();
      // The browser lets the waiting version take over once the last window has gone.
      const probe = await context.newPage();
      await probe.goto('about:blank');
      await probe.waitForTimeout(300);
      const again = await open(context);
      assert.equal(await releaseOf(again), versions.next.release);
    });
  });

  it('waits for a write under way before it reloads, and the write is there afterwards', async () => {
    await journey(async (context) => {
      const page = await firstVisit(context);
      await page.goto(`${versions.origin}/#/settings`);
      await findNewVersion(page);
      const profile = await page.getAttribute('html', 'data-profile-scope');
      assert.ok(profile !== null);
      // Another tab holds the person's lock, as in the middle of its own long write.
      const other = await context.newPage();
      await other.goto(`${versions.origin}/icons/app-icon.svg`);
      await other.evaluate(async (name) => {
        await new Promise<void>((held) => {
          void navigator.locks.request(name, async () => {
            held();
            await new Promise<void>((resolve) => {
              addEventListener('release', () => {
                resolve();
              });
            });
          });
        });
      }, `${LOCKS.person}${profile}`);

      await page.click('label[for="theme-dark"]');
      await page.click('#update');
      await page.waitForSelector('[data-notice="notice.update"]:not(:has(#update))');
      await page.waitForTimeout(500);
      assert.equal(await releaseOf(page), versions.first.release, 'it has not reloaded while the write waits');
      const waiting = await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.waiting?.state);
      assert.equal(waiting, 'installed', 'and the new version has not taken over');

      await other.evaluate(() => dispatchEvent(new Event('release')));
      await page.waitForFunction((release) => document.querySelector('meta[name="release"]')?.getAttribute('content') === release, versions.next.release);
      await started(page);
      assert.equal(await page.getAttribute('html', 'data-theme'), 'dark', 'the write was saved before the reload');
    });
  });

  it('leaves another tab on the old version working, its unopened screens included', async () => {
    await journey(async (context) => {
      const one = await firstVisit(context);
      const two = await open(context);
      await findNewVersion(one);
      await two.waitForSelector('#update');
      await one.click('#update');
      await one.waitForFunction((release) => document.querySelector('meta[name="release"]')?.getAttribute('content') === release, versions.next.release);
      // The host no longer has the old version's changed screen, and neither has the browser's own cache: only the worker's.
      if (ENGINE === 'chromium') await (await context.newCDPSession(two)).send('Network.clearBrowserCache');
      await two.click('#tab-body');
      await two.waitForSelector('main[data-screen="body"]');
      assert.equal(await releaseOf(two), versions.first.release);
      assert.equal(await two.getAttribute('html', 'data-next-version'), null, 'its own version of the screen');
      await two.click('#update');
      await two.waitForFunction((release) => document.querySelector('meta[name="release"]')?.getAttribute('content') === release, versions.next.release);
    });
  });

  it('is offered above a screen that says a newer version is needed', async () => {
    await journey(async (context) => {
      const page = await firstVisit(context);
      const profile = await page.getAttribute('html', 'data-profile-scope');
      await page.evaluate(async (name) => {
        const database = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(name);
          request.addEventListener('success', () => {
            resolve(request.result);
          });
          request.addEventListener('error', () => {
            reject(new Error('not opened'));
          });
        });
        const transaction = database.transaction('settings', 'readwrite');
        transaction.objectStore('settings').put({ id: 'theme', kind: 'setting', v: 2, at: '2027-03-01T05:30:00.000Z', rev: {}, value: { colour: 'sepia' } });
        await new Promise((resolve) => {
          transaction.addEventListener('complete', resolve);
        });
        database.close();
      }, `sucharyam~${profile ?? ''}`);
      versions.deploy(versions.next);
      await page.reload();
      await page.waitForSelector('main[data-screen="settings-held"]');
      await page.click('.notices #update');
      await page.waitForFunction((release) => document.querySelector('meta[name="release"]')?.getAttribute('content') === release, versions.next.release);
    });
  });

  it('is never installed from a deployment whose files do not match, and the version in use stays', async () => {
    await journey(
      async (context) => {
        const page = await firstVisit(context);
        versions.deploy(versions.next);
        const changed = versions.next.chunks.find((chunk) => chunk.entryPoint === 'source/ui/places/body.ts');
        assert.ok(changed !== undefined);
        fs.appendFileSync(path.join(versions.live, changed.path), '\n// not what was built\n');
        const state = await page.evaluate(async () => {
          const registration = await navigator.serviceWorker.getRegistration();
          if (registration === undefined) throw new Error('no registration');
          const failed = new Promise<string>((resolve) => {
            registration.addEventListener('updatefound', () => {
              const worker = registration.installing;
              worker?.addEventListener('statechange', () => {
                resolve(worker.state);
              });
            });
          });
          await registration.update().catch(() => null);
          return failed;
        });
        assert.equal(state, 'redundant');
        assert.deepEqual(Object.keys(await kept(page)), [`${CACHES.app}${fingerprint(versions.first.release)}`], 'nothing of it is left behind');
        await goOffline(context, versions);
        await page.reload();
        await started(page);
        assert.equal(await releaseOf(page), versions.first.release);
      },
      {},
      [/integrity/u],
    );
  });
});

describe('installing', () => {
  it('is possible: the browser finds the manifest, its icons and no fault in them', { skip: chromiumOnly("it reads the browser's own verdict") }, async () => {
    await journey(async (context) => {
      const page = await firstVisit(context);
      const session = await context.newCDPSession(page);
      const { url, errors, data } = await session.send('Page.getAppManifest');
      assert.equal(url, `${versions.origin}/manifest.webmanifest`);
      assert.deepEqual(errors, []);
      const manifest: unknown = JSON.parse(data ?? '');
      assert.ok(typeof manifest === 'object' && manifest !== null && 'icons' in manifest && Array.isArray(manifest.icons) && 'name' in manifest);
      assert.equal(manifest.name, 'Sucharyam');
      const icons: readonly unknown[] = manifest.icons;
      assert.equal(icons.length, 4);
      for (const icon of icons) {
        assert.ok(typeof icon === 'object' && icon !== null && 'src' in icon && 'sizes' in icon && typeof icon.src === 'string');
        const size = await page.evaluate(async (src) => {
          const image = new Image();
          image.src = src;
          await image.decode();
          return `${String(image.naturalWidth)}x${String(image.naturalHeight)}`;
        }, icon.src);
        assert.equal(size, icon.sizes, icon.src);
      }
      const { installabilityErrors } = await session.send('Page.getInstallabilityErrors');
      assert.deepEqual(installabilityErrors, []);
    });
  });

  it("colours the browser's bar as the person chose, whatever the device says", async () => {
    await journey(
      async (context) => {
        const page = await firstVisit(context);
        const colours = async (): Promise<(string | null)[]> => page.evaluate(() => [...document.querySelectorAll('meta[name="theme-color"]')].map((meta) => meta.getAttribute('content')));
        assert.deepEqual(await colours(), ['#f7f5f2', '#151413']);
        await page.goto(`${versions.origin}/#/settings`);
        await page.click('label[for="theme-dark"]');
        await page.waitForSelector('#undo');
        assert.deepEqual(await colours(), ['#151413', '#151413']);
      },
      { colorScheme: 'light' },
    );
  });

  it('uses icon files that are the one drawing', { skip: chromiumOnly('the files are drawn in it') }, async () => {
    const svg = fs.readFileSync(path.join(ROOT, DRAWING), 'utf8');
    const page = await versions.browser.newPage();
    try {
      for (const icon of ICON_FILES) {
        const drawn = await drawIcon(versions.browser, svg, icon);
        const [furthest, clearCorner] = await page.evaluate(
          async (pngs) => {
            const pixels = await Promise.all(
              pngs.map(async (png) => {
                const image = new Image();
                image.src = `data:image/png;base64,${png}`;
                await image.decode();
                const canvas = new OffscreenCanvas(image.naturalWidth, image.naturalHeight);
                const context = canvas.getContext('2d');
                if (context === null) throw new Error('no canvas');
                context.drawImage(image, 0, 0);
                return context.getImageData(0, 0, canvas.width, canvas.height).data;
              }),
            );
            const [one, two] = pixels;
            if (one === undefined || one.length !== two?.length) return [255, false] as const;
            return [one.reduce((most, value, at) => Math.max(most, Math.abs(value - (two[at] ?? 0))), 0), one[3] === 0] as const;
          },
          [fs.readFileSync(path.join(ROOT, icon.file)).toString('base64'), drawn.toString('base64')],
        );
        assert.ok(furthest <= 8, `${icon.file} is not what ${DRAWING} draws: run "npm run icons"`);
        assert.equal(clearCorner, !icon.cropped, `${icon.file}: the ground runs to the edge only where the phone crops it`);
      }
    } finally {
      await page.close();
    }
  });
});

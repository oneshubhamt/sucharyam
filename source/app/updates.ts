/**
 * Installing the app's files for offline use, and new versions (BUILD §2). The service worker does the
 * keeping; this is the page's side of it:
 *
 * - It registers the worker once the app is on screen, so it never slows the start.
 * - It says when a new version is ready. The version in use stays until the person asks for the new one,
 *   or closes the app and opens it again.
 * - `apply` waits for every write under way, lets the new version take over, waits again, and reloads.
 *   Nothing half-saved is lost, and no other tab is reloaded: each keeps its own line.
 *
 * Without service workers (an old browser, a private window) the app works as before, online only.
 */

import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import type { WorkerMessage } from '../domain/worker-message.ts';

/** The built worker, at the app's root, so that it serves every address of the app (`tools/build-app.ts` writes it). */
const WORKER_FILE = 'service-worker.js';

/** The part of a registration this uses. */
export type Registration = Pick<ServiceWorkerRegistration, 'active' | 'installing' | 'waiting' | 'addEventListener'> & {
  update(): Promise<unknown>;
};

/** The part of `navigator.serviceWorker` this uses. */
export interface Workers {
  register(file: string, options: RegistrationOptions): Promise<Registration>;
  readonly ready: Promise<Pick<Registration, 'active'>>;
}

/** The parts of the browser this uses, so a test can stand in for them. */
export interface UpdatesParts {
  /** `navigator.serviceWorker`, or `null` where the browser has none. */
  readonly workers: Workers | null;
  /** Resolves once no write is under way. */
  readonly settled: () => Promise<void>;
  /** Tells the addresses of the files the page has fetched so far, then of each further one as it arrives. */
  readonly watchFetched: (tell: (addresses: readonly string[]) => void) => void;
  readonly reload: () => void;
  readonly now: () => Temporal.Instant;
}

function ask(worker: ServiceWorker, message: WorkerMessage): void {
  // The empty list says that nothing is handed over with the message.
  worker.postMessage(message, []);
}

/** Resolves once the worker is in `state`, or has been replaced by a newer one. */
async function reached(worker: ServiceWorker, state: ServiceWorkerState): Promise<void> {
  const there = (): boolean => worker.state === state || worker.state === 'redundant';
  if (there()) return;
  await new Promise<void>((resolve) => {
    worker.addEventListener('statechange', () => {
      if (there()) resolve();
    });
  });
}

export class Updates {
  private readonly parts: UpdatesParts;
  private readonly onReady: () => void;
  private registration: Registration | null = null;
  private waiting: ServiceWorker | null = null;
  private lastCheck: Temporal.Instant | null = null;
  private moving = false;

  /** `onReady` is called each time a new version has been fetched and is ready to take over. */
  constructor(parts: UpdatesParts, onReady: () => void) {
    this.parts = parts;
    this.onReady = onReady;
  }

  /** Whether a new version is ready. */
  get ready(): boolean {
    return this.waiting !== null;
  }

  /** Whether the person asked for the new version and the page is about to reload. */
  get applying(): boolean {
    return this.moving;
  }

  async start(): Promise<void> {
    const { workers } = this.parts;
    if (workers === null) return;
    const registration = await workers.register(WORKER_FILE, { updateViaCache: 'none' });
    this.registration = registration;
    this.lastCheck = this.parts.now();
    registration.addEventListener('updatefound', () => {
      this.watch(registration, registration.installing);
    });
    this.watch(registration, registration.waiting ?? registration.installing);
    const { active } = await workers.ready;
    if (active === null) return;
    // Once it is in charge it sees every request. What was asked for before that, it is told of, a font
    // that arrives only afterwards included.
    await reached(active, 'activated');
    this.parts.watchFetched((addresses) => {
      ask(active, { ask: 'keep', paths: addresses.slice(0, PRODUCTION_LIMITS.workerKeepMaxPaths) });
    });
  }

  /** The person came back to the app: looks for a new version, unless it looked within the last hour. */
  async returned(): Promise<void> {
    const now = this.parts.now();
    if (this.registration === null || this.lastCheck === null) return;
    if (now.since(this.lastCheck).total('milliseconds') < PRODUCTION_LIMITS.updateCheckMinMs) return;
    this.lastCheck = now;
    // Offline, or the host cannot be reached: the next return looks again.
    await this.registration.update().catch(() => null);
  }

  /** Moves to the new version: ends in a reload. */
  async apply(): Promise<void> {
    this.moving = true;
    await this.parts.settled();
    if (this.waiting !== null) {
      if (this.waiting.state === 'installed') ask(this.waiting, { ask: 'activate' });
      await reached(this.waiting, 'activated');
    }
    await this.parts.settled();
    this.parts.reload();
  }

  private watch(registration: Registration, worker: ServiceWorker | null): void {
    if (worker === null) return;
    const look = (): void => {
      // With no version in use, this is the first install: there is nothing to update from.
      if (worker.state !== 'installed' || registration.active === null) return;
      this.waiting = worker;
      this.onReady();
    };
    worker.addEventListener('statechange', look);
    look();
  }
}

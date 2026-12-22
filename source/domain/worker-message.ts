/**
 * What the page may ask of the service worker (BUILD §2). A message crosses from one program to another,
 * perhaps of another version, so the worker reads it only through `readWorkerMessage`, which gives
 * `null` for anything that is not exactly one of these. The worker sends no messages back: the browser's
 * own events say when a version is waiting or has taken over.
 */

import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';

export type WorkerMessage =
  /** Take over from the version in use: the person asked for the update. */
  | { readonly ask: 'activate' }
  /**
   * Keep these files for offline use. The page sends the paths it fetched before the worker was there
   * to see them (the first visit's fonts); the worker keeps only those that are the app's own.
   */
  | { readonly ask: 'keep'; readonly paths: readonly string[] };

export function readWorkerMessage(value: unknown): WorkerMessage | null {
  if (typeof value !== 'object' || value === null || !('ask' in value)) return null;
  if (value.ask === 'activate') return { ask: 'activate' };
  if (value.ask !== 'keep' || !('paths' in value) || !Array.isArray(value.paths)) return null;
  const listed: readonly unknown[] = value.paths;
  if (listed.length > PRODUCTION_LIMITS.workerKeepMaxPaths) return null;
  const paths = listed.filter((path) => typeof path === 'string');
  return paths.length === listed.length ? { ask: 'keep', paths } : null;
}

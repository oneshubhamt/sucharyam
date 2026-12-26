/**
 * How the app is hosted (BUILD §2; modelled on Study Director): the headers every answer carries and the
 * Firebase configuration that says so. The browser journeys are served with these same headers, so a
 * policy that broke the app would fail them.
 *
 * There is no rewrite of unknown addresses to the page: every address of the app is `/` with a hash, and
 * a file an older version asks for must be missing rather than answer with a page.
 */

import { RELEASE_CONFIG, type HostingTarget } from '../release.config.ts';
import { MANIFEST_FILE, WORKER_FILE, type BuildResult } from './build-app.ts';

export interface Header {
  readonly key: string;
  readonly value: string;
}

export interface HeaderRule {
  /** Which paths: one path, or everything under a folder (`/assets/**`). The only forms used here. */
  readonly source: string;
  readonly headers: readonly Header[];
}

/** The page may load only its own files, run only its own scripts and the one boot script, and be framed by nobody. */
export function contentSecurityPolicy(bootHash: string): string {
  return [
    "default-src 'none'",
    `script-src 'self' '${bootHash}'`,
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self'",
    // The voice that reads the steps is played from the page's own memory (`ui/kit/listen.ts`).
    'media-src blob:',
    "connect-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join('; ');
}

/** Files whose names never change are asked about each time; those named by their content never change. */
const ASK_FIRST = 'no-cache';
const NEVER_CHANGES = 'public, max-age=31536000, immutable';

function caching(source: string, value: string): HeaderRule {
  return { source, headers: [{ key: 'Cache-Control', value }] };
}

export function headerRules(bootHash: string): readonly HeaderRule[] {
  return [
    {
      source: '/**',
      headers: [
        { key: 'Content-Security-Policy', value: contentSecurityPolicy(bootHash) },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=()' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      ],
    },
    caching('/', ASK_FIRST),
    caching('/index.html', ASK_FIRST),
    caching(`/${WORKER_FILE}`, ASK_FIRST),
    caching(`/${MANIFEST_FILE}`, ASK_FIRST),
    caching('/icons/**', ASK_FIRST),
    caching('/assets/**', NEVER_CHANGES),
  ];
}

/** The headers a path is answered with, the rules applied in order as Firebase does. */
export function headersFor(rules: readonly HeaderRule[], pathname: string): ReadonlyMap<string, string> {
  const found = new Map<string, string>();
  for (const { source, headers } of rules) {
    const matches = source.endsWith('/**') ? pathname.startsWith(source.slice(0, -2)) : pathname === source;
    if (matches) for (const { key, value } of headers) found.set(key, value);
  }
  return found;
}

/** `firebase.json`: what `firebase deploy` reads. It names one address, so a deployment can reach no other. */
export function firebaseConfig(built: Pick<BuildResult, 'bootHash'>, target: HostingTarget): object {
  return { hosting: { target, public: 'public', ignore: ['firebase.json', '**/.*', '**/node_modules/**'], headers: headerRules(built.bootHash) } };
}

/** `.firebaserc`: the address's own project, and its own site there, which has the project's name. */
export function firebaseProjects(target: HostingTarget): object {
  const project = RELEASE_CONFIG.projects[target];
  return { projects: { default: project }, targets: { [project]: { hosting: { [target]: [project] } } } };
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null;
}

/** Reads the header rules back from a staged `firebase.json`. */
export function rulesOf(text: string): readonly HeaderRule[] {
  const config: unknown = JSON.parse(text);
  const hosting = isRecord(config) ? config['hosting'] : null;
  const listed: unknown = isRecord(hosting) ? hosting['headers'] : null;
  if (!Array.isArray(listed)) throw new Error('firebase.json lists no headers.');
  const rules: readonly unknown[] = listed;
  return rules.map((rule) => {
    const headers: unknown = isRecord(rule) ? rule['headers'] : null;
    if (!isRecord(rule) || typeof rule['source'] !== 'string' || !Array.isArray(headers)) throw new Error('firebase.json has a header rule it cannot use.');
    const pairs: readonly unknown[] = headers;
    return {
      source: rule['source'],
      headers: pairs.map((pair) => {
        if (!isRecord(pair) || typeof pair['key'] !== 'string' || typeof pair['value'] !== 'string') throw new Error('firebase.json has a header it cannot use.');
        return { key: pair['key'], value: pair['value'] };
      }),
    };
  });
}

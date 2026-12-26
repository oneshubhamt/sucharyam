/**
 * Builds the app into a directory (BUILD §2): ES modules with code splitting, a stylesheet, and the
 * page, with the early boot script inlined in its head; then what installs it: the web app manifest, the
 * icons and the service worker, which carries the list of the app's files, each with its hash. Used by `build/build.mts` (into `dist/`), by
 * the budget harness and by the build tests (into scratch directories).
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { compileFunction } from 'node:vm';
import { build, type BuildOptions as BundlerOptions, type Metafile, type Plugin } from 'esbuild';
import { PRODUCTION_LIMITS } from '../contracts/production-limits.ts';
import { RELEASE_CONFIG } from '../release.config.ts';
import type { Edition } from '../source/domain/edition.ts';
import { DARK, LIGHT, tokensCss } from '../source/ui/kit/tokens.ts';
import { en } from '../source/ui/kit/words/en.ts';
import { ROOT, relativeTo } from './repo.ts';

const SHELL = 'source/shell.html';
const BOOT_ENTRY = 'source/boot.ts';
const APP_ENTRY = 'source/main.ts';
const WORKER_ENTRY = 'source/worker/service-worker.ts';
const FALLBACK_ENTRY = 'source/temporal-fallback.ts';
const ICONS_FOLDER = 'source/icons';
export const STYLES_ENTRY = 'source/ui/kit/base.css';

/**
 * The design tokens' stylesheet, generated from `source/ui/kit/tokens.ts`, their one source, when the
 * stylesheet imports `sucharyam:tokens`. Its input in the bundler's record is `tokens:tokens.css`.
 */
export const TOKENS_INPUT = 'tokens:tokens.css';

const tokensPlugin: Plugin = {
  name: 'tokens',
  setup(builder) {
    builder.onResolve({ filter: /^sucharyam:tokens$/ }, () => ({ path: 'tokens.css', namespace: 'tokens' }));
    builder.onLoad({ filter: /.*/, namespace: 'tokens' }, () => ({ contents: tokensCss(), loader: 'css' }));
  },
};

/** Puts one address's edition in place of the family's (`source/domain/edition.ts`), so that nothing of the other is in the copy. */
export const editionPlugin = (edition: Edition): Plugin => ({
  name: 'edition',
  setup(builder) {
    builder.onLoad({ filter: /[\\/]source[\\/]domain[\\/]edition\.ts$/ }, () => ({ contents: `export const EDITION = ${JSON.stringify(edition)};`, loader: 'js' }));
  },
});

/**
 * How the app's modules and stylesheet are bundled, shared with the kit gallery's build so the gallery
 * shows the kit exactly as the app gets it: the tokens generated, the fonts copied beside the stylesheet.
 */
export const KIT_BUNDLING = {
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  charset: 'utf8',
  legalComments: 'none',
  assetNames: '[name]-[hash]',
  loader: { '.woff2': 'file', '.bin': 'file', '.json': 'file', '.webp': 'file' },
  plugins: [tokensPlugin],
  metafile: true,
  write: true,
  logLevel: 'silent',
} satisfies BundlerOptions;

export const MARKERS = {
  title: '<!-- HD:TITLE -->',
  boot: '<!-- HD:BOOT -->',
  install: '<!-- HD:INSTALL -->',
  styles: '<!-- HD:STYLES -->',
  entry: '<!-- HD:ENTRY -->',
} as const;

/** Built files whose names never change: the browser and the home screen look for them by name. */
export const WORKER_FILE = 'service-worker.js';
export const MANIFEST_FILE = 'manifest.webmanifest';

/** The app's icons, drawn from `source/icons/app-icon.svg` by `npm run icons`. */
export const ICONS = {
  svg: 'icons/app-icon.svg',
  apple: 'icons/apple-touch-icon.png',
  any192: 'icons/icon-192.png',
  any512: 'icons/icon-512.png',
  maskable192: 'icons/icon-maskable-192.png',
  maskable512: 'icons/icon-maskable-512.png',
} as const;

export interface BuiltFile {
  /** Relative to the output directory. */
  readonly path: string;
  readonly bytes: number;
}

/** One JavaScript file of the app, and the source files the bundler put into it. */
export interface BuiltChunk {
  /** Relative to the output directory. */
  readonly path: string;
  /** Relative to the root; a package's files are under `node_modules/`. */
  readonly inputs: readonly string[];
  /** Whether the page needs it before the app can show (the entry and its static imports). */
  readonly inShell: boolean;
  /** The source file whose dynamic import loads this chunk, for a chunk loaded only when asked for. */
  readonly entryPoint: string | null;
  /** The chunks it imports statically, which arrive with it. */
  readonly imports: readonly string[];
  /** The chunks it loads only when asked for (dynamic imports). */
  readonly loads: readonly string[];
}

export interface BuildResult {
  readonly outDir: string;
  /** The page, relative to the output directory. */
  readonly page: string;
  readonly entry: string;
  readonly stylesheet: string;
  /** What must arrive before the app can show: the page, its stylesheet, the entry and its static imports. */
  readonly shell: readonly string[];
  readonly files: readonly BuiltFile[];
  readonly bootBytes: number;
  /** The boot script's hash, by which the hosting headers let this one inline script run. */
  readonly bootHash: string;
  /** The release and the fingerprint of these files (`0.1.0+3f9a…`), as the page's `release` line says. */
  readonly release: string;
  /** The files the service worker keeps for offline use, and when. */
  readonly offline: readonly OfflineFile[];
  /**
   * Every source file that reached the page (the boot script, the app and its stylesheet), relative to
   * the root, from the bundler's own record. A package would show here as a path in `node_modules/`.
   */
  readonly inputs: readonly string[];
  /** The app's JavaScript files, each with what it holds. */
  readonly chunks: readonly BuiltChunk[];
}

/** One line of the service worker's list (`AppFile` in `source/worker/service-worker.ts`). */
export interface OfflineFile {
  readonly path: string;
  readonly integrity: string;
  readonly keep: 'now' | 'later' | 'no-temporal';
}

export function invariant(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function sha256(content: string | Buffer): string {
  return `sha256-${createHash('sha256').update(content).digest('base64')}`;
}

function manifestIcon(src: string, size: number, purpose: 'any' | 'maskable'): object {
  return { src, sizes: `${String(size)}x${String(size)}`, type: 'image/png', purpose };
}

/** What the browser needs to install the app (BUILD §2), its words from the word list and colours from the tokens. */
export function manifestText(name: string): string {
  return `${JSON.stringify(
    {
      id: './',
      name,
      short_name: name,
      description: en['app.description'],
      lang: 'en',
      dir: 'ltr',
      start_url: './',
      scope: './',
      display: 'standalone',
      launch_handler: { client_mode: 'focus-existing' },
      background_color: LIGHT.canvas,
      theme_color: LIGHT.canvas,
      categories: ['health', 'fitness'],
      icons: [manifestIcon(ICONS.any192, 192, 'any'), manifestIcon(ICONS.any512, 512, 'any'), manifestIcon(ICONS.maskable192, 192, 'maskable'), manifestIcon(ICONS.maskable512, 512, 'maskable')],
    },
    null,
    2,
  )}\n`;
}

/** The lines of the page's head that installing needs; Safari on an iPhone reads its own, not the manifest's. */
function installHead(name: string): string {
  return [
    `<link rel="manifest" href="${MANIFEST_FILE}" />`,
    `<link rel="icon" type="image/svg+xml" href="${ICONS.svg}" />`,
    `<link rel="apple-touch-icon" href="${ICONS.apple}" />`,
    `<meta name="apple-mobile-web-app-title" content="${escapeHtml(name)}" />`,
    `<meta name="theme-color" media="(prefers-color-scheme: light)" content="${LIGHT.canvas}" />`,
    `<meta name="theme-color" media="(prefers-color-scheme: dark)" content="${DARK.canvas}" />`,
  ].join('\n    ');
}

interface WorkerBundle {
  readonly code: string;
  readonly inputs: readonly string[];
}

/** The service worker's code, without the list of files, which `buildApp` puts at its top. */
async function bundleWorker(root: string, edition: Edition): Promise<WorkerBundle> {
  const result = await build({
    absWorkingDir: root,
    entryPoints: [WORKER_ENTRY],
    plugins: [editionPlugin(edition)],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    charset: 'utf8',
    legalComments: 'none',
    metafile: true,
    logLevel: 'silent',
  });
  const [output] = result.outputFiles;
  invariant(output !== undefined && result.outputFiles.length === 1, 'The service worker must bundle to one file.');
  return { code: output.text, inputs: Object.keys(result.metafile.inputs) };
}

interface BootBundle {
  readonly code: string;
  readonly inputs: readonly string[];
}

/** The early boot script, bundled and minified into one classic script for inlining. */
export async function buildBoot(root: string = ROOT): Promise<string> {
  return (await bundleBoot(root)).code;
}

async function bundleBoot(root: string): Promise<BootBundle> {
  const result = await build({
    absWorkingDir: root,
    entryPoints: [BOOT_ENTRY],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    minify: true,
    charset: 'utf8',
    legalComments: 'none',
    metafile: true,
    logLevel: 'silent',
  });
  const [output] = result.outputFiles;
  invariant(output !== undefined && result.outputFiles.length === 1, 'The boot script must bundle to one file.');
  const code = output.text.trim();
  invariant(!/<\/script/iu.test(code), 'The boot script must not contain a closing script tag.');
  compileFunction(code, [], { filename: BOOT_ENTRY });
  const bytes = Buffer.byteLength(code, 'utf8');
  const limit = PRODUCTION_LIMITS.bootScriptMaxBytes;
  invariant(bytes <= limit, `The boot script is ${bytes} bytes; the limit is ${limit}.`);
  return { code, inputs: Object.keys(result.metafile.inputs) };
}

/** The output files the entry needs before it can run: itself and every chunk it imports statically. */
function staticClosure(metafile: Metafile, entry: string): string[] {
  const seen = new Set<string>();
  const queue = [entry];
  for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
    if (seen.has(next)) continue;
    seen.add(next);
    for (const imported of metafile.outputs[next]?.imports ?? []) {
      if (imported.kind === 'import-statement' && imported.external !== true) queue.push(imported.path);
    }
  }
  return [...seen];
}

function outputFor(metafile: Metafile, entryPoint: string): string {
  const found = Object.entries(metafile.outputs).find(([, output]) => output.entryPoint === entryPoint);
  invariant(found !== undefined, `The build produced nothing for ${entryPoint}.`);
  return found[0];
}

/** Checks the finished page against what the shell must be. */
export function validatePage(page: string, boot: string): void {
  invariant(!/<!--\s*HD:[A-Z]+\s*-->/u.test(page), 'The page still has an unfilled HD marker.');
  invariant(/<html lang="[a-z]{2}"/u.test(page), 'The page must declare its language.');
  invariant(/<title>[^<]+<\/title>/u.test(page), 'The page must have a title.');

  const scripts = [...page.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gu)];
  const inline = scripts.filter((script) => !/\ssrc=/u.test(script[1] ?? ''));
  invariant(inline.length === 1 && inline[0]?.[2] === boot, 'The only inline script must be the boot script.');

  const bootAt = page.indexOf('<script>');
  const stylesAt = page.indexOf('<link rel="stylesheet"');
  const entryAt = page.indexOf('<script type="module"');
  invariant(
    bootAt !== -1 && stylesAt !== -1 && entryAt !== -1 && bootAt < stylesAt && stylesAt < entryAt,
    'The boot script must come first in the head, then the stylesheet, then the app.',
  );

  for (const match of page.matchAll(/\s(?:src|href)="([^"]*)"/gu)) {
    const url = match[1] ?? '';
    invariant(!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/iu.test(url), `The page loads ${url} from elsewhere; nothing comes from a CDN.`);
  }
}

export interface BuildOptions {
  readonly root?: string;
  /** Where to write, inside the repository: `dist`, or a folder in it, or a scratch directory under `.tmp/`. */
  readonly outDir: string;
  /** Which address it is for; the family's, unless said. */
  readonly edition?: Edition;
  /** For trying out: plans nobody has checked can be given, and the app says so. Never staged for anyone. */
  readonly trial?: true;
}

export async function buildApp({ root = ROOT, outDir, edition = RELEASE_CONFIG.editions.family, trial }: BuildOptions): Promise<BuildResult> {
  const out = path.resolve(root, outDir);
  const place = relativeTo(root, out);
  invariant(place === 'dist' || place.startsWith('dist/') || place.startsWith('.tmp/'), `Refusing to build into ${place}: use dist or .tmp/.`);
  fs.rmSync(out, { recursive: true, force: true });

  const { code: boot, inputs: bootInputs } = await bundleBoot(root);
  const result = await build({
    absWorkingDir: root,
    ...KIT_BUNDLING,
    plugins: [...KIT_BUNDLING.plugins, editionPlugin(edition)],
    entryPoints: { main: APP_ENTRY, base: STYLES_ENTRY },
    splitting: true,
    minify: true,
    outdir: path.join(out, 'assets'),
    entryNames: '[name]-[hash]',
    chunkNames: 'chunk-[hash]',
  });

  const fromOut = (output: string): string => relativeTo(out, path.resolve(root, output));
  const entryOutput = outputFor(result.metafile, APP_ENTRY);
  const stylesOutput = outputFor(result.metafile, STYLES_ENTRY);
  const entry = fromOut(entryOutput);
  const stylesheet = fromOut(stylesOutput);

  const shell = fs.readFileSync(path.join(root, SHELL), 'utf8');
  for (const marker of Object.values(MARKERS)) {
    invariant(shell.split(marker).length === 2, `${SHELL} must hold ${marker} exactly once.`);
  }
  const page = shell
    .replace(MARKERS.title, () => escapeHtml(edition.name))
    .replace(MARKERS.boot, () => `<script>${boot}</script>`)
    .replace(MARKERS.install, () => (trial === true ? `<meta name="trial" content="yes" />\n    ${installHead(edition.name)}` : installHead(edition.name)))
    .replace(MARKERS.styles, () => `<link rel="stylesheet" href="${stylesheet}" />`)
    .replace(MARKERS.entry, () => `<script type="module" src="${entry}"></script>`);
  validatePage(page, boot);
  for (const icon of Object.values(ICONS)) {
    fs.mkdirSync(path.join(out, 'icons'), { recursive: true });
    fs.copyFileSync(path.join(root, ICONS_FOLDER, path.basename(icon)), path.join(out, icon));
  }
  fs.writeFileSync(path.join(out, MANIFEST_FILE), manifestText(edition.name), 'utf8');

  // What the service worker keeps. The shell and every screen at once, so a screen never opened before
  // still opens offline, or after a newer version has replaced its file on the host. Fonts when used.
  const fallbackFiles = staticClosure(result.metafile, outputFor(result.metafile, FALLBACK_ENTRY)).map(fromOut);
  const bundled = Object.keys(result.metafile.outputs).map(fromOut).sort();
  const shellChunks = new Set(staticClosure(result.metafile, entryOutput).map(fromOut));
  const keepOf = (file: string): OfflineFile['keep'] => {
    if (fallbackFiles.includes(file) && !shellChunks.has(file)) return 'no-temporal';
    return file.endsWith('.js') || file.endsWith('.css') ? 'now' : 'later';
  };
  const listed = (file: string): OfflineFile => ({ path: file, integrity: sha256(fs.readFileSync(path.join(out, file))), keep: keepOf(file) });
  const kept = bundled.map(listed);
  for (const file of [MANIFEST_FILE, ICONS.svg]) kept.push({ ...listed(file), keep: 'now' });

  // The fingerprint covers every byte of the app and its worker, so any change is a new version.
  const { code: workerCode, inputs: workerInputs } = await bundleWorker(root, edition);
  const fingerprint = createHash('sha256')
    .update(JSON.stringify([RELEASE_CONFIG.release, page, kept, workerCode]))
    .digest('hex')
    .slice(0, 16);
  const release = `${RELEASE_CONFIG.release}+${fingerprint}`;
  const finished = page.replace('</head>', () => `  <meta name="release" content="${escapeHtml(release)}" />\n  </head>`);
  validatePage(finished, boot);
  fs.writeFileSync(path.join(out, 'index.html'), finished, 'utf8');

  // The page is kept under the app's root address, '', which is how it is opened.
  const offline: OfflineFile[] = [{ path: '', integrity: sha256(finished), keep: 'now' }, ...kept];
  const worker = `const APP_BUILD=${JSON.stringify({ fingerprint, files: offline })};\n${workerCode}`;
  compileFunction(worker, [], { filename: WORKER_ENTRY });
  fs.writeFileSync(path.join(out, WORKER_FILE), worker, 'utf8');

  const files = [...bundled, 'index.html', MANIFEST_FILE, WORKER_FILE, ...Object.values(ICONS)]
    .sort()
    .map((file) => ({ path: file, bytes: fs.statSync(path.join(out, file)).size }));
  const shellFiles = ['index.html', stylesheet, ...staticClosure(result.metafile, entryOutput).map(fromOut)];
  const chunks = Object.entries(result.metafile.outputs)
    .filter(([output]) => output.endsWith('.js'))
    .map(([output, details]) => ({
      path: fromOut(output),
      inputs: Object.keys(details.inputs).sort(),
      inShell: shellFiles.includes(fromOut(output)),
      entryPoint: output === entryOutput ? null : (details.entryPoint ?? null),
      imports: details.imports.filter((imported) => imported.kind === 'import-statement' && imported.external !== true).map((imported) => fromOut(imported.path)),
      loads: details.imports.filter((imported) => imported.kind === 'dynamic-import' && imported.external !== true).map((imported) => fromOut(imported.path)),
    }))
    .sort((a, b) => (a.path < b.path ? -1 : 1));

  return {
    outDir: out,
    page: 'index.html',
    entry,
    stylesheet,
    shell: shellFiles,
    files,
    bootBytes: Buffer.byteLength(boot, 'utf8'),
    bootHash: sha256(boot),
    release,
    offline,
    inputs: [...new Set([...bootInputs, ...workerInputs, ...Object.keys(result.metafile.inputs)])].sort(),
    chunks,
  };
}

/** The chunk `start` and every chunk it imports statically: what must arrive before it can run. */
export function chunkClosure(chunks: readonly BuiltChunk[], start: string): string[] {
  const byPath = new Map(chunks.map((chunk) => [chunk.path, chunk]));
  const seen = new Set<string>();
  const queue = [start];
  for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
    if (seen.has(next)) continue;
    seen.add(next);
    queue.push(...(byPath.get(next)?.imports ?? []));
  }
  return [...seen];
}

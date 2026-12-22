/**
 * Dependency inventory: every dependency, and why it is there.
 *
 * This file is the authority (BUILD §2). `package.json`, the lockfile and `.node-version` must match it
 * exactly, and the running tools must report these versions; tests and `build/toolchain.mts` check both.
 * Every package in the lockfile is accounted for here, the ones the direct dependencies bring
 * included, with its version and licence (Study Director's dependency assurance). Only the runtime
 * dependencies reach the browser, each only as a fallback chunk that loads where the browser lacks the
 * feature, imported by the one file named here; a test checks this against the bundler's own list of
 * inputs. Adding a dependency is the owner's decision (AGENTS.md, BUILD §3).
 */

export interface Toolchain {
  readonly node: string;
  readonly npm: string;
}

export interface DevDependency {
  readonly version: string;
  readonly licence: string;
  readonly why: string;
  /** Always false: development tools never reach the browser. */
  readonly ships: false;
}

export const TOOLCHAIN = {
  node: '26.12.1',
  npm: '12.2.1',
} as const satisfies Toolchain;

export const DEV_DEPENDENCIES = {
  typescript: {
    version: '7.0.2',
    licence: 'Apache-2.0',
    why: 'The compiler. Type-checks every compiler project, strict (rule 9).',
    ships: false,
  },
  oxlint: {
    version: '1.89.0',
    licence: 'MIT',
    why: 'The linter, with type-aware rules (no `any`, no floating promises, exhaustive switches).',
    ships: false,
  },
  'oxlint-tsgolint': {
    version: '7.0.2005',
    licence: 'MIT',
    why: "oxlint's TypeScript 7 backend, which gives the type-aware rules their type information.",
    ships: false,
  },
  esbuild: {
    version: '0.25.12',
    licence: 'MIT',
    why: 'Bundles the app into ES modules, and the legacy app into its single file. Its install script is not run (allowScripts).',
    ships: false,
  },
  '@types/node': {
    version: '26.6.11',
    licence: 'MIT',
    why: 'Node 26 type declarations for the node compiler project (tools, build scripts and tests). Owner approved, 7 Dec 2026.',
    ships: false,
  },
  'fake-indexeddb': {
    version: '6.2.9',
    licence: 'Apache-2.0',
    why:
      "An in-memory IndexedDB that follows the browser's rules, so the data layer's tests run in Node (BUILD §3). " +
      'Owner approved (decision F), 7 Dec 2026.',
    ships: false,
  },
  playwright: {
    version: '1.63.0',
    licence: 'Apache-2.0',
    why:
      'Drives Chromium for the browser tests and screenshots (decision F). Pinned to the release whose Chromium ' +
      "build (1243) the cloud sessions already carry; GitHub's runner downloads the same build.",
    ships: false,
  },
} as const satisfies Readonly<Record<string, DevDependency>>;

export type DevDependencyName = keyof typeof DEV_DEPENDENCIES;

export interface RuntimeDependency {
  readonly version: string;
  readonly licence: string;
  readonly why: string;
  /** How it reaches the browser: only as a fallback chunk, fetched where the browser lacks the feature. */
  readonly ships: 'fallback';
  /** The one first-party file allowed to import it (the dependency test holds every other file to none). */
  readonly importedBy: string;
}

/**
 * Runtime dependencies: code that can reach the browser. Each is a fallback, loaded only where the
 * browser lacks what it provides, served from the app's own host, never a CDN.
 */
export const RUNTIME_DEPENDENCIES = {
  'temporal-polyfill': {
    version: '1.0.9',
    licence: 'MIT',
    why:
      "Temporal for browsers that do not have it yet (older Safari on iPhone and iPad). The app uses Temporal for every date and time; this chunk loads only where it is missing. ISO calendar only. Owner's choice, 7 Dec 2026.",
    ships: 'fallback',
    importedBy: 'source/temporal-fallback.ts',
  },
} as const satisfies Readonly<Record<string, RuntimeDependency>>;

export type RuntimeDependencyName = keyof typeof RUNTIME_DEPENDENCIES;

export interface TransitiveDependency {
  readonly version: string;
  readonly licence: string;
  /** The direct dependency that brings it. */
  readonly from: DevDependencyName | RuntimeDependencyName;
  readonly why: string;
  /** Whether any of its code reaches the browser (in its dependency's fallback chunk). */
  readonly ships: boolean;
}

/** Packages a direct dependency brings with it. */
export const TRANSITIVE_DEPENDENCIES = {
  'undici-types': {
    version: '8.9.0',
    licence: 'MIT',
    from: '@types/node',
    why: "Type declarations that Node's own types refer to (fetch and web streams).",
    ships: false,
  },
  'playwright-core': {
    version: '1.63.0',
    licence: 'Apache-2.0',
    from: 'playwright',
    why: "Playwright's engine: the browser protocol client that playwright wraps.",
    ships: false,
  },
  'temporal-utils': {
    version: '1.0.5',
    licence: 'MIT',
    from: 'temporal-polyfill',
    why: "Small number and error-message helpers the polyfill's code imports; bundled into the fallback chunk with it.",
    ships: true,
  },
  'temporal-spec': {
    version: '1.0.1',
    licence: 'Apache-2.0',
    from: 'temporal-polyfill',
    why: "Temporal's type declarations, which the polyfill's own types refer to. Types only: nothing of it is bundled.",
    ships: false,
  },
} as const satisfies Readonly<Record<string, TransitiveDependency>>;

export interface PlatformFamily {
  /** Every package in the family is named with this prefix. */
  readonly prefix: string;
  readonly from: DevDependencyName;
  readonly version: string;
  readonly licence: string;
  /** How many there are: one per operating system and processor the tool supports. */
  readonly count: number;
}

/**
 * The tools' native programs, one package per operating system and processor. npm installs only the
 * one for the machine it runs on, but the lockfile lists them all. Each family is pinned to its tool's
 * version and counted, so a package that joins a family is noticed.
 */
export const PLATFORM_BINARIES = [
  { prefix: '@esbuild/', from: 'esbuild', version: '0.25.12', licence: 'MIT', count: 26 },
  { prefix: '@oxlint/binding-', from: 'oxlint', version: '1.89.0', licence: 'MIT', count: 19 },
  { prefix: '@oxlint-tsgolint/', from: 'oxlint-tsgolint', version: '7.0.2005', licence: 'MIT', count: 6 },
  { prefix: '@typescript/typescript-', from: 'typescript', version: '7.0.2', licence: 'Apache-2.0', count: 20 },
] as const satisfies readonly PlatformFamily[];

/**
 * Files from elsewhere kept in the repository and shipped as they are, never fetched from elsewhere
 * (DATA §3: "woff2 files in the repo with their licences, served by us"). Each is pinned by its hash,
 * with its licence beside it; a test checks both, and that nothing else sits in the fonts folder.
 */
export interface VendoredFile {
  readonly bytes: number;
  readonly sha256: string;
  readonly licence: string;
  /** The licence's text, in the repository. */
  readonly licenceFile: string;
  /** Where it was taken from, exactly. */
  readonly from: string;
  readonly why: string;
}

const INTER_WHY =
  'The Latin typeface, chosen with Noto Sans Devanagari after the reading test with the owner\'s mother (PLAN §12): clear at small sizes, with tabular figures. Regular and semibold, Latin only.';
const NOTO_WHY =
  'The Devanagari typeface, chosen in the reading test (PLAN §12): open, even and designed to sit beside Latin. Regular and semibold, Devanagari only; the browser fetches it only for Hindi text.';

const NOTO_KANNADA_WHY =
  'The Kannada typeface, for patients in Udupi (owner, 16 Dec 2026): the same family as the Devanagari one, so the three scripts sit together. Regular and semibold, Kannada only; the browser fetches it only for Kannada text. To be confirmed by a native reader (PLAN §12).';

export const VENDORED_FILES = {
  'source/ui/kit/fonts/inter/inter-latin-400.woff2': {
    bytes: 23664,
    sha256: '8909904ab6c872eb994093482a88a28eca2cd95912d7b6fecd72103b0dc07edc',
    licence: 'OFL-1.1',
    licenceFile: 'source/ui/kit/fonts/inter/OFL.txt',
    from: '@fontsource/inter 5.3.2, files/inter-latin-400-normal.woff2',
    why: INTER_WHY,
  },
  'source/ui/kit/fonts/inter/inter-latin-600.woff2': {
    bytes: 24452,
    sha256: 'f9a06e79cd3a2a20951c0f0e28f66dd0e6d3fda73911d640a2125c8fcb78f21a',
    licence: 'OFL-1.1',
    licenceFile: 'source/ui/kit/fonts/inter/OFL.txt',
    from: '@fontsource/inter 5.3.2, files/inter-latin-600-normal.woff2',
    why: INTER_WHY,
  },
  'source/ui/kit/fonts/noto-sans-devanagari/noto-sans-devanagari-400.woff2': {
    bytes: 49840,
    sha256: '86ccf20951dea41b65d1e9d6df6822dbaa87457211b98c7e1f96625bb6c72b97',
    licence: 'OFL-1.1',
    licenceFile: 'source/ui/kit/fonts/noto-sans-devanagari/OFL.txt',
    from: '@fontsource/noto-sans-devanagari 5.3.2, files/noto-sans-devanagari-devanagari-400-normal.woff2',
    why: NOTO_WHY,
  },
  'source/ui/kit/fonts/noto-sans-devanagari/noto-sans-devanagari-600.woff2': {
    bytes: 53304,
    sha256: 'a66e830958d9ace15c924829f28a2c55190e5f8598bb2f3421fdc19a65c2dace',
    licence: 'OFL-1.1',
    licenceFile: 'source/ui/kit/fonts/noto-sans-devanagari/OFL.txt',
    from: '@fontsource/noto-sans-devanagari 5.3.2, files/noto-sans-devanagari-devanagari-600-normal.woff2',
    why: NOTO_WHY,
  },
  'source/ui/kit/fonts/noto-sans-kannada/noto-sans-kannada-400.woff2': {
    bytes: 27736,
    sha256: '34bf66abc80e683d140f2109f703a546662f932a285ee4ef69cf4462e6df34dd',
    licence: 'OFL-1.1',
    licenceFile: 'source/ui/kit/fonts/noto-sans-kannada/OFL.txt',
    from: '@fontsource/noto-sans-kannada 5.3.1, files/noto-sans-kannada-kannada-400-normal.woff2',
    why: NOTO_KANNADA_WHY,
  },
  'source/ui/kit/fonts/noto-sans-kannada/noto-sans-kannada-600.woff2': {
    bytes: 29848,
    sha256: '63d32e318c3aa4ac7c8db0d7bc0c4aaf13e98be5761ffc6245b82db6f7c2ae8c',
    licence: 'OFL-1.1',
    licenceFile: 'source/ui/kit/fonts/noto-sans-kannada/OFL.txt',
    from: '@fontsource/noto-sans-kannada 5.3.1, files/noto-sans-kannada-kannada-600-normal.woff2',
    why: NOTO_KANNADA_WHY,
  },
} as const satisfies Readonly<Record<string, VendoredFile>>;

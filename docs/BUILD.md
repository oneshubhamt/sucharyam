# Build: the shape of the code, and how it is built and run

Part of Sucharyam's plan; start at [MASTER_PLAN.md](MASTER_PLAN.md). What is built, and by which package, is in [STATUS](STATUS.md) §2; where this page describes something not built yet, it says so.

## 1. The shape of the code

```text
source/
  boot.ts        the early boot script (§2), inlined first in the page
  main.ts        the app's entry: fills in Temporal where the browser lacks it, then starts the app
  root.ts        the composition root, the one module that wires data to the rest
  temporal-fallback.ts  the Temporal fallback, fetched only where Temporal is missing (§2)
  shell.html     the HTML shell the build fills in
  domain/        the table of kinds: fields, codecs, format numbers; the shared vocabularies (places, sections)
  core/          pure: no screen, no storage, no clock (the date is passed in), no randomness
    rules.ts     every threshold and number, named, with its reason and source
    kernel/      ids, the 04:00 day, dates (Temporal)
    plan/        slots, choices, rotation, schedules and quotas, occurrences
    nutrition/   composition, dishes, targets, intake, coverage, averages, bands
    checks/      the plan-check registry
    training/    today's metrics (agg, target, sug, streak, e1, standards, DOTS, plates, quick log)
    motion/      the figure's motion: a person posed, a finished movement played, the furniture's shapes, the camera's path
    search/      food search: spelling and sound keys
    derive/      what each screen shows, worked out from records, facts and the library
  data/          IndexedDB and localStorage: the only code that touches storage; the one write path
  app/           commands (the one way anything is written), undo, the session, profiles, start-up
  ui/shell.ts    the person's app: tab bar, the screen the address names, notices, the undo line, the For family door
  ui/first-run.ts, ui/start-screens.ts  first run, and what start-up found when it is not a person's app
  ui/kit/        the design kit: tokens.ts (colour roles, type, spacing, motion: the one source), base.css and
                 components.css, fonts/ (vendored), controls, surfaces, icons, charts/ (pure geometry and the
                 SVG renderers), routes, the word list (English, Hindi and Kannada),
                 and the development-only gallery
  ui/art/        the figure, drawn by our own WebGL2 renderer: its player, camera and colours (PLAN §10)
  ui/places/     screens (today, food, training, body, more, settings) and Today's sections, each registered once
  ui/presentations/  gym, everything, simple (data only)
  worker/        the service worker (§2, Offline)
  reader.ts      the entry of the study's reader, a page of its own that is never in the app (SECURITY §4)
  icons/         the app icon's one drawing, and the PNG files drawn from it (`npm run icons`)
  gallery.ts     the kit gallery's entry, bundled only by the gallery's build, never into the app
content/         the library: nutrients, foods, dishes, supplements, exercises, plans, reference tables, art
contracts/       the executable contracts (§2)
build/           what `npm run` runs: toolchain, typecheck, lint, test, build, check, gallery, stage, launch,
                 figure:movements, words, reader, safari
release.config.ts  the release identity, and the only place it is written (§2)
tools/           what the build and the tests share: projects, layers, the app and gallery builds, the local server,
                 budgets, hosting headers, staging, icons; figure/ settles each written movement on each person
                 (`npm run figure:movements`)
tests/           tests of the whole repository: dependency direction, contracts, budgets, build, negative probes,
                 the storage registry; browser/ holds the fake browser for data tests, the site the journeys share,
                 the journeys and the tap timing in Chromium, and the accessibility audit the gallery and the
                 screens run (audit.ts in the page, audit-run.ts to call it)
legacy/          today's gym tracker, until package 1.8
```

Tests sit beside the code they test (`rules.test.ts` next to `rules.ts`); `tests/` holds only what spans the repository.

**The rules of the code:**

1. `core` is pure. The same inputs always give the same result. The `pure` compiler project (§2) checks `domain/`, `core/`, `content/` and `contracts/` without the DOM or Node, so a screen or storage there does not compile; the dependency test also refuses the clock and chance in them (`Date.now()`, `new Date()`, `Temporal.Now`, `Math.random()`, `crypto.randomUUID()`, `crypto.getRandomValues()`).
2. A screen never writes to storage; it issues a command, which writes in one transaction, whole or not at all. Only `source/data/` reaches the browser's data stores: anywhere else in `source/`, `localStorage`, `sessionStorage`, `indexedDB`, `navigator.storage` and `document.cookie` are lint errors (Practice Desk's "no second persistence path"). Cache Storage stays free for the service worker's copy of the app's own files.
3. Every kind is declared once, in `domain/`.
4. Dependencies point one way: `ui` → `app` → `core` → `domain` ← `data`. A test reads the import graph and fails on a wrong arrow. The graph is the compiler's own (`tsc --listFilesOnly --explainFiles`), so type-only imports, re-exports and dynamic imports count. The layers (`tools/layers.ts`; the test is `tests/dependency-direction.test.ts`):

   | Layer | Where | May import |
   |---|---|---|
   | contracts | `contracts/` | nothing |
   | domain | `source/domain/` | contracts |
   | content | `content/` | domain, contracts |
   | core | `source/core/` | domain, contracts |
   | data | `source/data/` | domain, contracts |
   | app | `source/app/` | core, domain, content, contracts |
   | ui | `source/ui/` | app, core, domain, contracts |
   | worker | `source/worker/` | core, domain, contracts |
   | entry | `source/main.ts`, `source/boot.ts`, `source/root.ts`, `source/temporal-fallback.ts` | ui, app, core, data, domain, contracts |
   | tooling | `build/`, `tools/`, `tests/`, `release.config.ts`, every `*.test.ts` | anything |

   App code imports no package, nothing from `legacy/` and no tooling, and a file in no layer fails. The one exception is the Temporal fallback, which only `source/temporal-fallback.ts` may import (`importedBy` in `contracts/dependency-inventory.ts`).
5. Nothing that can be worked out is stored.
6. Every number lives in `core/rules.ts`. Reference tables live in `content/` with their sources. Numbers that decide what the app does are in `core/rules.ts`; engineering limits and budgets are in `contracts/production-limits.ts` and `contracts/performance-budgets.ts` (§2). Each value's note (unit, reason, source) sits in a separate object (`RULE_NOTES`, `LIMIT_NOTES`), typed so a value without a note does not compile, and kept apart so the reasons never ship to the browser. Numbers live where their readers can reach them: `domain/` and `data/` sit below `core/` and cannot import it, so a limit they need belongs in `contracts/` (owner, 7 Dec 2026).
7. Every word on screen comes from the typed word list. `hi.ts` must have every key of `en.ts`, so a missing Hindi word is a compile error. *Two lists are in English only* (session, 26 Dec 2026), each for one professional reader and never shown to a patient: `reader.ts`, for the researcher's reader, and `physio.ts`, around the precise account of an exercise, which is itself in English only. Simple-presentation labels are checked for the word limit. The list is in `source/ui/kit/words/`; English declares the keys and `hi.ts` is typed by them, so a missing or extra key fails to compile. Simple labels are the keys starting `simple.`: each must be plain text (no values, since Simple shows no numbers) of at most `RULES.simpleLabelMaxWords` words, in both languages; a test checks them. The compiler's part is proven on the real file: a probe removes a word from a copy of `hi.ts`, and adds one English lacks, and the compiler must refuse both. **Kannada** (owner, 16 Dec 2026; package S.1) is `kn.ts`, typed by English's keys in the same way, with the same probes and the same word-limit check; a test also finds a line left in another language. **Every Hindi or Kannada line added or edited goes through the blind review of [LANGUAGE](LANGUAGE.md)** (owner, 22 Dec 2026): `tests/word-review.test.ts` fails on wording that `contracts/word-reviews.json` does not record as reviewed.
8. Presentations are data.

TypeScript stays strict (TypeScript 7, all current compiler flags), with type-aware linting. The type gate refuses any comment that switches a check off (`@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, lint-disable comments).

**Copied from Ayana, only when a package needs it,** and recorded in `PROVENANCE.md`: small pure helpers (for example the repeat-rule expansion and the quota periods). For the later fasting-days programme: astronomy. Never its screens, words or look.

## 2. Build, hosting and release

- **Toolchain, pinned exactly** (as Study Director's `ts-exp`):
  - Node 26.12.1 (`.node-version`) and npm 12.2.1 (`packageManager`), also in `engines` and in `devEngines` with `onFail: error`, so npm refuses any other;
  - TypeScript 7.0.2;
  - oxlint 1.89.0 with its TypeScript 7 backend 7.0.2005;
  - esbuild 0.25.12;
  - `@types/node` 26.6.11, for the node and browser-test projects (owner, 7 Dec 2026);
  - for tests only (owner, 7 Dec 2026): `fake-indexeddb` 6.2.9 (Apache-2.0), an in-memory IndexedDB that follows the browser's rules, and `playwright` 1.63.0 (Apache-2.0), which drives Chromium;
  - an exact lockfile, with `engine-strict` and `save-exact` in `.npmrc`. npm 12 runs no install scripts; esbuild's is refused in `allowScripts` and is not needed.

  Nothing in the toolchain ships to the browser. **One runtime dependency ships:** `temporal-polyfill` 1.0.9 (MIT, with `temporal-utils`), the fallback for browsers without Temporal (owner, 7 Dec 2026). `source/main.ts` imports it only where `Temporal` is missing, so it is a chunk of its own, outside the app shell, which a browser that has Temporal never fetches. `npm run toolchain` (the first step of `npm run check`) checks the running Node and npm and every installed version against `contracts/dependency-inventory.ts`, which a test holds equal to `package.json` and the lockfile. The inventory accounts for every package in the lockfile, not only the eight direct ones: what each brings (`undici-types`) and the tools' platform binaries, counted per family, each with its version and licence (Study Director). A test also reads the bundler's own record of what reached the page and finds only this repository's source, and the fallback's packages in their one chunk outside the shell; another holds the whole app but the fallback in the shell, so the shell budget measures the app itself. Three typefaces are vendored rather than installed: Inter (Latin) and Noto Sans Devanagari (package 1.4), and Noto Sans Kannada (package S.1), regular and semibold, in `source/ui/kit/fonts/`, from the `@fontsource` packages, each with its SIL Open Font License beside it. `VENDORED_FILES` in the inventory pins each file by size and SHA-256, and a test holds the folder to exactly those files. `npm audit` needs the network, so it is not part of the check; it runs beside it on GitHub (below), and `npm run stage` runs it before staging a release.
- **Continuous checks:** GitHub Actions runs `npm run check` on every push to `working` (`.github/workflows/check.yml`; owner, 7 Dec 2026), on Node from `.node-version`. GitHub's build of that Node brings npm 11.20.0, which `devEngines` refuses for every npm command in the project, so the job first installs the npm that `packageManager` names, from outside the project, and then runs `npm ci`; setup-node's npm cache is off for the same reason. It then installs the headless Chromium that the pinned `playwright` expects, with its system libraries, for the browser journeys. A second job runs the journeys in Safari's engine (`npm run test:safari`; owner, 22 Dec 2026), and a third runs `npm audit`. Each action is pinned to the full commit of a release; the job may only read the repository, and the checkout keeps no credentials.
- **One compiler project per environment**, sharing `tsconfig.base.json` with every strict flag:

  | Project | For | Libraries |
  |---|---|---|
  | pure | `source/domain/`, `source/core/`, `content/`, `contracts/` (rule 1; owner, 7 Dec 2026) | ES2022 + Temporal |
  | browser | The rest of `source/`: the app | ES2022 + Temporal + DOM |
  | service-worker | `source/worker/`: the worker | ES2022 + Temporal + WebWorker |
  | node | `build/`, `tools/`, `tests/`, `release.config.ts` and the other `*.test.ts` | ES2022 + Temporal + Node 26 |
  | browser-test | `tests/browser/`, and the `*.test.ts` of `source/data/`, `app/`, `ui/` and the entry: tests that run browser code from Node (package 1.2) | ES2022 + Temporal + DOM + Node 26 |

  Temporal's types come from TypeScript's own `ESNext.Temporal` library; Node 26 and current browsers have Temporal built in. Each file has one home project, decided by where it lives (`tools/projects.ts`). A root `tsconfig.json` lists the five as references, for editors and the type-aware linter; it checks nothing itself. `legacy/` keeps its own project until 1.8. The base includes what lets Node 26 run the TypeScript files directly, with no build step for tooling: `erasableSyntaxOnly`, `verbatimModuleSyntax` and `allowImportingTsExtensions`.

  `build/typecheck.mts` lists every first-party `.ts` file and fails on any file no project checks, so nothing slips in unchecked. It also fails on a file its home project does not include, on JavaScript outside `legacy/`, and on a suppression comment; then the native compiler checks the five projects side by side. `build/lint.mts` runs oxlint's type-aware rules once per project, with that project's types; warnings fail.

  Negative probes prove that the type, lint and dependency gates really fail on the faults they guard. They are in `tests/probes.test.ts`, each beside a clean twin that must pass:
  - per project, faults its libraries or strict flags must catch: a screen, a worker API or `process` where they do not belong; in pure code also storage, `toSorted` beyond ES2022, an unchecked index, an `undefined` optional property, an implicit `any`, an index-signature property read with a dot, an `enum`, an unused local and a missing return;
  - per project, a floating promise the linter can see only with that project's types (DOM, WebWorker or Node; browser-test needs both DOM and Node); in pure code also `any`, a loose condition, a misused promise, an unsafe call and a non-exhaustive switch. The clean twins use Temporal, so a project that loses it fails;
  - a small repository with wrong arrows of every kind: type-only, dynamic, re-export, and a package;
  - the app's own type guarantees, on copies of the real files, each broken one way: a Hindi or Kannada word missing or extra, a rule or limit without its note, a budget with neither a measurement nor a to-do. The unbroken copy must pass;
  - storage reached from `ui/`, `app/` and the entry, which the linter must refuse, and from `data/`, which it must allow. oxlint reads override paths from its config file's folder, so this probe is a small repository with the real config copied in.
- **Executable contracts** in `contracts/` (Study Director's pattern), read by code and tests alike:

  | File | Holds |
  |---|---|
  | `canonical-identities` | Database, store and key names |
  | `format-ledger` | The one supported set of formats |
  | `data-architecture` | Each family's class: canonical, derived, operational or device-only |
  | `production-limits` | Caps on counts and sizes |
  | `performance-budgets` | Each budget with its reason |
  | `dependency-inventory` | Every dependency, and why it is there |
  | `browser-features` | The browser features the app cannot start without, each with its reason |

  Prose describes them; the files are the authority.
- **An early boot script**, inline in the HTML shell and checked like the rest, runs before anything else. If the person chose light or dark, it puts that on the page, so that it opens without a flash ([DATA §2](DATA.md); owner, 23 Dec 2026). Nothing else is known, or drawn, until the databases have answered.
  - It is `source/boot.ts`, bundled into one minified classic script and inlined first in `<head>`, before the stylesheet; at most 1,000 bytes (`production-limits`).
  - It reads one word through `data/` and sets `data-theme` on `<html>`. Start-up then sets `lang`, `data-theme`, `data-presentation`, `data-profile-scope` and `--scale` from the person's settings. Before anyone is known, the page speaks the first of the device's languages that the app does, or English.
  - The profile id has its exact form (`prof_` and 32 random hexadecimal digits, in `contracts/canonical-identities.ts`), because it becomes part of a database name; `domain/profile-id.ts` gives it a type that only the check can produce.
  - `tests/boot.test.ts` runs the very bytes the page inlines, in a sandbox that holds only `localStorage` and the root element, with the word there, absent, wrong and blocked; a journey checks the page's colour before the app has loaded.
- **Build:** esbuild (already used), ES modules with code splitting, so each screen and the library load only when used. Each screen is a chunk of its own, fetched the first time it opens (package 1.3), and the Temporal fallback another; the build test holds that nothing else arrives later, and the shell budget counts the shell with Today's chunk. `npm run build` writes `dist/`: the page from `source/shell.html` with its title from the word list and the boot script inline, the stylesheet, and the app as hashed modules. The build refuses a page that loads anything from elsewhere or carries any inline script but the boot script, and gives the same bytes every time. The stylesheet's design tokens are generated at build time from `source/ui/kit/tokens.ts`, their one source: `base.css` imports `sucharyam:tokens`, which a small esbuild plugin answers. The fonts are copied beside the stylesheet; each loads only when text in its script is on screen (`unicode-range`), and text shows in the system font until it arrives (`font-display: swap`), so fonts are outside the shell budget. `npm run gallery` builds the development-only kit gallery into `.tmp/gallery/` and serves it on 127.0.0.1; the address chooses the look (`?theme=dark&lang=hi&scale=1.375`). The build test holds the gallery out of the app, and the gallery's build refuses any folder but `.tmp/`.
- **Offline** (package 1.7): a hand-written service worker, `source/worker/service-worker.ts`. The build puts the list of the app's files at its top, each with its SHA-256, and the browser refuses any other bytes.
  - **Kept when a version installs:** the shell and every screen. **Kept when first used:** fonts (every language's are fetched at first run, so another can be chosen offline), and the pictures of an exercise. **Kept before they are used:** the pictures of a person's own programme, all its levels, as soon as it is given (`source/app/pictures.ts`; owner, 24 Dec 2026). It asks for each file, looks that it is really kept, tries again when the network or the person comes back, and only then does the setup say that they are on the phone. This replaces "each screen's files as they are first used": a screen never opened would not open offline, and after a deployment its old file is gone from the host, so an open app would break on it. The screens together are a few kilobytes.
  - The Temporal fallback is kept at once where the worker's browser lacks Temporal, since the app cannot start without it.
  - The first visit's files arrive before the worker is there to see them, so the page tells it what it fetched, once the worker is in charge and the fonts have arrived. Messages to the worker are read only through `source/domain/worker-message.ts`.
  - It is never a data authority (Study Director): it holds only the app's own files, in Cache Storage under `sucharyam.app-<fingerprint>` (`contracts/canonical-identities.ts`). Clearing it loses nothing.
- **Installable:** `manifest.webmanifest`, written by the build with its words from the word list and its colours from the tokens; icons in `icons/`, PNG files kept in the repository and drawn from `source/icons/app-icon.svg` (a browser test holds them to it). It opens at `./`, straight into the person's Today. The colour of the phone's status bar follows the person's own light or dark choice.
- **Updates** (`source/app/updates.ts`): a new version is fetched whole, then waits. One calm line says it is ready, with Update and Close, also above a screen saying that a newer version is needed. Update waits for every write under way, lets the new version take over, and reloads. Closing the app and opening it again moves to it too. Other tabs are not reloaded: they keep working from the old version's files, one version being kept back, and have the line themselves. An app left open looks for a new version when the person comes back to it, at most once an hour.
- **Output** goes to `dist/`, never committed.
- **Release identity:** `release.config.ts` holds the release number, the Firebase project of each address, and is the only place either is written. (TypeScript, not the `.mjs` first planned: first-party code outside `legacy/` is TypeScript, so `JAVASCRIPT_ALLOWED` stays empty.) The build adds a fingerprint of every byte of the app and its worker (`0.1.0+3f9a…`), in the page's `release` meta line; a changed byte is a new version, whether or not the number was raised. Copy diagnostics (1.6) reads it from there.
- **Hosting:** **two addresses, each a Firebase project of its own** (owner, 22 Dec 2026): the family's, `sucharyam.web.app`, and the study's, `swasthos.web.app`. They are staged and deployed one at a time, so neither deployment can touch the other, and each keeps its own data on a phone. Both projects exist (owner), so there is no site to create. **The study's is SwasthOS** (owner, 24 Dec 2026), a part of this app under its own name. Until the pilot both are staged from here. What differs is the edition (S.2b; `source/domain/edition.ts`, `release.config.ts`): the name, one word for each address, on every screen, under the icon and in the names of files; the study's public keys; that only the family's has saved copies; and that the study's has the patients' presentation alone, so that nobody is asked who it is for. A test holds that neither copy says the other's name. At the pilot (S.3) the study's app is copied once, from a tested commit, into the repository `swasthos`, and is staged from there; food and every value of NIN's stay out, and which other family parts do is settled then, and `-- study` goes from here. The owner deploys by hand; nothing in the repository deploys, and a test holds that.
  - `npm run reader` (`build/reader.mts`) writes the study's reader, one HTML file, into `dist/reader/`: the researcher keeps it on her own computer, makes her keys with it and opens the patients' files ([SECURITY §4](SECURITY.md)). It is never staged.
  - `npm run stage` (`build/stage-firebase.mts`, modelled on Study Director) refuses uncommitted changes, runs `npm audit`, and writes `dist/firebase/`: the app in `public/`, `firebase.json`, `.firebaserc`, and `release.json` with the release, the commit, the project and every file. `npm run stage` is for the family's address, `npm run stage -- study` for the study's. `npm run build` and `npm run check` clear `dist/`, so stage last. It ends with **what is still missing before a patient or the owner's mother may use it** (`tools/readiness.ts`): exercises nobody has checked, words for bad pain, lines no native reader has read, the study's keys. The list stops nothing (owner, 26 Dec 2026).
  - `npm run launch` serves the staged app at `http://127.0.0.1:8766/` with the staged headers.
  - `firebase deploy --only hosting`, run in `dist/firebase/`, puts the staged address live, and only that one. `firebase hosting:channel:deploy try` there gives a temporary address of its own, to try on a phone first.
  - **Headers** (`tools/hosting.ts`): a content security policy that allows only the app's own files and the one inline boot script, by its hash; no framing; no camera, microphone or location. Files named by their content are kept by browsers for good, all others are asked about each time. Unknown addresses are not found rather than answered with the page. The browser journeys are served with these headers, so a policy that broke the app would fail them.
- **What goes:**
  - the single-file `index.html` build and its byte-equality check;
  - the CDN links;
  - the smoke tests tied to the single file.

  The pure-logic tests of `tests/core.test.mjs` move with the code they test. Package 1.1 moved all of these into `legacy/`, where they still run (`npm run legacy:verify`) until 1.8 removes them.
- **A start-up check** names any missing browser feature and asks for an update rather than failing silently. The features the app cannot start without are in `contracts/browser-features.ts` (IndexedDB, Temporal after its fallback, Web Crypto's `randomUUID`, `getRandomValues` and `subtle`, `Intl.Segmenter`); start-up probes them before it opens any storage (package 1.3). Web Locks, `BroadcastChannel`, `localStorage` and persistent storage are used where present and never required.
- **Copy diagnostics** (Study Director, Practice Director): in More, one button copies plain text for whoever is helping. It holds the app's release, storage health, persistence status, counts per kind and the last 200 errors, and never any content (no foods, names or notes). It is how a problem on your mother's phone gets to you.

## 3. How the building is run

### The documents

The list of documents, and the rule that each fact has one home, are in [MASTER_PLAN](MASTER_PLAN.md).

### A session's routine (Study Director's five steps)

The same five steps serve a whole package and each pass within it (owner, 22 Dec 2026). An audit that is still true is not done again.

1. **Audit:** confirm the branch, HEAD and any local edits. Read `AGENTS.md`, `docs/STATUS.md`, the package's objectives and the documents it names, the affected source and its tests. Name the outcome and the invariants at risk before editing.
2. **Plan:** write a short list of objectives, each one something that can be checked. Choose the simplest sound design that covers them all, including failure paths and the callers it touches.
3. **Implement:** finish the agreed scope end to end. Fix evident bugs met on the way, and say so. Take out code the change leaves dead, and bring logic written twice into one place.
4. **Verify the objectives:** trace each one through its entry point, source and callers. Use the least expensive check that would actually fail if the outcome were wrong; a check that cannot fail protects nothing.
5. **Targeted QA:** run the checks for the surfaces changed, add regression protection where a contract changed, and repair failures. Never weaken a test, budget or gate to turn a result green.

**One first piece, before many** (session, 22 Dec 2026, after the figure's muscles went wrong). Where something is made from a source (an atlas, a table, a guideline), or its look is the owner's to approve, the first piece is made alone, laid beside its source, and shown to the owner before anything is built on it. What the source lacks is told to the owner in plain words then, never filled in quietly. **What is left out is counted, not looked for:** a list of everything in the source, each item either used or left out for a stated reason, since four thigh muscles were missing from an approved figure and no one saw it (23 Dec 2026). When faults keep turning up, the method is questioned before the faults are patched.

**Full QA** comes after a few passes, when the changes have become substantial, and always before a package is closed. `npm run check` and `npm run test:safari` already run whole on every push, so full QA is what they cannot do:

- every screen in every presentation, language and theme, at three widths and at the largest text, looked at;
- the main journeys walked through, offline and after an update too;
- the code read whole for dead, doubled or needlessly hard parts, and the documents read against it, by an agent that did not write them.

### When an answer comes (session, 23 Dec 2026, asked for by the owner)

Word from the owner's sister, the owner's mother, a native reader or anyone else who checks is taken in the same day, in this order:

1. **Record it as it was said,** with who said it and when, in its one home: [RESEARCH](RESEARCH.md) for the study, [PREHAB_DRAFT](PREHAB_DRAFT.md) for its exercises and doses, [EXERCISE_RULES §4](EXERCISE_RULES.md) for what holds for exercises altogether, [ANATOMY](ANATOMY.md) for the figure, [LANGUAGE](LANGUAGE.md) for words, PLAN for the rest. What was said, and what a session adds to it, are kept apart: an addition is marked "session", and stays hers to change.
2. **Look for what it changes or contradicts,** in every document, in `content/` and in the code. A draft gives way to it. If it clashes with something decided earlier, say so and ask which holds.
3. **Close its line in the [LEDGER](LEDGER.md),** or cut the line to what is still open, and add what it newly asks of people. Add a line to [DECISIONS](DECISIONS.md), and move the order of work in [STATUS](STATUS.md) if it moves.
4. **Build it,** with a test that holds it wherever a test can. A document says a test holds something only once it does.
5. **A yes to a frame is not a check of what is in it.** "Checked by" is written on an exercise only when she has checked that exercise, as drawn.

### Several agents on one task (owner, 22 Dec 2026)

**Why:** one agent tends to approve its own work. On 22 Dec 2026, separate agents found what the first had missed: a security design whose claims did not hold, an exercise figure not safe to copy, and Hindi and Kannada that said something else. The gain came mostly from **independent judging and specialists**, not from numbers.

| Use them for | How |
|---|---|
| **Design and art:** the figure, a new main screen, charts, icons | Two or three separate attempts, or one specialist for each part; blind critics; then one agent joins the best |
| **Anything where a mistake harms:** encryption, stored formats, restore, an exercise, a target, a safety message | One builds. A fresh one sets out to break it, and another checks the facts at their sources |
| **Content in quantity:** exercises, foods, nutrient values | Split into parts that don't overlap; every part checked by an agent that did not write it |
| **Words** in Hindi and Kannada | [LANGUAGE.md](LANGUAGE.md), whose own rules win |
| **Research** across many sources | One question each, sources opened and cited |
| **The full QA** of a package or phase | One reviewer each for code, security, screens, and documents |

**One agent is better** for a single connected piece of code, a small fix, or a decision that is the owner's. Several hands in the same files cost more than they give.

**How it is run:**

1. The session itself leads: it writes the briefs, decides, joins the work, looks at the result with its own eyes, and answers for it.
2. **Whoever made a thing does not judge it.** Critics see the thing and its purpose, not the maker's reasons.
3. Each brief says the outcome, the limits, what may be read, the one folder it may write in, and what to hand back. Two agents never write in the same files; code is done in separate worktrees, or by one agent at a time.
4. **Strength fits the task.** The strongest model at high effort for design, security, judging and joining; medium effort for drafting and gathering; a smaller, quicker model for mechanical sorting and checking. Critics include a different model where one is available, since agents of one kind share blind spots.
5. Usually two to four at once. They share the owner's usage limit, which one long afternoon of this used up, and the machine: no more than two heavy jobs together, and never while a test that times the app is running.
6. **Agents agreeing is not proof, and an agent's report is not the owner's word.** Claims are checked. The owner's sister checks movements and anatomy, native readers check words, and real people try the screens.
7. No secrets and nothing of the family's or the patients' goes into a brief. Agents never push, deploy or delete.
8. `HISTORY.md` says which agents a package used, what they found, and what was turned down.

**When two sessions share the branch,** each stages only its own files, and before pushing fetches and merges `origin/working`, never rebases or forces.

**Evidence and honesty:**

- `docs/HISTORY.md` records each package's result against the commit and the command that proved it, saying which checks ran.
- A package with an open objective is recorded as **partial**, with what passed, what failed and what remains.
- One place owns each fact: this file owns procedure, STATUS owns current state and the order of work, LEDGER owns what waits on people, the topic documents own contracts, and DECISIONS owns policy. Link; don't repeat.
- Keep STATUS short: what is true now and what is next. Keep a temporary scratch list outside the repo. Commit coherent checkpoints, distinguishing them from verified closure.

A session stops and asks when:

- documents contradict each other;
- a new dependency seems needed;
- a stored format would change after real use;
- anything would delete data;
- content it needs does not exist.

### Done means

- Types, lint, the dependency test, unit tests and the budgets pass: `npm run check` runs every gate in order (toolchain, typecheck, lint, test, build, then the legacy app's verify) and stops at the first that fails.
- Screens are looked at in three widths and both themes.
- Every control works by keyboard, shows focus, has a name, and is at least 44 px to touch. From package 1.4 the accessibility audit (`tests/browser/audit.ts`) checks names, targets (and that buttons grow with the text size), the contrast of all text against what is really behind it, and that nothing scrolls sideways or runs off the side of the screen, over the kit gallery in every look, over each screen of each preset in both themes, and over Simple's and Everything's screens at the largest text size on a 320 px phone in each language; the gallery's test also tabs through every control and checks its focus ring.
- Nothing worked out is stored, and nothing is written except through a command.
- For Simple: a real try with your mother.

### Budgets

| Measure | Budget |
|---|---|
| Tapping the icon to a usable Today, offline, after the first visit | Under 1 second on a phone |
| Any tap to a visible response | Under 0.1 second |
| Working out one picture of the moving figure, on a phone | Under 16 ms, so sixty pictures a second. Its painting is the graphics chip's, checked on real phones |
| Working out a year of facts | Under 0.2 second on a phone |
| App shell and Today, compressed | Under 150 KB |
| Everything the app can ever download, compressed | Under 10 MB: an alarm, not a target (owner, 24 Dec 2026) |
| One person's data after a year | Under 5 MB |

Each budget has a test. The harness is `tools/budgets.ts`, run by `tests/budgets.test.ts`: every budget is measured, measured in Chromium by a browser test the harness names (which judges it with the harness's own `judge`), or reported as to-do, naming the package that brings what it measures; the type makes a budget with none of these a compile error. The limits themselves are in `contracts/performance-budgets.ts`. A test that times the app in a browser runs alone, after the rest (`build/test.mts`), so other tests do not compete for the CPU. Tap response is measured with the CPU slowed four times, as on a phone (package 1.3).

### Tests follow what is at stake

**Principles** (from Ayana's and Study Director's test guides):

1. **Test what someone relies on, not how the code is arranged.** A test is named for the rule it keeps.
2. **Prefer laws to examples:**
   - a round trip (write, read, write again);
   - a partition (every fact belongs to exactly one day);
   - a sum (nutrients add up);
   - an identity (add then undo leaves no trace).
3. **Check relations, not magic numbers.**
4. **Run the real thing, fake only the edges:** the real commands and data layer over an in-memory IndexedDB in Node, plus the real app in a browser. The fakes are IndexedDB in Node and the clock.
5. **Be deterministic:** a pinned clock and time zone, seeded generators, waits for conditions, never for time.
6. **A test must fail for the bug it guards:** break the code and watch it fail.
7. **Test failure part-way:** writes that fail, and writes that commit but whose verification fails, must leave newer work intact.

| Code | Test |
|---|---|
| Pure logic (plan, nutrition, checks, training, search) | Node's test runner, with fixtures |
| Storage, commands, undo, format numbers | Tests at the right layer, including failure part-way |
| Each plan check | A fixture that triggers it and one that does not |
| Journeys per presentation | Playwright with Chromium, in `npm run check`; and again in **Safari's engine** (WebKit), by `npm run test:safari` (owner, 22 Dec 2026). GitHub runs both on every push. What only Chromium can do (slowing the CPU, its own verdict on the manifest) is skipped there, and says so. This build of WebKit now and then loses the answer to a page's first request, before any of the app runs; `openAddress` (`tests/browser/engine.ts`) then asks once more, and the log says so |
| Safari on iPhone and iPad | The owner, from a short list at each phase's end: the engine under test is Playwright's build on Linux, not Safari itself |

Tests run with Node's runner (`npm test`), in the time zone `Asia/Kolkata`.

## 4. Appendix: what exists today

The gym tracker, Health Director, at commit `b0d5269`. It began as **Plate Log**, written by the owner's friend. Since package 1.1 it lives in `legacy/`, and the paths below are relative to it.

- **What it is:** strict TypeScript 7 in `source/`, bundled by esbuild (`build/build.mjs`) into one self-contained `index.html`. Data is stored in `localStorage` under `platelog.v1`. Chart.js 4.4.1 and the Space Grotesk font come from CDNs.
- **The data:**
  ```ts
  {
    ex: { [exerciseName]: { g: muscleGroup, logs: [{ d, w /*kg*/, r, wu?: 1, rpe?, note? }] } },
    plan: { 0..6 /*Mon..Sun*/: { t: title, x: exerciseNames[] } },
    body: [{ d, bw? /*kg*/, waist?, chest?, arm? /*cm*/ }],
    unit: 'kg' | 'lb', rest: seconds, theme: 'auto' | 'light' | 'dark',
    sex?: 'm' | 'f', name?: string, ws?: { d, start, end? }
  }
  ```
- **Screens:**
  - **Today:** the stepper cockpit, repeat last set, quick text and voice log, finishing a workout with confetti, and the front/back muscle map. The weekly plan by muscle sits below.
  - **Lifts:** searchable, grouped, collapsible exercise cards with Weight, Volume and Est. 1RM charts, next-session hints, a PR banner.
  - **Body:** measurement charts; Strength Level standards for bench, squat, deadlift and overhead press; Total and DOTS; the pull-up standard.
  - **More:** insights, a clickable 12-week heatmap, name, theme, units, copy/paste backup.
  - **Overlays:** the workout bar, rest timer, log-set sheet with plate calculator, detail sheet, welcome splash.
- **Carried into `core/training` and `ui/art`:**
  - `agg`, `target`, `sug`, `streak`, `e1`, `stdAt`, `pct`, `pctG`, `dotsScore`, `formatPlates`, `parseQuickLog`, `matchQuickExercise`;
  - the strength tables, DOTS coefficients and pull-up thresholds;
  - the procedural body SVG and region maps, as reference only: the figure of package 1.4b-2 is the new muscle map ([PLAN §10](PLAN.md));
  - the muscle groups (their colours are replaced by the approved calmer palette, PLAN §12);
  - about 90 library exercises;
  - the quotes.
- **Known debts:**
  - every change redraws every tab;
  - charts depend on a CDN;
  - backup is copy/paste only;
  - exercises are matched by exact name;
  - font sizes are fixed in px;
  - every string is English;
  - there are no print styles.

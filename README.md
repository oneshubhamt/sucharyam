# Sucharyam

This repository (`Health-Director` until 23 Dec 2026) began as **Health Director**, a local-first fitness and health planner and tracker, itself started from **Plate Log**. It is being redesigned, in phases, into **Sucharyam**: one app for several people, each with a presentation of their own, covering meals and all physical activity, with exercises prescribed by the owner's sister to her patients, first for her study of the weeks before a knee replacement (range of motion, stretching, strengthening, balance and aerobic exercise; [docs/RESEARCH.md](docs/RESEARCH.md)), and a Care presentation for clinicians later. Start at [docs/MASTER_PLAN.md](docs/MASTER_PLAN.md); [docs/STATUS.md](docs/STATUS.md) says where the building stands.

The repository holds two apps until package 1.8:

- **the new app**, built package by package under `source/`, `content/` and `contracts/` (what works today is in [docs/STATUS.md](docs/STATUS.md), "Now");
- **today's gym tracker**, moved to [`legacy/`](legacy/) in package 1.1 and still working, until the new app replaces it.

## Layout

| | |
|---|---|
| `source/` | The new app |
| `content/` | The library: exercises, movements, the figure's people, plans |
| `contracts/` | What code and tests both hold to: names, formats, limits, budgets, dependencies |
| `build/`, `tools/`, `tests/` | What `npm run` runs, what it shares with the tests, and the tests that span the repository (the others sit beside the code they test) |
| `legacy/` | Today's gym tracker, until package 1.8 |
| `docs/` | The documents |

What is inside each is in [BUILD §1](docs/BUILD.md).

## Toolchain

Pinned exactly: **Node 26.12.1** (`.node-version`) and **npm 12.2.1** (`engines` and `devEngines`, so npm refuses any other), TypeScript 7.0.2, oxlint 1.89.0 with oxlint-tsgolint 7.0.2005, esbuild 0.25.12 and `@types/node` 26.6.11; for tests, `fake-indexeddb` 6.2.9 and `playwright` 1.63.0 with its headless Chromium. Nothing in the toolchain ships to the browser. The app has one runtime dependency, `temporal-polyfill` 1.0.9, which only a browser without Temporal fetches.

```sh
nvm install 26.12.1 && nvm use 26.12.1   # or any way of getting Node 26.12.1
(cd ~ && npm install --global npm@12.2.1)  # if npm -v says otherwise; run outside the project, where devEngines allows it
npm ci
npx playwright install --only-shell chromium   # the browser the journeys run in (add --with-deps on a bare Linux)
```

## Commands

```sh
npm run check       # Every gate, in order: toolchain, typecheck, lint, test, build, legacy:verify
npm run typecheck   # The type gate: admission of every file, then the five compiler projects
npm run lint        # oxlint's type-aware rules, once per project
npm test            # Unit tests beside the code, the repository-wide tests and the browser journeys (TZ=Asia/Kolkata);
                    #   then, alone, the tests that time the app in Chromium
npm run test:safari # The browser journeys again, in Safari's engine (needs: npx playwright install webkit)
npm run build       # The new app into dist/ (never committed)
npm run stage       # A release for Firebase, into dist/firebase/ (needs everything committed, and the network); deploys nothing, and says what is still missing before patients. "-- study" for the study's address
npm run words       # What the Hindi and Kannada lines still need (docs/LANGUAGE.md)
npm run figure:movements  # Works out the figure's movements on each person again after content/movements/ changes ("-- bridge" for one)
npm run figure:pictures   # Then draws the still pictures again, for phones that cannot draw the figure
npm run sounds      # What sounds the steps still need, and which steps say nearly the same (buys nothing)
npm run launch      # The staged app on this computer, with the hosting's headers
npm run icons       # Draws the icon files again after source/icons/app-icon.svg changes
npm run gallery     # The development-only kit gallery, built into .tmp/gallery/ and served locally
npm run reader      # The page with which the researcher makes her key and opens the study's files, into dist/reader/

npm run legacy:build    # Today's gym tracker: legacy/source/ -> legacy/index.html
npm run legacy:verify   # Its types, typed lint, byte check of legacy/index.html, smoke and unit tests
npm run legacy:test     # Its smoke and unit tests only
```

## Run

- **The new app:** `npm run stage`, then `npm run launch`, and open the address it prints. Deploying is the owner's, by hand ([docs/BUILD.md](docs/BUILD.md) §2).
- **Today's gym tracker:** open `legacy/index.html` in a browser, or serve `legacy/` over HTTP.

> **CDN note (gym tracker only):** `legacy/index.html` loads Chart.js 4.4.1 from cdnjs and the Space Grotesk font from Google Fonts. Offline, the font falls back to the system's and charts are skipped, while logging and backup still work. The new app loads nothing from elsewhere.

## Today's gym tracker

The planner, lifts, body measurements and settings the owner's friend uses, over the browser's `localStorage`. It is described in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DATA_AND_STORAGE.md](docs/DATA_AND_STORAGE.md).

## Documentation

- [Master plan](docs/MASTER_PLAN.md), with the list of every document, and [status](docs/STATUS.md)

## Branches

Development happens on `working`; `main` stays stable until changes are intentionally promoted. See [AGENTS.md](AGENTS.md) for contributor and AI agent rules.

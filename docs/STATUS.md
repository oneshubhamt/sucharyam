# Where the building stands

What is true now, what comes next, and what waits on whom. **This page alone holds the order of work;** other documents link here. Kept by each session at its end; how each package went is in [HISTORY.md](HISTORY.md).

## Now

- **Built, on `working`:** the ground, the data store, the shell, the design kit, installing and offline, the study's setup with Kannada, and the first flat drawing of the figure. `npm run check` and the journeys in Safari's engine run on every push.
- **Not yet:** the app is not deployed, and nobody uses it. Gym, Everything and Simple still show what is to come.
- **Paused (owner, 22 Dec 2026): 1.4b-2, the 3D figure.** The owner found Detailed's muscles wrong from many angles. They had been outlined by hand on the skin; the atlas's own 3D shapes were not used, and the two were never compared side by side ([PLAN §10](PLAN.md)). Agents are stopped.
  - *Proposed, not decided:* Detailed starts again from the atlas's own muscles, one step at a time, each approved by the owner: the man standing beside the atlas; the same man bending; the woman and a phone; only then exercises.
  - *Simple* has faults of its own, seen by the owner: arms thin or cut off, bodies not resting properly, older people heavy, clothes loose. Half-finished corrections are kept with the trial. Its glow uses the same outlined muscles, so where it glows is checked too.
  - Detailed holds nothing else up ([PLAN §10](PLAN.md), "When"): the study and the owner's mother need only Simple.
- **In the repository for it:** the bones, the drawing code, the camera's rules, and touch and zoom, not yet used by any screen; the trial, in [figure-trial/](figure-trial/README.md).
- **To watch:** the tap-speed test has failed twice inside a full run on 22 Dec 2026 with no change to the app's code, and passes alone at 71 to 92 of 100 ms. The margin is thin; its cause is looked into before the exercise day (S.2a) adds real screens.

## Waiting on the owner

| | What | Needed for |
|---|---|---|
| 1 | **How the figure goes on** (Now, above): whether Detailed starts again step by step, beginning with the man standing still | 1.4b-2 |
| 2 | **Your sister's corrections to the exercise draft** ([PREHAB_DRAFT.md](PREHAB_DRAFT.md); sent to you as a Word file to pass on) | S.2c, 2.1 |
| 3 | **The first deployment,** by hand ([BUILD §2](BUILD.md)), then a try on an Android phone and an iPhone: install, open, flight mode, open again; and the study setup, its date field above all | The first real use |
| 4 | **The native readers' corrections,** Hindi and Kannada. No patient is given the app in Kannada before then. One question for your mother: does she say सेव for saving on her phone? | Real use |
| 5 | **From your sister, besides:** any education (by about January 2027), who keeps the spare key to the study's files, what a patient should do when the pain is bad, a few exercises for your mother, her check of sit to stand, and the points in [RESEARCH §4](RESEARCH.md) | S.2c, 2.1 |
| 6 | **NIN's permission** for IFCT 2017 and ICMR-NIN 2020 ([NUTRITION §6](NUTRITION.md)); the personal-use data pack is the route meanwhile | Phase 3 |

**Setting up a session:** Node 26.12.1 and npm 12.2.1 (`.node-version`); where Node 22 is the default, `nvm install 26.12.1`; if `npm -v` is not 12.2.1, `npm install --global npm@12.2.1` from outside the project; then `npm ci`, and `npx playwright install --only-shell chromium` for the browser journeys.

## 1. The road, in order

Each step leaves something usable or proved. Decided by the owner on 16 and 22 Dec 2026 ([DECISIONS](DECISIONS.md)).

| | Step | What it is | Why then | What it needs |
|---|---|---|---|---|
| ✓ | **Groundwork** (phase 0) | The plan, the rules and the licences | Nothing is built on guesses | — |
| ✓ | **Foundations** (1.1, 1.2) | The project, its checks, and safe storage on the phone | Everything else stands on it | — |
| ✓ | **Screens and look** (1.3, 1.4) | Presentations, navigation, colours, type, charts | Every later screen reuses them | — |
| ✓ | **Install and offline** (1.7) | Opens like an app, without internet | Patients use their own phones | The owner deploys it, then tries it on phones |
| ✓ | **Study setup** (S.1) | Kannada, and setting up a patient's phone | The study has a date: its ethics committee, about mid-March 2027 | A native reader; the owner's sister's answers |
| ✓ | **First figure** (1.4b-1) | Movements as data, and a flat drawing | The movement had to be right before the look | — |
| 1 | **The figure** (1.4b-2) — *paused* | A real-looking person who shows each exercise | Every exercise is shown with it | The owner's word on how it goes on; the sister's check |
| 2 | **Encryption** (1.9) | Health records locked on the phone | Before the first real record; far harder after | — |
| 3 | **The exercise day** (S.2a) | The day's cards: do it, tap done, say how it felt | It is the app, for patients and the owner's mother | The figure in Simple |
| 4 | **Files and reminders** (S.2b) | Export for the study, save and restore, calendar reminders | A lost phone must not lose records | — |
| 5 | **The exercises** (S.2c) | The study's exercises, drawn and spoken | The screens are ready for them by then | The sister's corrected list, her message for bad pain, a voice in each language |
| 6 | **The owner's mother starts** (2.1) | Her few exercises and a walk, in Hindi | She comes first, and the parts she needs exist | Her times, her phone, a few exercises |
| 7 | **The study's pilot** (S.3) | People over 60 try it, then a small trial run | Before the ethics committee sees it | The sister, and a few volunteers |
| 8 | **The gym** (1.5, 1.6, 1.8) | The friend's workouts, in the new look; the old app retires | The old app still works meanwhile | The friend's try |
| 9 | **Food** (the rest of phase 2, then 3) | Meals for the mother, then full nutrients | A large part, and nobody is held up by it | Meal times and foods; NIN's permission |
| 10 | **The full library** (phase 4) | Every exercise drawn, muscles by effort | Once people use the app daily | The sister's checks |
| 11 | **Care** (phase 5) | The clinicians' side: write plans, follow progress | Last: it is for two people, and builds on all the rest | The sister's way of working |

**What the later phases hold:**

| Phase | Delivers | Who can start using it |
|---|---|---|
| **2 Your mother, the rest** | After 2.1: her slots and choices for food, and her food plans (hardwired). **Phase 2 is done when she has used it unaided.** | Your mother |
| **3 Food and nutrients** | The nutrient registry; the food library seed; dishes with yield; home measures; supplements. ICMR-NIN targets with the average requirement, RDA and upper limits. Intake with coverage, and 7- and 28-day averages. Food search. The plan-check registry. The Everything presentation. | You, your father |
| **4 Exercise library and art** | The single library, exercise pages, and the figure's poses and animation for every exercise, with glowing muscles (the figure itself is built in 1.4b-1 and 1.4b-2). How hard each muscle works, from OpenSim, worked out when an exercise is prepared, and muscles that bulge with it (PLAN §10); these two wait until people use the app daily (owner, 22 Dec 2026) | Everyone |
| **5 Care** | The Care presentation, which feels like a separate app for clinicians: a plan builder, plans sent between phones as files and imported, seeing how a plan went. The clinical aids on the figure, once the app is in daily use (owner, 22 Dec 2026): a body chart, what lies under a spot, what loads it, measurements over time; the workspace (assessment sessions, measurements on the figure, participants and export, programmes sent as files); the app never names a diagnosis (PLAN §10, "Care") | Your sister, you |

Each phase is checked in screenshots at 390, 820 and 1440 px, in both themes and in every presentation it touches. The core logic has tests.

## 2. Work packages

Each package is one session's work. To start one, write: "Build package 1.N of docs/STATUS.md." (or S.N, 2.1). A session reads [AGENTS.md](../AGENTS.md), this file, and the documents its package names; every S package reads [RESEARCH.md](RESEARCH.md) first.

### To build, in order

| Package | Builds | Read first | Done when |
|---|---|---|---|
| **1.4b-2 The one figure** (owner, 22 Dec 2026; replaces the separate 3D figure of 13 and 16 Dec) | **Paused** (owner, 22 Dec 2026; "Now", above). One 3D body, the woman and the man, older and younger, from MakeHuman (CC0), in two looks ([PLAN §10](PLAN.md)). **Simple first:** clothed, natural faces, the muscle tint under the clothes; bed, chair, rolled towel, pillow; close-ups; turn and zoom; our own small WebGL2 renderer; stills where a phone cannot draw it. **Detailed joins** when your sister has checked it: muscles and more from BodyParts3D (CC BY 4.0), the knee's ligaments, menisci and tendons from Open Knee(s) (CC BY 4.0, its authors asked first), both credited in the app. A trial of ten exercises on all four people exists ([figure-trial/](figure-trial/README.md)); the package brings it into the app under the app's own rules, tests and budgets, with real words in three languages. | PLAN §10, §12 | You approve the look on your phone; it plays smoothly on a modest Android phone and an iPhone; your sister has checked what Detailed names |
| **1.9 Encryption** (owner, 22 Dec 2026) | Every record encrypted on the phone before any real one is kept: the content padded and encrypted, keyed codes for kind, day and occurrence, one key per person made with their database, random profile ids, and the write path that decrypts first and checks before it writes. The study's setup asks about the screen lock and the home-screen icon. | SECURITY, DATA §2 | No known content is found in the stored bytes; every answer is stored at one length; a missing key stops the app and changes nothing; today's data tests and journeys pass on it, in Chromium and in Safari's engine; the budgets hold |
| **S.2a The programme** | Exercise plans written for someone else, generic for patients and the owner's mother (PLAN §9, §10): plan items with dose, schedule or quota, slot, dates and author; occurrences by item and day. The day of cards in Simple. One-tap done, partly or not today; after partly, how many sets, with "did some" for whoever can't recall (owner, 22 Dec 2026); the pain faces, and the place for the message after the worst one (owner, 22 Dec 2026); at home or supervised; calm Cheer; weekly steps when on. The "body pictures" setting (the woman or the man; owner's word on the look first). Proved with sit to stand, whose Hindi and Kannada words are written here. | RESEARCH §2, PLAN §6, §9, §10, DATA, LANGUAGE | A programme of sit to stand runs offline in each language, in a patient's setup and in the mother's; every answer is recorded whole and can be corrected; journeys pass; the owner has looked at the screens; its Hindi and Kannada lines are ready for review |
| **S.2b Files and reminders** (owner, 22 Dec 2026) | **The study's export,** a file per patient that only the researcher's key opens (SECURITY §4), with its reader and check number, from behind the door, by the phone's share sheet: the study code, each session with its versions and amounts, and the logs. **Save and restore for everyone** (PLAN §14): one encrypted file with everything about a person, opened by their code, checked whole before it is put back, with a copy kept to go back to. **Reminders** in the phone's calendar, for patients and the mother (PLAN §11), set up with the phone. | RESEARCH §2, PLAN §11, §14, DATA §2 | The export opens in a spreadsheet; a person's records come back whole on an empty phone, and a damaged or newer file changes nothing; the reminders open in the calendar of an Android phone and an iPhone |
| **S.2c The exercises** | The study's prehab exercises as its first plan, each a checked physio exercise and the plan pinned to its versions, each with its animated demonstration. Any education. The message for when the pain is bad, in your sister's words (owner, 22 Dec 2026). **Steps that can be heard,** recorded by a person in each language (PLAN §10; the hosting's headers then allow the app's own sound files). Needs what RESEARCH §4 lists. | RESEARCH §2, §4, PLAN §10, LANGUAGE | Your sister has checked every exercise as drawn; every animation plays smoothly on a modest phone; the programme and its recordings work offline on an Android phone and an iPhone; its Kannada lines are ready for review |
| **2.1 Your mother starts** (owner, 22 Dec 2026) | Her own plan, in Hindi: a few exercises your sister chooses, and a walk. Her reminders, her digits, and the For family door's final form (PLAN §5), settled on her own phone. A saved copy of her records before she relies on it. What she finds hard, put right. | PLAN §5, §6, §11 | She has used it unaided for a week |
| **S.3 Pilot** | First, three to five people over 60, not her patients, try the Simple screens, and what they misread is put right (owner, 22 Dec 2026). The export's final form, settled with the owner's sister (the simple one is S.2b's), and the app live at the study's own address. A pilot with the owner's sister and fixes from it. The app ready to show the ethics committee. | RESEARCH §2, §3 | The pilot is done and its fixes are in; the owner's sister has what she needs for the committee |
| **1.5 Training core** | Today's training logic moved into `core/training` with its tests (agg, target, sug, streak, e1, standards, DOTS, plates, quick log). The roughly 90-exercise library as content, in the shape 1.4b-1 declared (gym, and physio or yoga where they overlap), its muscles a detailed list, each in a group, beside the tendons, ligaments and other structures a physiotherapist needs (PLAN §10). | BUILD §4 | The existing behaviour tests pass against the new modules |
| **1.6 Gym presentation** | Today's workout cockpit, weekly plan by muscle, Lifts, Body, More (with S.2b's save and restore), rest timer, plate calculator, welcome splash, and Cheer at Lively. All in the new look, with the same layout; the muscle map is the figure's, from 1.4b-2. | PLAN §7 | Browser journeys pass (log a set three ways, build a day, read a lift card, save a body entry); screenshots looked at by the owner |
| **1.8 Close** | Owner review of real screens. `legacy/` removed (with the owner's yes). `ARCHITECTURE.md` and `DATA_AND_STORAGE.md` retired. STATUS updated. | — | The owner's friend uses it |

**For the study:** phones only (Android and iPhone), in English, Hindi and Kannada; the figure in Simple; neither OpenSim nor the Care workspace. Each package's new Kannada lines are listed in its entry in [HISTORY](HISTORY.md) when it is done, for the owner's reviewer.

### Where several agents help most

By the rules in [BUILD §3](BUILD.md) (owner, 22 Dec 2026). What isn't named here is built by one agent, with a fresh reviewer at the end.

| Package | Several agents for |
|---|---|
| **1.9** | One builds; one attacks the encryption and the write path; one tries to lose data (cut off part-way, two tabs, a missing key) |
| **1.4b-2** | Specialists for look, movement and anatomy; critics with an illustrator's and a physiotherapist's eye |
| **S.2a** | Two or three separate designs of the day's cards and of the questions after an exercise, judged blind for someone over 60; then one builds |
| **S.2b** | One builds the files; one attacks them, and restores damaged ones |
| **S.2c** | Exercises shared out in groups, each checked against your sister's corrected list by another agent; words by LANGUAGE.md |
| **1.5, 1.6** | The exercise library in groups, cross-checked; separate designs of the workout screen |
| **Phase 3** | Food and nutrient tables read twice by separate agents and compared, value by value |
| **Phases 4, 5** | The rest of the art; anatomy and clinical measures checked at their sources |
| **The end of every phase** | The full QA |

### Built

| Package | Builds | Read first | Done when |
|---|---|---|---|
| **1.1 Ground** (done, 7 Dec) | Today's app moved to `legacy/` (approved). The new layout ([BUILD §1](BUILD.md)). The pinned toolchain (Node 26.12.1, npm 12.2.1, TypeScript 7.0.2, oxlint, esbuild) with one compiler project per environment ([BUILD §2](BUILD.md)). `contracts/`. The early boot script. The dependency-direction test. `core/rules.ts`. The typed English/Hindi word list, with the Simple word-limit check. The budget tests' harness. | BUILD | `npm run check` passes on an empty app shell; a wrong import arrow fails the test |
| **1.2 Data** (done, 7 Dec) | The table of kinds with codecs and format numbers. The IndexedDB device and per-person databases. The one write path. Web Locks and `BroadcastChannel`. The `localStorage` startup mirror and storage health. `navigator.storage.persist()`. The registry of storage names. Simple undo. Sync readiness ([DATA §2](DATA.md)): per-kind sync declarations, the per-device change counter, a `rev` vector on every record and fact, write-path observers, and the recovery marker. Copy diagnostics. | DATA | Unit and browser tests: a write is whole or not at all; newer-format data is left untouched; the mirror is never read as the truth; undo restores |
| **1.3 Shell and presentations** (done, 7 Dec) | The router. Registries of places and Today sections. The Gym, Everything and Simple presets. First run (language, who it is for). Settings basics. The start-up capability check. | PLAN §5 | Each preset opens its own screens; first run works by touch and keyboard |
| **1.4 Design kit** (done, 13 Dec) | Colour roles (light and dark), type, spacing and motion tokens. Self-hosted fonts. Components. SVG charts (line, bar, spark, ring, band, heatmap, week strip). The development-only kit gallery. | PLAN §12, §13 | The gallery shows every component in both themes and at the Simple scale; contrast checks pass |
| **1.7 Install and hosting** (done, 22 Dec) | The manifest and icons. The service worker. The "new version ready" line. `build/stage-firebase.mts`, `release.config.ts` and the local launcher. The owner deploys by hand. | BUILD §2 | Installs and opens offline; staging output checked; nothing deploys by itself |
| **S.1 Study setup and Kannada** (built, 22 Dec; to be tried by your sister) | Kannada beside English and Hindi: `kn.ts` and its typeface. The Simple presentation (PLAN §6), shared by patients and the owner's mother, in any of the three languages: one day of big cards, one thing per screen, its numbers on where a programme needs doses. "Set up for someone else", behind the For family door (how it is guarded, decided here), with the study's own fields: the study code, the operation date if the programme is timed to it, and which optional logs are on. The kinds, written into DATA: the setup, a session (done, partly, not today; supervised or not) and a measurement in one shape (weekly steps first). | RESEARCH, PLAN §5, §6, DATA | The owner's sister sets up a test patient's phone in each language; journeys pass in Chromium; the screens are looked at on an Android phone and an iPhone; the first Kannada lines are ready for review |
| **1.4b-1 The figure's data and the simple drawing** (built, 22 Dec; its look waits on the owner) | The skeleton with its named joints, shared by the female and male bodies. Poses as data (joint angles, timings, camera, props, muscles worked and how hard). The exercise entry's whole shape declared in `domain/` with its content tests (PLAN §10, "One library": collections, how it is done with its ranges, source and check, variant of, version). The motion code in `core/` (blending poses, planted feet, joint ranges, the camera's path), tested in Node. The simple drawing: an SVG figurine, clean and clothed, female and male, with the muscles at work as softly tinted regions; its muscle map, front and back; stills for thumbnails and reduced motion. The view interface both renderers share (the "body pictures" setting moved to S.2a). One exercise as proof. No new dependency. | PLAN §10, §12 | The owner approves the simple drawing's look after rounds of screenshots; the exercise plays smoothly on the owner's mother's phone |

## 3. What the owner still has to supply

**For package 2.1, your mother's start** (owner, 22 Dec 2026):

- **Your sister:** a few exercises for your mother, each with dose, schedule or quota, slot and precautions, and what she should do when the pain is bad.
- **Your mother:**
  - when she usually walks and exercises;
  - whether she reads digits as 1-2-3 or १-२-३;
  - her phone's make, for the reminder method.

**For the rest of phase 2, her food:** her meal slots and usual times; the 2–4 foods she eats in each; the precautions to build in; her age, weight and conditions, if targets are to be personal.

**For phase 3:** your own slots, foods and targets, and the deeper nutrient discussion you mentioned.

**For the study's app:** the list is in [RESEARCH §4](RESEARCH.md), and what its ethics approval must cover in [RESEARCH §3](RESEARCH.md). The Kannada review is arranged by you, each time a package's lines are ready.

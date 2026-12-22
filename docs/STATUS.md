# Where the building stands

What is true now, what comes next, and what waits on whom. Kept by each session at its end; how each package went is in [HISTORY.md](HISTORY.md). The plan is in [PLAN.md](PLAN.md); how it is built is in [BUILD.md](BUILD.md).

## Now

**Built, on `working`:** 1.1 to 1.4 (ground, data, shell, design kit), 1.7 (install and hosting), S.1 (study setup and Kannada) and 1.4b-1 (the figure's data and the simple drawing). The app is not deployed, and nobody uses it daily yet: Gym, Everything and Simple still show what is to come.

**The audit's faults are fixed (22 Dec 2026).** The owner asked for the plans, documents and app to be audited, then for its faults and documents to be put right:

- **Every tap on the text size counts,** however fast, and on a phone the button stays under the finger as the text grows.
- **A new day is shown at 04:00** in an app left open, not only on coming back to it.
- **The largest text fits the smallest phone** (200% at 320 px, in all three languages). Before, the tab bar ran off the screen, and More, the way to settings, could not be reached.
- **The arrow keys** move between the presentations without choosing one; Space or Enter chooses.

*Proof:* `npm run check` passes. Each new browser test was watched to fail without its fix. Tried in Chromium only, not on a real phone or in Safari.

**Ready for the study (owner, 22 Dec 2026):** the session record now holds the versions shown and how much was done, and the app can be staged for the study's own address. The third accepted change, a simple export, is part of S.2.

**Next: S.2, the programme,** once the exercise list is settled (below).

## Waiting on the owner

| | What | Needed for |
|---|---|---|
| 1 | **The figure's look:** does it move smoothly, and are the people, clothes and colours right? | Finishing 1.4b-1 |
| 2 | **The audit's recommendations** (next table) | S.2 and 1.4b-2 |
| 3 | **The first deployment,** by hand ([BUILD §2](BUILD.md)), then a try on an Android phone and an iPhone: install, open, flight mode, open again; and the study setup, its date field above all | The first real use |
| 4 | **The native readers' corrections,** Hindi and Kannada. No patient is given the app in Kannada before then. One question for your mother: does she say सेव for saving on her phone? | Real use |
| 5 | **From your sister:** the exercise list and any education (by about January 2027), her check of sit to stand, and the points in [RESEARCH §4](RESEARCH.md) | S.2 |
| 6 | **NIN's permission** for IFCT 2017 and ICMR-NIN 2020 ([NUTRITION §6](NUTRITION.md)); the personal-use data pack is the route meanwhile | Phase 3 |

**Recommended by the audit and a second look at the plan (22 Dec 2026), not yet decided (nothing below is in the plan until the owner says so):**

| Recommendation | Why |
|---|---|
| The browser tests also run in Safari's engine | The iPhone is untested; it needs a second test browser |
| Claude drafts the exercise list from published NHS leaflets, for your sister to correct | S.2 waits on it |
| One 3D body with two looks, clothed and anatomical, after a small trial of one leg bending on a phone | One figure to make and check instead of two; it changes the plan of 16 Dec ([PLAN §10](PLAN.md)). The simple drawing stays for the study either way |
| Your mother starts straight after S.2, with a few exercises and a walk; food follows | She is the first priority, and S.2 builds most of what her exercise day needs |
| The gym screens (1.5, 1.6) come before the 3D figure (1.4b-2) | Your friend waits behind the least certain package; the simple muscle map is enough to start. 1.5 needs nothing from anyone, so it can fill any wait for the exercise list |
| Save and restore a person's records as a file, for everyone, before daily use | A lost phone or cleared browser loses everything; today backups wait for sync |
| What a patient should do when pain is bad: words your sister writes, shown after the worst face | The pain faces are recorded, and nothing follows from them |
| Reminders for patients in S.2, not only in phase 2 | A programme that is forgotten cannot be studied |
| Each exercise's steps can be heard: recorded by a person, kept offline | Simple relies on reading; a phone may have no Kannada voice of its own |
| Three to five people over 60 try S.2's screens before the pilot | Faults in understanding are cheapest to mend then |
| OpenSim, bulging muscles and the clinical aids wait until people use the app daily | Each is large, and nobody needs them yet |

**Setting up a session:** Node 26.12.1 and npm 12.2.1 (`.node-version`); where Node 22 is the default, `nvm install 26.12.1`; if `npm -v` is not 12.2.1, `npm install --global npm@12.2.1` from outside the project; then `npm ci`, and `npx playwright install --only-shell chromium` for the browser journeys.

## 1. Phases

Each phase leaves something usable daily.

| Phase | Delivers | Who can start using it |
|---|---|---|
| **0 Groundwork** | This plan split into the documents of [BUILD §3](BUILD.md). `AGENTS.md` and `CLAUDE.md` rewritten. Licence checks for IFCT 2017, ICMR-NIN 2020 and USDA FoodData Central. The nutrient registry specified. | — |
| **1 Foundations and Gym** | The new project shape ([BUILD §1](BUILD.md)). The table of kinds and the IndexedDB store, per person, with format numbers, the one write path and simple undo. Presentations and the word list. The design kit with its gallery and SVG charts. The figure, two ways (1.4b-1 and 1.4b-2). The **Gym presentation, same layout in the new look**. The installable app, Firebase staging and release identity. | Your friend |
| **The owner's sister's study** (owner, 16 Dec 2026) | Packages S.1 to S.3 (§2), in the order 1.7, S.1, 1.4b-1, S.2, S.3, then 1.4b-2, before 1.5, 1.6 and 1.8: a study setup on the patient's phone, the exercises patients do before surgery (with doses, animated demonstrations as the simple drawing, and any education), adherence at home or supervised, optional logs (weekly steps first), an export file, English, Hindi and Kannada, and a pilot ([RESEARCH](RESEARCH.md)). Graded motor imagery is given offline by her, not in the app. Shown to the study's ethics committee in about mid-March 2027 | Your sister's patients |
| **2 Your mother** | The Simple presentation, exercise plans with schedules, quotas and occurrences, one-tap recording, "not today", the pain faces and "set up for someone else" are built first, in S.1 and S.2 (shared with patients; owner, 16 Dec 2026). Phase 2 adds slots and choices for food, her plans (hardwired), her reminders and her digits, the For family door's final form. **Done when she has used it unaided.** | Your mother |
| **3 Food and nutrients** | The nutrient registry; the food library seed; dishes with yield; home measures; supplements. ICMR-NIN targets with the average requirement, RDA and upper limits. Intake with coverage, and 7- and 28-day averages. Food search. The plan-check registry. The Everything presentation. | You, your father |
| **4 Exercise library and art** | The single library, exercise pages, and the figure's poses and animation for every exercise, with glowing muscles (the figure itself is built in 1.4b-1 and 1.4b-2). How hard each muscle works, from OpenSim, worked out when an exercise is prepared, and muscles that bulge with it (PLAN §10) | Everyone |
| **5 Care** | The Care presentation, which feels like a separate app for clinicians: a plan builder, plans sent between phones as files and imported, seeing how a plan went. The clinical aids on the figure: a body chart, what lies under a spot, what loads it, measurements over time; the workspace (assessment sessions, measurements on the figure, participants and export, programmes sent as files); the app never names a diagnosis (PLAN §10, "Care") | Your sister, you |

Each phase is checked in screenshots at 390, 820 and 1440 px, in both themes and in every presentation it touches. The core logic has tests.

## 2. Work packages

Each package is one session's work. To start one, write: "Build package 1.N of docs/STATUS.md." A session reads [AGENTS.md](../AGENTS.md), this file, and the documents its package names.

| Package | Builds | Read first | Done when |
|---|---|---|---|
| **1.1 Ground** (done, 7 Dec) | Today's app moved to `legacy/` (approved). The new layout ([BUILD §1](BUILD.md)). The pinned toolchain (Node 26.12.1, npm 12.2.1, TypeScript 7.0.2, oxlint, esbuild) with one compiler project per environment ([BUILD §2](BUILD.md)). `contracts/`. The early boot script. The dependency-direction test. `core/rules.ts`. The typed English/Hindi word list, with the Simple word-limit check. The budget tests' harness. | BUILD | `npm run check` passes on an empty app shell; a wrong import arrow fails the test |
| **1.2 Data** (done, 7 Dec) | The table of kinds with codecs and format numbers. The IndexedDB device and per-person databases. The one write path. Web Locks and `BroadcastChannel`. The `localStorage` startup mirror and storage health. `navigator.storage.persist()`. The registry of storage names. Simple undo. Sync readiness ([DATA §2](DATA.md)): per-kind sync declarations, the per-device change counter, a `rev` vector on every record and fact, write-path observers, and the recovery marker. Copy diagnostics. | DATA | Unit and browser tests: a write is whole or not at all; newer-format data is left untouched; the mirror is never read as the truth; undo restores |
| **1.3 Shell and presentations** (done, 7 Dec) | The router. Registries of places and Today sections. The Gym, Everything and Simple presets. First run (language, who it is for). Settings basics. The start-up capability check. | PLAN §5 | Each preset opens its own screens; first run works by touch and keyboard |
| **1.4 Design kit** (done, 13 Dec) | Colour roles (light and dark), type, spacing and motion tokens. Self-hosted fonts. Components. SVG charts (line, bar, spark, ring, band, heatmap, week strip). The development-only kit gallery. | PLAN §12, §13 | The gallery shows every component in both themes and at the Simple scale; contrast checks pass |
| **1.4b-1 The figure's data and the simple drawing** (built, 22 Dec; its look waits on the owner) | The skeleton with its named joints, shared by the female and male bodies. Poses as data (joint angles, timings, camera, props, muscles worked and how hard). The exercise entry's whole shape declared in `domain/` with its content tests (PLAN §10, "One library": collections, how it is done with its ranges, source and check, variant of, version). The motion code in `core/` (blending poses, planted feet, joint ranges, the camera's path), tested in Node. The simple drawing: an SVG figurine, clean and clothed, female and male, with the muscles at work as softly tinted regions; its muscle map, front and back; stills for thumbnails and reduced motion. The view interface both renderers share (the "body pictures" setting moved to S.2). One exercise as proof. No new dependency. | PLAN §10, §12 | The owner approves the simple drawing's look after rounds of screenshots; the exercise plays smoothly on the owner's mother's phone |
| **1.4b-2 The 3D anatomy figure** (owner, 13 and 16 Dec) | The 3D renderer behind the same interface as the simple drawing, on 1.4b-1's skeleton and poses ([PLAN §10](PLAN.md)): female and male bodies from MakeHuman (CC0) on one skeleton, the female figure's anatomy adapted and checked by the owner's sister; muscles and the physiotherapy structures (tendons, ligaments and others) from the BodyParts3D atlas (CC BY 4.0, credited in the app), fitted onto both as named areas; the illustrated style, the muscle map, the Bulgarian split squat, and the continuous shot if it comes easily. three.js as the second runtime dependency, loaded only when someone has chosen 3D. Blender (and later OpenSim) run here, as tools: Blender and the atlas's files were both reached and tried on 22 Dec 2026. The atlas lacks the knee's ligaments and menisci, so their source is chosen first (PLAN §10). | PLAN §10, §12 | The owner approves the look, after rounds of screenshots; size and smoothness checked on the owner's mother's phone |
| **1.5 Training core** | Today's training logic moved into `core/training` with its tests (agg, target, sug, streak, e1, standards, DOTS, plates, quick log). The roughly 90-exercise library as content, in the shape 1.4b-1 declared (gym, and physio or yoga where they overlap), its muscles a detailed list, each in a group, beside the tendons, ligaments and other structures a physiotherapist needs (PLAN §10). | BUILD §4 | The existing behaviour tests pass against the new modules |
| **1.6 Gym presentation** | Today's workout cockpit, weekly plan by muscle, Lifts, Body, More (with Copy backup / Restore), rest timer, plate calculator, welcome splash, and Cheer at Lively. All in the new look, with the same layout; the muscle map is the figure from 1.4b-1 and 1.4b-2, drawn the way the person has chosen. | PLAN §7 | Browser journeys pass (log a set three ways, build a day, read a lift card, save a body entry); screenshots looked at by the owner |
| **1.7 Install and hosting** (done, 22 Dec) | The manifest and icons. The service worker. The "new version ready" line. `build/stage-firebase.mts`, `release.config.ts` and the local launcher. The owner deploys by hand. | BUILD §2 | Installs and opens offline; staging output checked; nothing deploys by itself |
| **1.8 Close** | Owner review of real screens. `legacy/` removed (with the owner's yes). `ARCHITECTURE.md` and `DATA_AND_STORAGE.md` retired. STATUS updated. | — | The owner's friend uses it |

### The owner's sister's study (owner, 16 Dec 2026)

Built in the order 1.7, S.1, 1.4b-1 (the figure's data and the simple drawing, which S.2 animates), S.2, S.3, then 1.4b-2, and before 1.5, 1.6 and 1.8, so the study's ethics committee can see the app in about mid-March 2027. To start one, write: "Build package S.N of docs/STATUS.md." Each reads [RESEARCH.md](RESEARCH.md) first. Phones only (Android and iPhone), in English, Hindi and Kannada. The study uses the simple drawing for its demonstrations (the 3D figure stays optional); it needs neither OpenSim nor the Care workspace. **Kannada review:** each package's new Kannada lines are listed in its entry in [HISTORY](HISTORY.md) when it is done, for the owner's reviewer.

| Package | Builds | Read first | Done when |
|---|---|---|---|
| **S.1 Study setup and Kannada** (built, 22 Dec; to be tried by your sister) | Kannada beside English and Hindi: `kn.ts` and its typeface. The Simple presentation (PLAN §6), shared by patients and the owner's mother, in any of the three languages: one day of big cards, one thing per screen, its numbers on where a programme needs doses. "Set up for someone else", behind the For family door (how it is guarded, decided here), with the study's own fields: the study code, the operation date if the programme is timed to it, and which optional logs are on. The kinds, written into DATA: the setup, a session (done, partly, not today; supervised or not) and a measurement in one shape (weekly steps first). | RESEARCH, PLAN §5, §6, DATA | The owner's sister sets up a test patient's phone in each language; journeys pass in Chromium; the screens are looked at on an Android phone and an iPhone; the first Kannada lines are ready for review |
| **S.2 The programme** | Also the "body pictures" setting (the woman or the man; owner's word on the look first), and sit to stand in Hindi and Kannada (both from 1.4b-1). Exercise plans written for someone else, generic for patients and the owner's mother (PLAN §9, §10): plan items with dose, schedule or quota, slot, dates and author; occurrences by item and day; one-tap done, partly or not today (after partly, how many sets, with "did some" for whoever can't recall; owner, 22 Dec 2026), the pain faces, at home or supervised, with calm Cheer. The study's prehab exercises as its first plan, each a checked physio exercise and the plan pinned to its versions: each with its animated demonstration as the simple drawing (the first exercises animated after 1.4b-1's own), any education, weekly steps when on. **A simple export file per patient** (owner, 22 Dec 2026), from behind the door, by the phone's share sheet: the study code, each session with its versions and amounts, and the logs. Needs the exercise list and education content (RESEARCH §4). | RESEARCH §2, PLAN §6, §9, §10, DATA | The programme runs offline on an Android phone and an iPhone, every animation plays smoothly on a modest phone, and its records are whole and leave the phone as a file she can open; the same plan works in the mother's Simple setup in Hindi; its Kannada lines are ready for review |
| **S.3 Pilot** | The export's final form, settled with the owner's sister (the simple one is S.2's), and the app live at the study's own address. A pilot with the owner's sister and fixes from it. The app ready to show the ethics committee. | RESEARCH §2, §3 | The pilot is done and its fixes are in; the owner's sister has what she needs for the committee |

## 3. What the owner still has to supply

**For phase 2, when the time comes:**

- **Your mother:**
  - her slots and usual times;
  - the 2–4 foods she eats in each slot;
  - the precautions to build in;
  - her age, weight and conditions, if targets are to be personal;
  - whether she reads digits as 1-2-3 or १-२-३;
  - her phone's make, for the reminder method.
- **Your sister:** the exercises for your mother, each with dose, schedule or quota, slot and precautions.

**For phase 3:** your own slots, foods and targets, and the deeper nutrient discussion you mentioned.

**For the study's app (packages S.1 to S.3; 16 Dec 2026):**

- **From your sister** ([RESEARCH §4](RESEARCH.md)), for S.2 by about January 2027: the exercise list (each with dose, frequency, how long before surgery, and how it is done, so its animation is right), and any education content.
- **The Kannada review** (arranged by you): the lines of S.1, then S.2 and S.3, each when that package is done.
- **The study's ethics approval and consent wording,** before any real participant's data is recorded, and what India's Digital Personal Data Protection Act, 2023 asks of it.

---

# Where the building stands

What is true now and what comes next. **This page alone holds the order of work;** other documents link here. Kept by each session at its end; how each package went is in [HISTORY.md](HISTORY.md).

## Now

- **The study's app comes first** (owner, 23 Dec 2026): Sucharyam's part for the study, which patients will know as **SwasthOS** ([RESEARCH §2](RESEARCH.md)). The anatomical man, food and the rest come after it.
- **Built:** everything marked ✓ below. In short: the app installs and works offline, keeps every record encrypted on the phone, sets up a patient's phone in three languages, and gives the day's exercises, with a figure that shows **eighteen movements, some under each of the study's five components.** A patient's records leave the phone as a file only the researcher can open, the family's as a saved copy that can be brought back, and the phone's calendar rings.
- **Next: the exercises, S.2c,** begun. The part that waits on nobody is the way to hear the steps; the rest waits for the sister's corrected list, her words for bad pain, and voices.
- **Not yet:** the app is not deployed, and nobody uses it. The study's file cannot be made until the owner's sister has made her keys (`npm run reader`; [LEDGER](LEDGER.md), item 11). Gym and Everything still only say what is to come.
- **No patient, and not the owner's mother,** can be given an exercise nobody has checked (`mayBePrescribed`), or a plan without its words for bad pain (`mayBeGiven`). None of the eighteen is checked yet. `npm run trial` makes a copy in which they can be tried; the owner has one as a private page.
- **The anatomical man** stands, and the owner has approved him standing; he is not in the app, and waits until the study's app is built ([ANATOMY §7](ANATOMY.md)).

**To watch:**

- **The tap-speed test:** 62 to 80 of its 100 ms on GitHub. On a slow machine it can fail with nothing changed (71 to 129 ms, 22 Dec 2026). The limit is not loosened.
- **A weak phone and the moving figure:** the figure steps down by itself, to softer pictures and then still ones. Whether a real phone needs it is for the try on phones ([LEDGER](LEDGER.md), item 16).
- **A person's year is 4.76 of its 5 MB,** since encryption takes room. It is measured again when phase 2's foods are designed; if it goes over, the choices are smaller padding (which hides less) or a larger limit: the owner's to decide.

**What waits on people** is in the [LEDGER](LEDGER.md); building does not wait for it.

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
| ✓ | **The figure, in Simple** (1.4b-2) | A real-looking person who shows each exercise | Every exercise is shown with it | The owner's yes at each step; the sister's check |
| ✓ | **Encryption** (1.9) | Health records locked on the phone | Before the first real record; far harder after | — |
| ✓ | **The exercise day** (S.2a) | The day's cards: do it, tap done, say how it felt | It is the app, for patients and the owner's mother | The figure in Simple (built) |
| ✓ | **Files and reminders** (S.2b) | Export for the study, save and restore for the family, calendar reminders, the study's own name | A lost phone must not lose records | The sister's two keys; a try on real phones |
| 5 | **The exercises** (S.2c) — *next, begun* | The study's exercises, drawn and spoken, in five components | The screens are ready for them by then | The sister's corrected list, her message for bad pain, a voice in each language |
| 6 | **The owner's mother starts** (2.1) | Her few exercises and a walk, in Hindi | She comes first, and the parts she needs exist | Her times, her phone, a few exercises |
| 7 | **The study's pilot** (S.3) | People over 60 try it, then a small trial run; SwasthOS gets its own copy | Before the ethics committee sees it | The sister, and a few volunteers |
| 8 | **The gym** (1.5, 1.6, 1.8) | The friend's workouts, in the new look; the old app retires | The old app still works meanwhile | The friend's try |
| 9 | **Food** (the rest of phase 2, then 3) | Meals for the mother, then full nutrients | A large part, and nobody is held up by it | Meal times and foods; NIN's permission |
| 10 | **The full library** (phase 4) | Exercise pages, whatever is left of the list, and how hard each muscle works | Once people use the app daily | The sister's checks |
| 11 | **Care** (phase 5) | The clinicians' side: write plans, follow progress | Last: it is for two people, and builds on all the rest | The sister's way of working |

**Alongside, all the way:** the exercises of [EXERCISES.md](EXERCISES.md), drafted and drawn in batches, and the [LEDGER](LEDGER.md)'s answers, put in as they come (owner, 22 Dec 2026).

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
| **S.2c The exercises** (begun, 23 Dec 2026) | The study's prehab exercises as its first plan, **in the five components the owner's sister named** (range of motion, stretching, strengthening, balance, aerobic; [PREHAB_DRAFT](PREHAB_DRAFT.md)): first the ones no figure showed, two stretches, balance in three stages, walking, and the sitting knee bend (drawn and in the draft plan, 24 Dec 2026); each a checked physio exercise and the plan pinned to its versions, each with its animated demonstration. Any education. The message for when the pain is bad, in your sister's words (owner, 22 Dec 2026). **Steps that can be heard,** recorded by a person in each language (PLAN §10; the hosting's headers then allow the app's own sound files). Needs what RESEARCH §4 lists. | RESEARCH §2, §4, PLAN §10, LANGUAGE | Every level holds all five components, by a test; your sister has checked every exercise as drawn; every animation plays smoothly on a modest phone; the programme and its recordings work offline on an Android phone and an iPhone; its Hindi and Kannada lines are ready for review |
| **2.1 Your mother starts** (owner, 22 Dec 2026) | Her own plan, in Hindi: a few exercises your sister chooses, and a walk. Her reminders, her digits, and the For family door's final form (PLAN §5), settled on her own phone. A saved copy of her records before she relies on it. What she finds hard, put right. | PLAN §5, §6, §11 | She has used it unaided for a week |
| **S.3 Pilot** | First, three to five people over 60, not her patients, try the Simple screens, and what they misread is put right (owner, 22 Dec 2026). The export's final form, settled with the owner's sister (the simple one is S.2b's), and the app live at the study's own address, as SwasthOS, from its own repository ([DECISIONS](DECISIONS.md), 24 Dec 2026). A pilot with the owner's sister and fixes from it. The app ready to show the ethics committee. | RESEARCH §2, §3 | The pilot is done and its fixes are in; the owner's sister has what she needs for the committee |
| **1.5 Training core** | Today's training logic moved into `core/training` with its tests (agg, target, sug, streak, e1, standards, DOTS, plates, quick log). The roughly 90-exercise library as content, in the shape 1.4b-1 declared (gym, and physio or yoga where they overlap), its muscles a detailed list, each in a group, beside the tendons, ligaments and other structures a physiotherapist needs (PLAN §10). | BUILD §4 | The existing behaviour tests pass against the new modules |
| **1.6 Gym presentation** | Today's workout cockpit, weekly plan by muscle, Lifts, Body, More (with S.2b's save and restore), rest timer, plate calculator, welcome splash, and Cheer at Lively. All in the new look, with the same layout; the muscle map is the figure's, from 1.4b-2. | PLAN §7 | Browser journeys pass (log a set three ways, build a day, read a lift card, save a body entry); screenshots looked at by the owner |
| **1.8 Close** | Owner review of real screens. `legacy/` removed (with the owner's yes). `ARCHITECTURE.md` and `DATA_AND_STORAGE.md` retired. STATUS updated. | — | The owner's friend uses it |
| **1.4b-2, the rest: Detailed** (after step 7, the study's app; owner, 23 Dec 2026. Whether before or after the gym is the owner's to say) | The same body showing its muscles, first standing still: the man, then the woman; movement not before phase 4. Muscles from BodyParts3D (CC BY 4.0, credited in the app); the knee's ligaments and menisci from Open Knee(s), its authors asked first, or made by us. | PLAN §10, ANATOMY, FIGURE | The owner's sister has checked what it names; you approve each step |

**For the study:** phones only (Android and iPhone), in English, Hindi and Kannada; the figure in Simple; neither OpenSim nor the Care workspace. Each package's new Hindi and Kannada lines are named in the [LEDGER](LEDGER.md), item 20, when it is done, for the native readers.

### Where several agents help most

By the rules in [BUILD §3](BUILD.md) (owner, 22 Dec 2026). What isn't named here is built by one agent, with a fresh reviewer at the end.

| Package | Several agents for |
|---|---|
| **1.4b-2** | Specialists for look, movement and anatomy; critics with an illustrator's and a physiotherapist's eye |
| **S.2a** | Two or three separate designs of the day's cards and of the questions after an exercise, judged blind for someone over 60; then one builds |
| **S.2b** | One builds the files; one attacks them, and restores damaged ones |
| **S.2c** | Exercises shared out by component, each checked against your sister's corrected list by another agent, and looked at by a critic with a physiotherapist's eye, the balance ones above all; words by LANGUAGE.md |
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
| **S.2b Files and reminders** (built, 26 Dec 2026; waits for her keys, and for real phones) | **The study's export,** a file per patient that only the researcher's key opens (SECURITY §4), with its reader and check number, from behind the door, by the phone's share sheet: the study code, each session with its component, versions and amounts, and the logs. **Save and restore for the family** (PLAN §14), not for study patients, whose export is their copy: one encrypted file with everything about a person, opened by their code, checked whole before it is put back, with a copy kept to go back to. **Reminders** in the phone's calendar, for patients and the mother (PLAN §11), set up with the phone. **The app's name, one word for each address** (owner, 24 Dec 2026): SwasthOS on the study's, Sucharyam on the family's, on every screen, under the icon, in reminders and in file names; the lines that hold it get a small word review ([LANGUAGE](LANGUAGE.md)). | RESEARCH §2, SECURITY §4, PLAN §11, §14, DATA §2 | The export opens in a spreadsheet; the notice that the browser may clear the app's data offers saving a copy, or on a study phone the export; a copy staged for the study says SwasthOS everywhere and Sucharyam nowhere; a person's records come back whole on an empty phone, and a damaged or newer file changes nothing; the reminders open in the calendar of an Android phone and an iPhone |
| **S.2a The programme** (built, 23 Dec 2026; waits for the owner's look) | Exercise plans written for someone else, generic for patients and the owner's mother (PLAN §9, §10): plan items with dose, schedule or quota, slot, dates and author; occurrences by item and day. The day of cards in Simple. One-tap done, partly or not today; after partly, how many sets, with "did some" for whoever can't recall (owner, 22 Dec 2026); the pain faces for the mother and the daily 0 to 10 pain scale for patients, with the place for the message when it is bad; levels, with a view of the one the person is on and what comes next, moved on behind the door (the owner's sister, 22 Dec 2026; [RESEARCH §2](RESEARCH.md)); at home or supervised; the credit for BodyParts3D, which the first screen with the figure must carry (PLAN §10); calm Cheer; weekly steps when on. The "body pictures" setting (the woman or the man; owner's word on the look first). Proved with sit to stand, whose Hindi and Kannada words are written here. | RESEARCH §2, PLAN §6, §9, §10, DATA, LANGUAGE | A programme of sit to stand runs offline in each language, in a patient's setup and in the mother's; every answer is recorded whole and can be corrected; journeys pass; the owner has looked at the screens; its Hindi and Kannada lines are ready for review |
| **1.4b-2 The one figure, in Simple** (built, 23 and 24 Dec; to be looked at by the owner on a phone, and checked by the owner's sister) | One 3D body, the woman and the man, older and younger, from MakeHuman (CC0), clothed, with the muscle at work glowing through the clothes; what holds them; close-ups; turn and zoom; our own small WebGL2 renderer; softer pictures on a slow phone, stills where one cannot draw it. Eighteen movements. | PLAN §10, FIGURE | You approve the look on your phone; it plays smoothly on a modest Android phone and an iPhone |
| **1.9 Encryption** (done, 23 Dec; to be tried on a real iPhone) | Every record encrypted on the phone before any real one is kept: the content padded and encrypted, keyed codes for kind, day and occurrence, one key per person made with their database, random profile ids, and the write path that decrypts first and checks before it writes. The study's setup asks about the screen lock and the home-screen icon. `localStorage` keeps one word, light or dark, and the safety marker (owner, 23 Dec 2026). | SECURITY, DATA §2 | No known content is found in the stored bytes; every answer is stored at one length; a missing key stops the app and changes nothing; today's data tests and journeys pass on it, in Chromium and in Safari's engine; the budgets hold |
| **1.4b-1 The figure's data and the simple drawing** (done, 22 Dec; its flat drawing was replaced by 1.4b-2 and taken out on 23 Dec) | The skeleton with its named joints, shared by the female and male bodies. Poses as data (joint angles, timings, camera, props, muscles worked and how hard). The exercise entry's whole shape declared in `domain/` with its content tests (PLAN §10, "One library": collections, how it is done with its ranges, source and check, variant of, version). The motion code in `core/` (blending poses, planted feet, joint ranges, the camera's path), tested in Node. The simple drawing: an SVG figurine, clean and clothed, female and male, with the muscles at work as softly tinted regions; its muscle map, front and back; stills for thumbnails and reduced motion. The view interface both renderers share (the "body pictures" setting moved to S.2a). One exercise as proof. No new dependency. | PLAN §10, §12 | The owner approves the simple drawing's look after rounds of screenshots; the exercise plays smoothly on the owner's mother's phone |

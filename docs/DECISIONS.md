# Decisions

What was decided, reversed and left out, and why; how the plan was made; and the reference repositories. Part of the Health Director redesign. Start at [MASTER_PLAN.md](MASTER_PLAN.md). Nothing here is built until [STATUS.md](STATUS.md) says so; until then, today's code is described by [ARCHITECTURE.md](ARCHITECTURE.md) and [DATA_AND_STORAGE.md](DATA_AND_STORAGE.md).

## 1. Decisions

### The decision log

Newest last. Reversals are marked.

| Date | Decision |
|---|---|
| 1 Dec 2026 | Plan from scratch. The uploaded planner HTML was only an illustration and is set aside (Appendix B). |
| 1 Dec 2026 | One app for many people, each with a presentation of their own ([PLAN §5](PLAN.md)). |
| 1 Dec 2026 | Your mother's experience comes first. Hindi only for her, never side by side with English. |
| 1 Dec 2026 | Your friend keeps the **same layout in the new look**. |
| 1 Dec 2026 | **Cheer** (streak flame, confetti, PR banner) is an optional setting, **Lively by default for everyone**. For your mother, confetti comes only when her whole day is kept. |
| 1 Dec 2026 | Nutrient sources: ICMR-NIN 2020 for targets, IFCT 2017 for Indian foods, USDA FoodData Central for gaps. Each licence is checked before any of its data is bundled. |
| 1 Dec 2026 | **Hosting on Firebase,** in a project of its own, separate from Study Director. The owner deploys by hand, and credentials never enter the repo. |
| 1 Dec 2026 | The single generated `index.html` is **replaced by a built, installable, offline web app**. |
| 1 Dec 2026 | **IndexedDB is the main database.** `localStorage` holds only disposable or device-only things ([DATA §2](DATA.md)). |
| 1 Dec 2026 | Keep **Copy backup / Restore** in the Gym presentation's More screen until a real backup system exists. |
| 1 Dec 2026 | Code may be copied from Ayana (owner's permission), recorded in `PROVENANCE.md`. |
| 1 Dec 2026 | Modern browsers only; every device in use is from 2022 or later. |
| 1 Dec 2026 | Fasting days across the Hindu calendar: wanted, as a separate programme ([PLAN §14](PLAN.md)). |
| 7 Dec 2026 | **No hero.** Reverses the hero decisions of 1 Dec. Instead, the slot or exercise that is due now leads Today, drawn larger. |
| 7 Dec 2026 | **No one-line reader (+ bar) for now.** Logging food is one tap on a planned choice, or a food search that forgives spelling. A reader is reconsidered only once the app is fully functional, if ever. |
| 7 Dec 2026 | **Data model: Practice Director's kinds** (library, records, facts, worked out), **plus three ideas from Ayana**: repeat rules with quotas; occurrences keyed by plan item and day; whole-number quantities. |
| 7 Dec 2026 | **Dropped from Ayana:** the links store and roles, change stamps, conflict tracking, merging, change history, learning data, history compaction. |
| 7 Dec 2026 | Every record carries a format number. Data written by a newer version is left untouched (Study Director). |
| 7 Dec 2026 | **Undo is simple** (Practice Director): undo the last action for a few seconds, from memory, and edit any record afterwards. |
| 7 Dec 2026 | Each person's data is kept separate from the start. The person switcher is deferred. |
| 7 Dec 2026 | Keep the `localStorage` startup copy (no flash at startup) and the cleared-database marker. |
| 7 Dec 2026 | Safety-net snapshots are deferred. |
| 7 Dec 2026 | **The Calendar library is not copied in now.** Reverses the 1 Dec decision to copy it. Reasons in [PLAN §11](PLAN.md). Repeat rules keep the shape of the calendar standard, so Calendar's views can be added later if the Care presentation needs them. |
| 7 Dec 2026 | **No built-in `Temporal` dates.** Reverses the 1 Dec decision. Every date here is a local day or time in India, so `Intl` and small helpers suffice. |
| 7 Dec 2026 | **Three presentations:** Gym, Everything, Simple, defined as data. **One look, light and dark**, with no per-person skins. **Care is definitely coming**, slightly later (phase 5). |
| 7 Dec 2026 | Keep the For family door, "set up for someone else", the word-limit checks and the English/Hindi word list. |
| 7 Dec 2026 | **Nutrients: broad and robust from the start** ([NUTRITION §1](NUTRITION.md)). Plan checks: robust but not burdensome, as a registry of sourced rules ([CHECKS §1](CHECKS.md)). |
| 7 Dec 2026 | Exercise library and the jointed SVG figure: definitely. |
| 7 Dec 2026 | **Charts: looks decide.** Our own SVG charts by default; a charting library only if a chart cannot look right without one ([PLAN §12](PLAN.md)). |
| 7 Dec 2026 | **Your friend's old data:** no import is owed, and the code is never bent for migration. He is flexible. |
| 7 Dec 2026 | Code rules kept: pure core, commands only, one table of kinds, nothing worked out is stored, one rules file, a dependency-direction test. |
| 7 Dec 2026 | **"Instant, then true":** a tap shows at once and is saved behind it. |
| 7 Dec 2026 | **Reminders: simple but effective** ([PLAN §11](PLAN.md)). |
| 7 Dec 2026 | **No design boards up front.** The design system is built straight in code and reviewed on real screens ([PLAN §13](PLAN.md)). Everything else is written down thoroughly. |
| 7 Dec 2026 | Firebase hosting, one file for release identity, self-hosted fonts, tests matched to what is at stake: kept. |
| 7 Dec 2026 | Everything deferred is noted in [PLAN §14](PLAN.md), so none of it is lost. |
| 7 Dec 2026 | **Phase 0:** the master plan is split into PLAN, DATA, NUTRITION, CHECKS, BUILD, DECISIONS and STATUS, and `MASTER_PLAN.md` becomes the start-here page. `BUILD.md` is used rather than `ARCHITECTURE.md`, which still describes today's code until phase 1 ends. |
| 7 Dec 2026 | **Licences checked** ([NUTRITION §2](NUTRITION.md)): USDA FoodData Central is public domain (CC0) and may be bundled. IFCT 2017 and ICMR-NIN 2020 need NIN's written permission before any of their values are bundled. EFSA values may be reused with acknowledgement. The nutrient model stays source-agnostic. |
| 7 Dec 2026 | Nutrient amounts are stored per 100 g edible portion, as whole numbers of J, mg, µg or ng ([NUTRITION §3](NUTRITION.md)). |
| 7 Dec 2026 | NIN permission **deferred** (owner). For Indian values meanwhile, a **personal-use data pack** kept privately and imported on family devices, never in the public repo or app ([NUTRITION §2](NUTRITION.md)). |
| 7 Dec 2026 | Interim targets from **EFSA**, plus values the owner supplies as the doctor. |
| 7 Dec 2026 | Package 1.1 moves today's app into `legacy/` (owner: yes). |
| 7 Dec 2026 | **Lessons from Study Director's `ts-exp` (its main line), Practice Desk, Revision Director and Ayana's tests** are adopted, as listed in [REFERENCES.md](REFERENCES.md): the pinned toolchain and per-environment compiler projects, executable `contracts/`, the early boot script, data rules (unknown is not empty, newer work never overwritten, derived only from complete inputs), strict-durability writes, the change clock, copy diagnostics, the five-step session procedure with evidence, and the test principles. Backups and sync, when built, follow Study Director's engine. |
| 7 Dec 2026 | **Study Director's new backup and sync design** read (`Sync` branch `docs/sync-design.md`; the backlog's "Backup and sync review"; Practice Director's `SD` branch). Sync and backups, when built, follow it, with this app as the engine's third consumer. |
| 7 Dec 2026 | **The data is ready for the sync engine from day one** (owner: yes; DATA §2). Every kind declares its sync shape; each device keeps a change counter; every record and fact carries a `rev` version vector from format 1; the write path accepts observers that join its transaction; the storage-health marker is the engine's recovery marker; and the profile id doubles as the library id. Deletion records and the to-send list come with sync itself. |
| 7 Dec 2026 | Development-only test tools `fake-indexeddb` and `playwright` approved (never shipped). Home-screen name: "Health Director", short name "Health". |
| 7 Dec 2026 | Firebase project id **`thehealth-director`** (address `thehealth-director.web.app`); the app's name stays "Health Director". A project id cannot be changed after creation. |
| 7 Dec 2026 | **The app is named SwasthOS** (स्वस्थ, "healthy"), as both its full name and the name under the home-screen icon. The Firebase project id is **`swasthos`** (address `swasthos.web.app`). These replace "Health Director" / "Health" and `thehealth-director`. The repository and the planning documents keep "Health Director" as the project's working name; the legacy app keeps its title until package 1.8 retires it. |
| 7 Dec 2026 | Package 1.1: **`@types/node` 26.6.11** is added as a development dependency, so the node compiler project knows Node 26's API (owner: yes). It never ships. |
| 7 Dec 2026 | Package 1.1: a fourth compiler project, **`pure`** (ES2022 only: no DOM, no Node), checks `domain/`, `core/`, `content/` and `contracts/`, so the compiler itself keeps screens and storage out of the pure code ([BUILD §2](BUILD.md); owner: yes). |
| 7 Dec 2026 | **Storage names use `swasthos`** (owner): the device database `swasthos`, each person's `swasthos~<profile id>`, and the `localStorage` keys `swasthos.startup-mirror`, `swasthos.device-only` and `swasthos.storage-health`. They replace the `health-director` names before any data was written under them, so nothing moves. |
| 7 Dec 2026 | **Numbers live where their readers can reach them** (owner, on the session's recommendation; AGENTS rule 6, [BUILD §1](BUILD.md) rule 6). Numbers that decide what the app does go in `core/rules.ts`. Engineering limits and budgets go in `contracts/`, because `domain/` and `data/` sit below `core/` and may not import it, while every layer, test and tool may read `contracts/`. Every value has its note either way. |
| 7 Dec 2026 | The owner allows sessions to read all of the owner's repositories and branches that they can reach. Package 1.1 read Study Director's `ts-exp` code and Practice Desk's architecture test ([REFERENCES.md](REFERENCES.md)). |
| 7 Dec 2026 | **GitHub Actions runs `npm run check` on every push to `working`** (owner), with `npm audit` as a second job; GitHub Actions is used wherever it is sensible. The actions are pinned to full commits. |
| 7 Dec 2026 | Sessions may read any repository a document refers to, on any branch, read-only (owner): Study Director, Practice Director, Practice Desk, Revision Director, Calendar, Ayana (branch `funny-shannon-2`). |
| 7 Dec 2026 | **Temporal for every date and time** (owner). Reverses "No built-in `Temporal` dates" of the same day: Safari is about to ship it, and the owner prefers it. Days, instants and time zones are Temporal values, stored as text (a day `2026-12-07`; an instant in UTC to the millisecond, `2026-12-07T05:30:00.000Z`, rather than PLAN §9's milliseconds). |
| 7 Dec 2026 | **A fallback for browsers without Temporal** (owner's choice among the options): `temporal-polyfill` 1.0.9 (MIT), so older Safari on iPhone and iPad can run the app. It is the app's one runtime dependency, fetched only where Temporal is missing, as a chunk of its own outside the app shell ([BUILD §2](BUILD.md)). |
| 7 Dec 2026 | Package 1.2: a fifth compiler project, **`browser-test`** (ES2022, Temporal, DOM and Node), for the tests that run browser code from Node: those of `data/`, `app/` and `ui/`, the fake browser, and the journeys in Chromium. The node project keeps no DOM, so tooling cannot reach for it. |
| 7 Dec 2026 | Package 1.2: **the table of kinds ships empty**; each kind arrives with the package that uses it. The write path is proven on kinds that exist only in tests. Profiles and settings, which have stores of their own, are declared on their own. |
| 7 Dec 2026 | **A `legacy` branch** keeps the gym tracker as it was before package 1.1 moved it into `legacy/`: commit `87bebe3`, with `index.html` at the top of the repository (owner: yes). It is a fixed point to go back to; nothing is developed on it. |
| 7 Dec 2026 | **One shape for every amount** (owner): `{ base: 300, unit: 'g', as: { measure: 'katori', count: 2 } }`, a whole number of a base unit with the home measure and count as written, as DATA §1's `Quantity` type has it. It replaces the other example DATA §1 gave, `{ g: 300, … }`, before any amount was stored. Which base units exist is decided with the foods (phase 2). |
| 7 Dec 2026 | Package 1.2: **device ids** take Study Director's form, `inst_<type>_<browser>_<first use>_<random>`, kept in the device's database. **Undo** lasts eight seconds (`RULES.undoSeconds`), as in Practice Director's rules (§12). |
| 7 Dec 2026 | Package 1.3: **a presentation does not carry the language or light and dark.** They are the person's own settings, chosen at first run and in settings; PLAN §5's sketch of `Presentation` drops `lang` and `theme`. A presentation gives its **text size** when chosen (Simple 1.375 times the base, about 22 px, `RULES.simpleScale`), which the person can then change in steps of an eighth (`RULES.textScaleStep`). |
| 7 Dec 2026 | Package 1.3: **screens have addresses** (`#/today`, `#/settings`), so back and forward work and the tab bar is made of links; an address the presentation does not reach goes to Today and is replaced. Each screen is a chunk fetched the first time it opens; the shell budget counts the shell with Today. |
| 7 Dec 2026 | Package 1.3: **first run asks only the language and who the app is for**, as PLAN §5 says; the profile is named "Me" (मैं) until the person names it, since a name is not asked before first use (PLAN §4). |
| 7 Dec 2026 | Package 1.3: **settings basics** are language, light or dark, text size and who it is for. Giving someone one more screen, and changing Cheer or how many numbers appear, wait for the screens and features they change; each is a new setting, not a change of format. The For family door is a quiet link for now; a long press is decided with the owner's mother in phase 2. |
| 7 Dec 2026 | Package 1.3: **the start-up capability check** requires IndexedDB, Temporal (after its fallback), Web Crypto's `randomUUID` and `getRandomValues`, and `Intl.Segmenter` (`contracts/browser-features.ts`); Web Locks, `BroadcastChannel`, `localStorage` and persistent storage are used where present. If the fallback cannot be fetched, the check names Temporal rather than leave the page blank. |
| 7 Dec 2026 | Package 1.3: **tap response is measured in Chromium with the CPU slowed four times**, from the tap to the first frame painted with the answer, for a first-run button, a tab (its screen drawn), a setting and Undo; a test that times the app runs alone, after the rest. |
| 13 Dec 2026 | **The exercise figure** (owner, after a first split-squat sketch): both hands visible; one continuous shot from the main muscle figure into the exercise; a complete, accurate muscle figure beyond today's 12 groups; female and male bodies ([PLAN §10](PLAN.md)). |
| 13 Dec 2026 | **One 3D figure for all body art** (owner): the exercise animations and the muscle map are the same figure; no second SVG body. Female and male bodies on one skeleton, an athletic build, muscles as named areas checked by the owner and sister, no ligaments, tendons or visible bones for now, exercises as data (poses, timings, camera, props, muscles). **Reverses** PLAN §10's jointed SVG figure and §12's "SVG transforms for figures". |
| 13 Dec 2026 | **The figure's look** (owner): tasteful, calm and illustrated, like vector art (flat tones as in anime, clean outlines), never a game character or a biology class; only the muscles worked are tinted, never red. **Reverses** "the existing muscle-group colours stay" (PLAN §12): the design kit proposes a calmer muscle palette for the owner's approval. |
| 13 Dec 2026 | **The figure carries what a physiotherapist needs** (owner): besides the muscles, the tendons (Achilles, patellar and others), ligaments, fasciae, joints, landmarks and nerves that physiotherapy plans and precautions name, as a list in `content/` confirmed with the owner's sister ([PLAN §10](PLAN.md)). **Reverses** "no ligaments, tendons or visible bones for now" of the same day. Deep structures show only when asked for, as a simplified see-through view, never a dissection. |
| 13 Dec 2026 | **three.js** (MIT) approved as the second runtime dependency, for the figure only, behind one view interface and loaded only where the figure shows (owner). Added, pinned and inventoried in package 1.4b. |
| 13 Dec 2026 | **The 3D figure is package 1.4b, right after the design kit, so 1.6 uses the new muscle map** (owner). Its look is refined with the owner until it is right; **there is no SVG fallback design** (owner). Stills drawn from the same model serve reduced motion, thumbnails and a browser without WebGL. The continuous shot from the muscle figure into the exercise is kept if it is no problem; it is the one nice-to-have. |
| 13 Dec 2026 | **Design tokens live in `source/ui/kit/tokens.ts`** (session, package 1.4). They are the look, not what the app does, so they sit with the kit rather than in `core/rules.ts` or `contracts/`, each colour with what it is for. The stylesheet's custom properties are generated from them at build time, so CSS and the contrast test read the same values. The WCAG levels (4.5 for text, 3 for large text and controls) are named once there. |
| 13 Dec 2026 | **The typefaces are vendored, not installed** (session, package 1.4): Inter's Latin and Noto Sans Devanagari's Devanagari, regular and semibold, copied from the `@fontsource` packages (OFL 1.1, the licence beside them), pinned by size and hash. Together 151 KB, outside the shell budget: each script's fonts load only when its text is on screen, and text shows in the system font until they arrive. Chosen in the reading test (below). |
| 13 Dec 2026 | **A line chart of a measure is fitted around its values; amounts start from zero** (session, package 1.4). Weight from zero is a flat line; its scale's marks are shown, so the fitted scale is not hidden. Bars always start from zero (PLAN §12). |
| 13 Dec 2026 | **The kit gallery's specimen words live in the gallery, in English and Hindi, not in the app's word list** (session, package 1.4). Rule 7 is about what the app shows; the gallery never ships, and the build test holds it out. Its components use the app's words wherever the app has them. |
| 13 Dec 2026 | **The muscle colours are approved** (owner): a warm neutral body, light saffron for muscles helping, deep saffron for muscles working hardest (PLAN §12). |
| 13 Dec 2026 | **The typeface is Inter with Noto Sans Devanagari** (owner). In a blind test, the same Hindi lines at Simple's size set in three typefaces marked only A, B and C, the owner's mother read A most easily (B was Mukta, C Hind). Mukta also dropped the nukta in सब्ज़ी. |
| 13 Dec 2026 | **The Hindi words were reviewed blind** (owner asked for an independent review). A separate reviewer wrote its own Hindi from the English, who reads it and where it shows, without seeing ours, then compared the two by one test: would a Hindi-speaking woman of about 60 say it or understand it at once. 31 of 84 lines changed, 53 kept. The shared words are now सेव (save), जानकारी (data; डेटा reads as an internet pack), वर्ज़न (version), यहाँ in place of "this device" (right on a phone or a laptop), दबाना (tap), पहले जैसा करें (undo), प्लान (plan) and स्क्रीन का रंग (light or dark, with अपने-आप for the device's own). The Food screen keeps आपके खाने के समय, since its slots are meals (PLAN §2). |
| 16 Dec 2026 | **The figure's anatomy, and how far it goes, in three stages** (owner; PLAN §10). *1.4b:* MakeHuman's bodies (CC0) with the BodyParts3D atlas (CC BY 4.0 since 2025: credit only, on the app's About screen) fitted onto them; Z-Anatomy (CC BY-SA 4.0) only for a structure BodyParts3D lacks; the female figure adapted from the same atlas, its pelvis, Q-angle, shoulders and muscle mass set by hand and checked by the owner's sister, since no free female muscle atlas is known. Every structure carries its Terminologia Anatomica name, so it maps onto research models. *Phase 4:* how hard each muscle works, from OpenSim's published models, worked out when an exercise is prepared and stored as data; muscles bulge with it, as illustrated shapes, not a soft-tissue simulation. *Phase 5:* clinical aids for the owner and the owner's sister (a body chart, what lies under a spot, what loads it, measurements over time). The app never names a diagnosis: software that diagnoses counts as a medical device. |
| 16 Dec 2026 | **Care also serves clinical research and the patients themselves** (owner; [PLAN §10](PLAN.md)). Besides plans for family, the Care presentation supports the owner's sister's physiotherapy research: research participants kept apart under study codes, assessment sessions with standard measures (pain, range of motion, strength, timed tests, and questionnaires once their licences are checked), left-against-right and before-and-after comparisons, and a de-identified export for analysis outside the app. Patients use SwasthOS on their own phones for the programme they are prescribed, made engaging; its first use is a knee-rehabilitation study. What the study needs from the app is in [RESEARCH.md](RESEARCH.md) (added once the repository became private); the full protocol stays with the owner's sister. |
| 16 Dec 2026 | **Care feels like a separate app for clinicians, and the rest stays as it is** (owner). Use by anyone for food, exercise and activity remains the app's first purpose. Nothing of Care shows in the other presentations, and patients never see it. |
| 16 Dec 2026 | **Every measurement has one shape, placed on the figure** (owner, on the session's proposal; [PLAN §10](PLAN.md)). A measurement is a fact holding where on the body (a structure of the atlas, with its side), which measure, the value, and how it was taken (entered by hand, from a questionnaire, later from a device). Each measure is declared once, in `content/`, with its unit, the structures and sides it applies to, which direction is better and its colour scale. From that, the figure can show any measure as a coloured layer, compare left with right, and compare before with after. Its kinds are specified in [DATA](DATA.md) with Care's (phase 5). |
| 16 Dec 2026 | **Native apps later, only if the web falls short** (owner). The installable web app (1.7) comes first. A Tauri shell for Android, iPhone and computers, wrapping the same build, is considered when a need appears that the web cannot meet, such as Bluetooth sensors on an iPhone (its browser has no Web Bluetooth). Rust and Python enter only where a function needs them; research analysis runs outside the app, on its exports. |
| 16 Dec 2026 | **OpenCap for the figure's motion, for academic, non-commercial use only** (owner, after a licence check; [PLAN §10](PLAN.md)). Stanford's OpenCap records a movement with smartphones and turns it into a scaled OpenSim model and joint angles, so the exercise animations and phase 4's muscle activity come from real, measured motion rather than hand-set poses. *Licence check (16 Dec):* its code (`opencap-core`, `opencap-processing`, the marker enhancer) is Apache 2.0; Stanford's hosted service is free for academic research, and commercial use is licensed through Model Health, Inc. *Still to read before the first capture:* the hosted service's terms and conditions on opencap.ai, which this session could not open. If they do not cover the app's use, the Apache-2.0 code is run locally instead. Capture needs iPhones. |
| 16 Dec 2026 | **OpenCap Monocular, from a single phone, is preferred** (owner). Its single-video version (Gilon, Miller and Uhlrich, 2026) estimates the same skeletal motion and forces from one static smartphone video, so capture needs one phone and no calibration of a pair. The two-phone version stays the fallback for any movement where the single view proves too inaccurate (for example, a joint hidden from the camera); the choice is made per exercise, by comparing both on the first captures. |
| 16 Dec 2026 | **The repository is private** (owner, in GitHub's settings). GitHub Actions keeps running `npm run check`, within GitHub Free's 2,000 minutes a month for private repositories. The study's requirements for the app are now written in [RESEARCH.md](RESEARCH.md), and the personal-use data pack may live in the repository ([NUTRITION §2](NUTRITION.md)). Privacy clears no licence for what the app ships: the app itself is public at `swasthos.web.app`, so NIN's permission is still needed before any IFCT or ICMR-NIN value is bundled into it. |
| 16 Dec 2026 | **The owner's sister's study recruits from about mid-March 2027** (owner). Care's research core must be built and piloted before then; the proposed order of work is in [STATUS](STATUS.md), waiting on the owner. |
| 16 Dec 2026 | **The order of work changes for the study** (owner, on the session's proposal; [STATUS](STATUS.md) §2). After package 1.4b (the 3D figure) and 1.7 (install and hosting), Care's research core is built and piloted (packages C.1 to C.4); then 1.5, 1.6 and 1.8, and phases 2 to 4. The gym tracker in `legacy/` keeps working meanwhile. |
| 16 Dec 2026 | **The study runs on phones** (owner): participants' own phones and the clinician's phone, Android or iPhone; no tablet. Care and the participant's screens are designed for a phone first and tested on both. |
| 16 Dec 2026 | **Kannada joins English and Hindi** (owner), for participants in Udupi. It arrives with package C.1: a third word list typed by English's keys, every line reviewed by a native reader (as the Hindi lines were), and a vendored Kannada typeface. |
| 16 Dec 2026 | **The ethics committee is to see the app in about three months** (owner), around mid-March 2027; recruitment follows its approval. Care's research core is built and piloted before then. The sham task and the study's measures are not yet known; they come from the owner's sister ([RESEARCH §4](RESEARCH.md)). |
| 16 Dec 2026 | **The study's app is trimmed to first principles** (owner, on the session's proposal; [RESEARCH](RESEARCH.md)). The study needs the app only to deliver 7 days of graded motor imagery, or the sham task, on participants' phones and to record that it was done: a study setup on the participant's phone, the programme (left/right judgement on photographs, imagined movement, mirror work, the sham), adherence, an export file, three languages (Kannada arriving with S.1) and a pilot. Outcome measures and allocation stay outside the app for now. The study does not use the 3D figure, OpenSim or the Care workspace. **Reverses**, for the study, the same day's Care research core (C.1 to C.4); Care's workspace, assessments and measurements on the figure return to phase 5. |
| 16 Dec 2026 | **The app gives the exercises patients do before surgery; graded motor imagery is not in the app** (the owner's sister; [RESEARCH](RESEARCH.md)). She gives GMI offline, in the traditional way, as her design always had it. The app's part in the study is the prehabilitation every patient gets before surgery: the set of exercises she will specify, each demonstrated, with its dose, plus adherence and an export file. **Reverses** the same day's app-delivered GMI and sham (left/right photographs, imagery scripts, mirror work, the sham task), which were a misreading of her design. |
| 16 Dec 2026 | **The order of work, again** (owner). Package 1.7 (install and hosting), then the study's app (packages S.1 to S.3), then 1.4b, 1.5, 1.6 and 1.8, and phases 2 to 5. **Reverses** the same morning's order, which put the 3D figure first and Care's research core after 1.7. |
| 16 Dec 2026 | **OpenCap is not needed** (owner): it measures biomechanics, which no current plan asks for. **Reverses** the two OpenCap entries above. The figure's motion comes from key poses and, where their licences allow, open motion libraries (for example CMU's, free for all uses, or the AddBiomechanics Dataset, whose licence is to be checked). |
| 16 Dec 2026 | **What the figure is for** (owner). Above all the owner's own training: choose the muscles to work, get exercises for them, tailor the day, see which muscles each exercise works and how hard (primary, secondary, tertiary), and plan the whole body over the week, soundly in physiotherapy terms. OpenSim stays for how hard each muscle works (phase 4), for gym exercises and the owner's sister's exercises alike. |
| 16 Dec 2026 | **The study's demonstrations are animations on the app's own 3D figure** (owner): the same way the app will show every exercise. So the figure (1.4b) comes between S.1 and S.2, and the study's exercises are the first the figure animates after 1.4b's own. **Changes** the same day's order to: 1.7, S.1, 1.4b, S.2, S.3, then 1.5, 1.6 and 1.8, and phases 2 to 5. The demonstrations need correct movement first; the figure's look can keep improving after. |
| 16 Dec 2026 | **Optional logs, and sessions at home or supervised** (owner). A study can turn on extra logs, weekly steps first, each a measurement in the one shape above, so more can be added without changing a stored format. A session works the same at home or supervised; a supervised one can be marked so. |
| 16 Dec 2026 | **The owner arranges the Kannada review** (owner). Each package that adds Kannada lines says, in STATUS, when they are ready for review. |
| 16 Dec 2026 | **A handheld sensing device for physiotherapists is on hold** (owner). If it is built, SwasthOS is its companion app: its readings arrive as measurements taken by a device and show as layers on the figure. |

### Open

Nothing is open. Items waiting on the owner, and the owner's answers, are in [STATUS.md](STATUS.md).

## 2. What is taken from each repository, and what is left

| From | Taken | Left |
|---|---|---|
| **Practice Director** | **Feel:** the app offers and the person decides; recorded as it happens and fixable afterwards; one main thing per screen; plain words, a fact first and then the choice; no guilt; honest numbers. **Data:** the kinds (library, records, facts, worked out, never stored). **Code:** pure core, commands only, one table of kinds, one rules file, a dependency test, budgets, simple undo. **Process:** docs are the authority, packages per session, STATUS for continuity. | The memory schedule and everything exam-specific; the full 43-board design pass; strict no-streak austerity (this app allows tasteful celebration) |
| **Study Director** | Profiles, each person's data kept apart; the idea of presentations; format numbers, and leaving newer data untouched; noticing a cleared database; the `localStorage` startup mirror; self-hosted fonts; Firebase staging and one release-identity file; tests matched to stakes; contrast checks; safe areas | Several skins; Drive sync (later, [PLAN §14](PLAN.md)); its notes, timer and planner |
| **Calendar** | The shape of repeat rules (the calendar-standard subset), and its rule that a calendar shows the app's data and never keeps its own copy, for when its views are added | The library itself, for now ([PLAN §11](PLAN.md)) |
| **Ayana** | Repeat rules with **quotas**; **occurrences keyed by plan item and day**; **whole-number quantities**; "instant, then true"; "tap, don't type; type, don't fill in forms"; how it draws SVG (pure views, layers, arrival in beats, seeded variation, a still frame under reduced motion), applied to exercise figures; its astronomy code, for the later fasting-days programme | The hero; the + bar reader; the links store, change stamps, merging, history, learning data, compaction; built-in `Temporal`; its screens, words and look |

## 3. How this plan was made

1. **1 Dec 2026, first pass (plan only).**
   - Read: Health Director (commit `b0d5269`) and the uploaded `daily_dinacharya_food_movement_planner.html`.
   - Proposed: optional modules inside the current app.
   - Owner's response: the HTML was only an illustration; plan from scratch.
2. **1 Dec, second pass.**
   - Read: Practice Director's product plan, design system, screens and data rules; Study Director's profiles, skins and storage rules; Calendar's data model and integration rules.
   - Saved as the first version of this document (`2dbc9d2`).
3. **1 Dec, Ayana.**
   - Read Ayana's data design, reader and hero (`funny-shannon-2`, `c9b385d`) at the owner's request.
   - Added a sky hero and a one-line reader (`d4d1d70`).
   - The owner then made the hero the app's own (`1e15ebe`).
4. **7 Dec, meta-analysis.**
   - The owner asked for a first-principles review: carry over only what this app needs.
   - Every item was tested ([PLAN §1](PLAN.md)) and given a verdict.
   - The owner settled each verdict. This document is the result.

## 4. Appendix: lessons from the illustration planner

The uploaded `daily_dinacharya_food_movement_planner.html` (about 2,500 lines of plain JavaScript) was an illustration only.

**Ideas kept, in the new form:**

| Planner idea | Becomes |
|---|---|
| Meal slots with several options | Slots and choices |
| "Shuffle" | "Suggest another", fixed by date |
| Kitchen notes | Notes on a plan |
| Physio notes and a safety line | Precautions on an exercise plan |
| A printable week | Later |

**Mistakes not to repeat:**

1. "Done" stored by weekday, not by date, so there was no history. Occurrence keys fix this.
2. Plans pointing at options by position in a list; deleting one moved other days onto different meals. Stable ids fix this.
3. Writes with no guard.
4. An import saved before it was checked.
5. Placeholder text saved as real data.
6. Screen state saved inside the data.
7. Hindi and English side by side on every label.

## 5. Appendix: reference repositories and what was read

| Repository | Commit read | Read | Still useful for |
|---|---|---|---|
| [Practice-Director](https://github.com/oneshubhamt/Practice-Director) (branch `claude/wonderful-newton-9tktim`) | `583b55b` | `README.md`, `CLAUDE.md`, `docs/PLAN.md`, `docs/RULES.md` (sections 1, 7, 12, 13, 15), `docs/DATA.md`, `docs/BUILD.md`, `docs/IMPLEMENTATION.md` (sections 3–5), `docs/ECOSYSTEM.md`, `docs/STUDY_DIRECTOR_IDEAS.md`, `design/README.md`, `design/reference/Design-system.png`, `Main.png`, `Phone-flow.png`, `Today-states.png`, `First-run.png` | Principles, the kinds of data, the rules of the code, the session routine |
| [study-director](https://github.com/oneshubhamt/study-director) (`main`) | `3dc7787` | `AGENTS.md`, `docs/architecture.md`, `docs/areas/ui.md`, `docs/areas/data-and-storage.md`, `source/core/profiles.js`, `build/stage-firebase.mjs`, `release.config.mjs` | Profiles, format numbers, storage health, the startup mirror, Firebase staging, release identity |
| [calendar](https://github.com/oneshubhamt/calendar) (`main`, `@director/calendar` 1.2.0) | `a60c31c` | `README.md`, `docs/ARCHITECTURE.md`, `docs/AYANA_INTEGRATION.md`, `src/core/types.ts`, `src/features/planning.ts`, `src/features/personal.ts`, `src/interoperability/ics.ts`, `src/integration/study-director.ts` | The repeat-rule shape; its views later, for Care |
| `my-ayana` (private, branch `funny-shannon-2`) | `c9b385d` | `README.md`, `ARCHITECTURE.md` (§1–6), `STYLE.md`, `DATA.md` (§1–7), `PARSER.md` (Parts 1–3), `HERO.md` (§1–4, §7, §12–13, §16), `prototypes/`; code `src/domain/graph/recurrence.ts`, `src/application/astronomy.ts`, `src/presentation/hero/` | Repeat rules and quotas, how SVG is drawn, astronomy for the fasting-days programme |
| Health-Director (this repo, `working`) | `b0d5269` | Appendix A | The training logic and muscle art to carry over |

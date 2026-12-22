# Where the building stands

Kept by each session, at its end. Newest note first. The plan is in [PLAN.md](PLAN.md); how it is built is in [BUILD.md](BUILD.md).

## Now

**Package 1.4b-1, the figure's data and the simple drawing, is built (22 Dec 2026),** on `working` (this entry's commit). It is finished when the owner approves the look and it has played smoothly on the owner's mother's phone.

*What works* (`npm run gallery`, "Muscle colours"; no screen of the app shows it until S.2):

- **One skeleton, two bodies** (`content/bodies.ts`): poses are joint angles, so sit to stand plays on both. The female body's wider hips and the inward run of the thigh (the Q-angle's look) are set by eye.
- **The simple drawing:** clothed, female and male, from any side, light and dark, with 27 muscles as tinted areas; playing with a pause button, as three stills, and as the front and back muscle map. For whoever asks for less motion it is the stills.
- **The library's shape** (`source/domain/exercise.ts`) and its first exercise, **sit to stand**. The tests play it through on both bodies. They caught the first draft with its weight behind its heels as it left the seat, now corrected.
- **Speed:** a picture takes about 10 ms of a 16 ms budget, in Chromium with the CPU slowed four times. Not tried on a real phone.

*Not done here, and why:*

- **The "body pictures" setting** moves to S.2, with the first screen that shows a figure: until then it would change nothing. It chooses the woman or the man; the choice between the drawing and 3D joins in 1.4b-2.
- **Sit to stand's Hindi and Kannada** are written in S.2 with the study's other exercises, and reviewed together ([LANGUAGE](LANGUAGE.md)).
- **Lying and kneeling** (a mat, the back as the support) join with the first exercise that needs them, in S.2.

*For the owner:* the look, from the screenshots and the moving page.

*For the owner's sister:* sit to stand's angles, muscles, tempo and cautions are a draft (`content/exercises/sit-to-stand.ts`); its steps are the NHS's. It stays out of the physio collection until she has checked it. The normal joint ranges (`content/joints.ts`) are the AAOS figures as reprinted, and the bodies' proportions Drillis and Contini's: neither source itself was read.

**The Hindi and Kannada words are reviewed blind, and always will be (owner, 22 Dec 2026),** on `working` (this entry's commit). The procedure is [LANGUAGE](LANGUAGE.md); `tests/word-review.test.ts` fails on any line whose wording, or whose English, has not been through it; `npm run words` says what is left. Its first full run changed 71 of 114 Hindi lines and 68 of 114 Kannada ones, looked at on the real screens at 390 px in the light theme. A second round then settled the lines still in doubt (4 Hindi and 8 Kannada changed; planted faults caught: plain 8 of 8, subtle 19 of 20). `npm run check` passes.

**These words are final for now (owner, 22 Dec):** building goes on without waiting for the native readers; their corrections come in as small edits.

*For the owner:*

- **The native readers' round is under way, arranged by the owner, in both languages,** starting with the lines the reviewers could not agree on ([LANGUAGE](LANGUAGE.md), "The first full run"). Until it is done, no patient is given the app in Kannada.
- **The Simple presentation's Hindi name stays सरल** (owner, 22 Dec), though every reviewer chose आसान.

*Also:* a data test that waited a fixed 10 ms could fail on a busy computer; it now waits for turns of the event loop.

**The app is renamed Sucharyam (owner, 22 Dec 2026),** from SwasthOS, on `working` (this entry's commit): every screen, the install name, the stored names and the current documents ([DECISIONS](DECISIONS.md), 22 Dec). `npm run check` passes. Notes below from before today keep the old name.

The Firebase project id is `sucharyam` too (owner, 22 Dec), so the address will be `sucharyam.web.app`; `release.config.ts` has it.

**Package S.1 Study setup and Kannada is built (22 Dec 2026),** on `working` (this entry's commit). Three things in its "done when" are people's to do: your sister trying it, the look on an Android phone and an iPhone, and the Kannada review.

*Proof:* `npm run check` passes on Node 26.12.1 and npm 12.2.1: 412 tests (410 and the 2 timed ones): 411 pass, 1 budget to-do (1.5). The shell and Today are 39 KB compressed of 150 (30 before: three word lists instead of two, and the study's kinds); the boot script is 2,884 bytes of 3,000.

*What works* (`tests/browser/study.test.ts`, in Chromium, at a phone's size and by touch):

- **A phone set up from empty to handed over, in English, Hindi and Kannada:** language, Simple, the door, "Set up for someone else", the study code, an operation date, weekly steps on, saved, read over, handed over. Every step passes the kit's audit and was looked at at 390, 820 and 1440 px in both themes. It also works with the network off (`offline.test.ts`).
- **The phone holds only the study's code,** the date and the logs. A name or a phone number typed as the code is refused.
- **The door:** a page with a big way back; it closes on Today, so back and old addresses do not lead into the settings (DECISIONS, 22 Dec; [PLAN §5](PLAN.md)).
- **What is being typed** survives another tab's change, and a setup a newer version saved is held, never written over.
- **The day of big cards** is in the kit and its gallery (`npm run gallery`): the strip, the one card due now, the compact list, a dose shown only where numbers are on. Today itself shows the date and "Coming soon" until S.2 brings the exercises.
- **The kinds** (the setup, a session, a measurement; [DATA §1](DATA.md)): only the setup is written yet.

*Each test fails for its bug:* eleven breaks made in scratch copies, each caught. One, a dose shown where numbers are off, was missed at first, so the gallery now tests it.

*Not done here:* a plan to choose, one-tap recording and weekly-steps entry (S.2); reminders (phase 2).

*For the owner:*

- **The Hindi and Kannada lines** went through the blind review later the same day (the entry above); the native readers' round is still to do. The Kannada reader is also asked about the typeface.
- **From your sister:** the three points "To confirm, from package S.1" in [RESEARCH §4](RESEARCH.md).
- **On phones, once deployed:** set one up for the study on Android and on an iPhone, the date field above all, which each phone draws its own way.

**Next (then):** 1.4b-1, the figure's data and the simple drawing.

**Package 1.7 Install and hosting is done (22 Dec 2026),** on `working` (this entry's commit). Nothing has been deployed.

*Proof:* `npm run check` passes on Node 26.12.1 and npm 12.2.1: 365 tests (363 and the 2 timed ones): 364 pass, 1 budget to-do (1.5). The shell and Today are 30 KB compressed of 150.

*The promises:*

- **Installs:** Chromium finds no fault in the manifest or its icons and calls the app installable. **Not tried on a real phone:** that needs the first deployment.
- **Opens offline:** after one visit, every screen opens with the network off, even one never opened before; so does a first run left unfinished, and a browser that needs the Temporal fallback. Offline, Today is on screen in about 0.1 s of the 1 s budget, in Chromium with the CPU slowed four times (`tests/browser/offline-start.test.ts`). Today is still a frame, so 1.6 measures it again.
- **New versions** (`tests/browser/offline.test.ts`, with a real second version): one waits and says so in one line; Update waits for a write under way, then reloads with it saved; putting it off, closing and reopening, and a second tab on the old version all work; a deployment whose files do not match is never installed.
- **Staging output checked** (`tests/stage.test.ts`): exactly the built files, the headers match the page, and nothing in the repository deploys. Every browser journey now runs behind the hosting's own headers.

*Each test fails for its bug* (nine breaks made in scratch copies, watched fail): the old version's files dropped, no hash check, no wait for writes, taking over unasked, screens kept late, the boot script's hash missing, the page not telling the worker what it fetched, `settled` answering at once, the bar's colour not set. The first of these was at first missed, since the browser's own cache hid it; the test now clears that cache.

*Known limit:* a font weight never on screen while online is not there offline (an English user's first look at हिंदी in settings, say); the phone's own font stands in.

*For the owner:*

- **The Firebase project (H):** it existed under the id `swasthos` when this was written; since the rename it is `sucharyam` (above). The first deployment is the owner's, by hand.
- **To deploy:** `npm run stage`, `npm run launch` to look, then the Firebase command it prints ([BUILD §2](BUILD.md)).
- **On a phone, once live:** install it from the browser's menu (on an iPhone, Safari's Share, Add to Home Screen), open it, switch to flight mode, open it again.
- **The icon,** and three new Hindi lines: नया वर्ज़न तैयार है। / अपडेट करें / अपडेट हो रहा है…, with the install description in `hi.ts`.
**The plan for the owner's sister's study, and the order of work (16 Dec 2026), documents only,** on `working` (this entry's commit). Decided by the owner, and for her study by the owner's sister, in a session attached to the claude.ai project "SHRISTI" (project Srishti is that claude.ai project, not a repository). Each decision is in DECISIONS (16 Dec):

- **Her study:** the app delivers the exercises patients do before a knee replacement (prehabilitation, the same for every patient): demonstrations, adherence at home or supervised, optional logs (weekly steps first), an export file, on patients' own phones, in English, Hindi and Kannada. Graded motor imagery is given by her offline, not in the app; allocation and outcome measures stay outside it for now. Her ethics committee is to see the app in about mid-March 2027. The requirements are in [RESEARCH.md](RESEARCH.md); the packages are S.1 to S.3 (§2).
- **Patients and the owner's mother share one design:** a plan written for someone else, in the Simple presentation, built once in S.1 and S.2; phase 2 then adds the mother's food, plans, reminders and digits.
- **Two ways to show a body,** chosen in settings: a simple SVG drawing and the 3D anatomy figure, from one set of exercise data (reversing 13 Dec's 3D-only figure). The study's demonstrations use the simple drawing, so 1.4b splits and **the order is 1.7, S.1, 1.4b-1 (the figure's data and the simple drawing), S.2, S.3, 1.4b-2 (the 3D anatomy figure)**, then 1.5, 1.6, 1.8 and phases 2 to 5.
- **The figure is above all for the owner's training** (muscles worked by tier and intensity, a whole-body week); OpenSim stays; OpenCap was added and dropped the same day; motion comes from key poses and open libraries ([PLAN §10](PLAN.md)).
- **One exercise library, many collections** (gym, physio, yoga, in any combination), each exercise with its ranges, source, check, variants and versions; plans written for someone else stay on checked versions. In their own presentation people choose freely from the whole library; patients and the owner's mother see only what was prescribed ([PLAN §10](PLAN.md), "One library").
- **Every measurement has one shape** ([DATA §1](DATA.md)); **Care** (phase 5) feels like a separate app for clinicians and holds the workspace features ([PLAN §10](PLAN.md), "Care").
- **The repository is private;** the personal-use data pack may live here, never bundled ([NUTRITION §2](NUTRITION.md)). **Native apps (Tauri)** only if the web falls short; **the sensing device** is on hold ([PLAN §14](PLAN.md)).
- *Withdrawn the same day, and kept out of the documents except as notes:* an app-delivered GMI and sham, a "Care research core" (C.1 to C.4), and OpenCap.

*For packages 1.4b-1 and 1.4b-2, from project Srishti:* the knee comes first. The knee's structures (quadriceps with vastus medialis, hamstrings, patellar and quadriceps tendons, the patella, the menisci, the cruciate and collateral ligaments) and the female Q-angle deserve the most care, and the figure must suit the study's prehabilitation exercises, which S.2 animates. Neither changes their scope.

*Document review* (same day): every document was checked against the others and the day's decisions, brought into line, and the day's log consolidated so each document states the final position once. The staging and release files left to 1.7 were written in TypeScript there.

*Checks:* documents only; `npm run check` passes (see the commit).

**Package 1.4 Design kit is done (13 Dec 2026),** on `working` (this entry's commit).

*Proof:* `npm run check` passes on Node 26.12.1 and npm 12.2.1 in about 30 seconds:

| Gate | Result |
|---|---|
| typecheck | 168 TypeScript files admitted (147 new, 21 in `legacy/`); the five projects type-check |
| lint | 147 files, type-aware, no findings |
| test | 335 tests: 333 pass, and 2 budgets are to-do with the package that measures them (1.5, 1.7). The timed test runs alone, after the rest |
| build | boot script 2,710 bytes (limit 3,000); the stylesheet 17,514 bytes; the entry 59,106; the four font files 151,260 bytes in all |
| budgets | the shell and Today 27,602 bytes compressed of 150,000 (fonts outside it: each loads only when its script is on screen); the slowest kind of tap 57–66 ms of 100 across runs here; one person's heavy year unchanged |
| legacy:verify | the gym tracker's own checks, unchanged |

*The promises:*

- **The gallery shows every component in both themes and at the Simple scale** (`tests/browser/gallery.test.ts`, 17 tests in Chromium): every section, chart and component, without an error, in light and dark, English and Hindi, at the base size and Simple's, at 390 px; and at 820 and 1440 px. Each control works by keyboard (the stepper steps, the switch flips, a chip toggles, arrows move a choice, a sheet opens with its heading focused and Escape returns focus), Tab reaches every control in order with a visible ring in both themes, and motion stops under reduced motion.
- **Contrast checks pass:** every pair of colours that meet on screen is listed with the contrast it needs and measured in both themes (`tokens.test.ts`); in the page, the audit measures all text, HTML and chart labels, against what is really behind it, with translucent layers and opacity laid over one another.
- **The audit runs over the app too** (`screens.test.ts`): first run, and every screen each preset reaches, light and dark, at the preset's size: names, 44 px targets (and buttons as tall as the text size makes them), text contrast, no sideways scrolling. It found three faults, now fixed: text fields 42 px tall, the Hindi Back button 42 px wide, and fields that would not shrink inside a grid.
- **The charts are honest** (`charts/geometry.test.ts`): a missing day breaks a line and leaves a bar's slot empty, never a zero; bars start from zero; a ring past its target is full and says so; a nutrient band places a value below the average need, up to the RDA, in range, or over the upper limit, and has no "over" where there is no limit; heatmap levels run 0 to 4, nothing at 0; weight is drawn on a fitted scale with its marks.
- **One source for the look:** the stylesheet's tokens are generated from `tokens.ts` at build time; the build test finds them, and every vendored font, in the build, and holds the gallery out of the app.

*Each test fails for its bug* (each break made, watched fail, restored): muted text too faint (light, in the unit test; dark, in the page); the dark accent unreadable; a missing value drawn as zero; a band's boundary off by one; a ring never "over"; the stepper's buttons without names; no focus ring; chips 32 px tall; motion not stilled; fields back to 42 px; the Back button narrow again; the gallery imported by the app. One break could not fail in Chromium: removing the sheet's own return of focus, since Chromium's dialog returns focus itself; it is kept for browsers that do not.

*Screens:* the gallery in every look, and the app's 13 screens and states at 390, 820 and 1440 px in light and dark (78 screenshots), on the kit. No console errors, no sideways scrolling.

*Built:*
- `ui/kit/tokens.ts`: colour roles for light and dark (each with what it is for), type, spacing, radii, touch sizes, motion, the pairs that must contrast, and the generated stylesheet;
- `ui/kit/fonts/`: Inter and Noto Sans Devanagari, regular and semibold, pinned in `contracts/dependency-inventory.ts` (`VENDORED_FILES`) with their licence;
- `ui/kit/components.css`, `controls.ts`, `surfaces.ts`, `icons.ts`: buttons, choices, stepper, switch, chips, fields, cards, lists, lines, badges, the sheet, and seven new icons;
- `ui/kit/charts/`: the geometry (pure) and the SVG charts: line, bar, sparkline, ring, band, heatmap, week strip;
- `ui/kit/gallery.ts`, `source/gallery.ts`, `tools/build-gallery.ts`, `npm run gallery`: the development-only gallery, with the proposed muscle colours;
- `tests/browser/audit.ts`, `audit-run.ts`: the accessibility audit; `tools/serve.ts`: the local server the journeys and the gallery share;
- the screens moved onto the kit; settings' text size is the kit's stepper.

*Left for later packages, or to note:*
- **The typeface is chosen:** Inter with Noto Sans Devanagari, which the owner's mother read most easily of the three in a blind test (owner, 13 Dec; PLAN §12).
- **The muscle colours are approved** (owner, 13 Dec; PLAN §12).
- **Chart labels inside an SVG scale with the chart's width, not the text size.** Simple shows no numbers today; if a Simple screen gets a chart, its labels move outside the SVG.
- **A first Hindi screen fetches 103 KB of Devanagari fonts once;** the service worker (1.7) keeps them offline after that.

**Next:** package 1.4b, the 3D figure (owner, 13 and 16 Dec; PLAN §10), best begun in a fresh session. First, it asks to allow BodyParts3D's download site (`dbarchive.biosciencedbc.jp`) and sets up Blender here. The owner mentioned project Srishti, where this was discussed before; no repository by that name is reachable here, so if it is shared under another name, 1.4b reads it first.

**Package 1.3 Shell and presentations is done (7 Dec 2026),** on `working` (this entry's commit).

*Proof:* `npm run check` passes on Node 26.12.1 and npm 12.2.1 in about 25 seconds:

| Gate | Result |
|---|---|
| typecheck | 153 TypeScript files admitted (132 new, 21 in `legacy/`); the five projects type-check |
| lint | 132 files, type-aware, no findings |
| test | 285 tests: 283 pass, and 2 budgets are to-do with the package that measures them (1.5, 1.7). The timed test runs alone, after the rest |
| build | boot script 2,710 bytes (limit 3,000); the entry 58,980 bytes; the screens in chunks of their own, fetched when first opened; the Temporal fallback 58,052 bytes |
| budgets | the shell and Today 24,440 bytes compressed of 150,000; **tap response measured for the first time**: the slowest kind of tap 55–73 ms of 100 across runs here, with the CPU slowed four times; one person's heavy year 3,852,511 bytes of 5,000,000 |
| legacy:verify | the gym tracker's own checks, unchanged |

*The promises, in Chromium* (`tests/browser/screens.test.ts`, 17 journeys over the app as it ships):

- **Each preset opens its own screens.** Gym: Today, Lifts, Body, More, and Today with the workout, the muscle map and the week plan. Everything: Today, Food, Training, Body, More, and Today with the slots, the workout and nutrients. Simple: no tab bar, her day in Hindi with every line within the four-word limit, and the For family door to settings and back. Each tab opens its screen, marks itself, and gives its heading focus; an address the presentation does not reach goes to Today, replaced; back and forward move between screens.
- **First run works by touch and by keyboard.** By touch: हिंदी, then Simple, gives her Today, with the profile, its settings (Hindi, Simple, 1.375, the device's theme and time zone) and the mirror saved. By keyboard: Tab and Enter choose English, then Space chooses Gym, and focus follows each step. Nothing is stored until a presentation is chosen, and Back returns to the languages.
- **Settings** show a change at once, save it, and the mirror follows; Undo puts it back. Light or dark, the text size (stopping at its bounds) and arrow keys through a choice work. Moving to Simple gives its screens and size, and one Undo puts both back.
- **Start-up says what it found:** a browser lacking IndexedDB, `Intl.Segmenter` or Web Crypto's `randomUUID` is named and nothing is opened; with Temporal missing and its fallback unreachable, Temporal is named; data the browser removed is said plainly, and Start again leads to the first run; with several people and none chosen, it asks who is using it (by name); a newer version's data says so, and its settings cannot be changed.
- The 1.2 journeys still pass on the new shell; they now share the served site and page helpers (`tests/browser/site.ts`, `pages.ts`).

*Each test fails for its bug* (each break made, watched fail, restored): an unreached address kept; Gym without More; the tab not marked on a move; focus not moved to the new screen; first run's heading not focused; the capability check ignored; a presentation chosen without its size; a Simple section showing a full word; a failed fallback fetch not caught; no For family door; Today ignoring its sections' needs; settings not read back after a write; the undo line never offered; a read-only person's settings left enabled; the choice of person not saved; text-size steps off the grid; and the instant preview removed (caught by the settings journey and by the tap budget, 101.5 ms). Two of 1.2's breaks were redone against the new root: the page keeping the mirror's look, and a first run keeping the mirror's profile; both fail.

*Screens:* first run (both steps), each preset's Today, Lifts and More, settings in English and in Hindi at Simple's size, the undo line, and the unsupported and cleared screens, at 390, 820 and 1440 px in light and dark (78 screenshots). No console errors, no sideways scrolling. The look is the interim one in `base.css` (calm colours with AA contrast, 44 px targets, a visible focus ring) until the design kit (1.4).

*Built:*
- `domain/presentation.ts`: places, Today's sections, number and Cheer levels, and the `Presentation` shape;
- `ui/presentations/`: the Gym, Everything and Simple presets, as data;
- `ui/places/`: the screens and Today's sections, each registered once with its words and the data it needs; Today, More and Settings work, and Food, Training and Body say what they will hold;
- `ui/kit/routes.ts`, `ui/shell.ts`: addresses per screen, the tab bar, notices, the undo line and the For family door;
- `ui/first-run.ts`, `ui/start-screens.ts`: first run, choosing a person, and plain lines for what start-up found;
- `app/commands.ts`: moving to another presentation with its text size, in one write;
- `contracts/browser-features.ts` and the start-up capability check;
- about seventy new words in English and Hindi;
- the budget harness's `in-browser` measurements, with `tests/browser/taps.test.ts`.

*Left for later packages, or to note:*
- **The Hindi words** of first run, settings and the start-up lines were reviewed blind on 13 Dec (DECISIONS).
- **Tap response is close to its budget on a busy machine:** 55–73 ms here; 101.5 ms when it ran beside the other browser tests, which is why it now runs alone. If GitHub's runners measure it over 100 ms, the measurement needs a look before anything is changed.
- **Settings:** one more screen, Cheer and how many numbers appear come with the screens and features they change. The For family door is a quiet link; whether it hides behind a long press is for phase 2, with the owner's mother.
- **The profile is named "Me" (मैं):** a name field comes with More in the Gym presentation (1.6), as today's app has one.
- **Notices** (data a newer version saved, a device behind its last save, refused persistent storage) show at the top until closed, each start; "told once" across starts would need the device-only store, which no package has needed yet.
- **Choosing a person** appears only when several people are on a device with none chosen, which the app itself does not do yet (the person switcher is later, PLAN §14).

**Next:** package 1.4, then 1.4b, the 3D figure (owner, 13 Dec; PLAN §10).

**The `legacy` branch (7 Dec 2026):** on the owner's word, branch `legacy` on GitHub points at `87bebe3`, the gym tracker as it was before package 1.1 moved it into `legacy/`. Nothing is developed there.

**Package 1.2 Data is done (7 Dec 2026),** on `working` in commit `e89aee1`.

*Proof:* `npm run check` passes on Node 26.12.1 and npm 12.2.1 in about 13 seconds, here and on GitHub:

| Gate | Result |
|---|---|
| toolchain | every tool at its pinned version, now with `fake-indexeddb` 6.2.9 and `playwright` 1.63.0 |
| typecheck | 120 TypeScript files admitted (99 new, 21 in `legacy/`); the five projects type-check |
| lint | 99 files, type-aware, no findings |
| test | 240 tests: 237 pass, and 3 budgets are to-do with the package that measures them (1.3, 1.5, 1.7) |
| build | `dist/`: boot script 2,673 bytes inline (limit 3,000); the app 36,385 bytes; the Temporal fallback 58,052 bytes, in its own chunk |
| budgets | the shell, now with the whole app in it, 13,754 bytes compressed of 150,000; one person's heavy year 3,852,511 bytes of 5,000,000 (77%) |
| legacy:verify | the gym tracker's own checks, unchanged |

*The promises, in Chromium* (`tests/browser/journeys.test.ts`, 15 journeys over the app as it ships and the real data layer, each in empty storage, failing on any page error):

- **A write is whole or not at all:** a command's changes commit together and count once. A command that throws part-way, writes an invalid value, or waits on something outside its transaction leaves the database and the health marker exactly as they were (the last fails with the browser's `InvalidStateError`, and nothing is written). A stale copy from another tab is refused and changes nothing.
- **Newer-format data is left untouched:** a newer note is held (not listed, refused when read) and kept byte for byte beside new writes. A database a newer version laid out opens read-only, and nothing is written to it. Settings in a newer format: the app starts without guessing and writes no mirror. A newer version's mirror is left as it is.
- **The mirror is never read as the truth:** a mirror lying about the look and the person is overruled (the page shows Maa's dark, Hindi, larger page, names her, and the mirror is rewritten); an unreadable mirror is not a first run; a mirror alone names nobody.
- **Undo restores** notes and a setting, and the mirror follows.
- **Two tabs:** 24 saves raced from two tabs all land, each with a counter of its own, and the health marker ends on the last. A theme set in one tab shows in the app open in the other.
- **Temporal:** native in Chromium, and the fallback is never fetched; with Temporal taken away, the fallback is fetched first and the app runs on it.

*Each test fails for its bug* (checked by breaking the code, then restoring it): writes made as they come rather than gathered; the stale check removed; held data read as absent; the page left on the mirror's look; the mirror's profile kept on a first run; the fallback always or never loaded; Temporal used while the modules load (it fails at once, naming the error). Removing the Web Lock passed the journeys, because IndexedDB also serializes the writes, so a unit test now holds another tab's lock and shows a write waits behind it, writing nothing; without the lock it fails.

*Screens:* the shell at 390, 820 and 1440 px, light and dark, on a first run; and after start-up for a person made through the real data layer (Maa: Hindi, dark, 1.375, on light and dark systems; Papa: English, light, on a dark system; Maa again under a lying light/English mirror). The page always followed the person's database. No console errors.

*Built:*
- `source/domain/`: the envelope with `rev`, the codecs, Temporal dates as text, the table of kinds (empty, with held entries), profiles, settings, device ids, markers, the change notice, and the ports between `app/` and `data/`;
- `source/data/`: the device and person databases, the one write path (Web Lock, strict durability, gathered writes, base checks, observers, the change counter), notices between tabs, the startup mirror's repair, storage health, persistent storage;
- `source/app/`: start-up (fail-closed), making a profile, the session with undo, the setting commands, diagnostics without content;
- `source/root.ts`: the composition root, started by `main.ts` once Temporal is there;
- the registry test of every storage name in use; the browser-test project; the fake browser for unit tests; the journeys; the CI step that installs Chromium.

*Left for later packages, or to note:*
- **Screens (1.3 on):** start-up says what it found (`data-start`), but the words for it come with the screens: first run and choosing a person (1.3); the plain lines for data the browser cleared, a database behind this device, held data ("update the app") and refused persistent storage; the Copy diagnostics button in More (1.6; `diagnosticsText` is ready, and takes the release string that 1.7's release identity supplies).
- **Kinds:** none are real yet; the write path is proven on test kinds, and the person-year budget is measured with stand-ins. Each package's kinds re-measure it.
- **Instants are stored as text** (`2026-12-07T05:30:00.000Z`), Temporal's own form, rather than PLAN §9's milliseconds; PLAN and DATA now say so. No real data exists yet, so this is free to change until someone starts using the app.
- **For phase 2, a question for the owner:** DATA §1 writes quantities as `{ g: 300, as: { measure, count } }`, but its `Quantity` type is `{ base, unit, as? }`. One of them must change before the first quantity is stored. *(Settled by the owner the same day: `{ base, unit, as? }` is the one shape, and DATA §1's example now matches it.)*
- **Corrected:** `fake-indexeddb` is Apache-2.0, not MIT as decision F first said; the inventory has it right.
- **Real older Safari** (without Temporal) is for the owner's short list at the phase's end; Chromium with Temporal removed stands in for it here.

**GitHub Actions (7 Dec 2026):** on the owner's word, `.github/workflows/check.yml` runs `npm run check` on every push to `working`, after `npm ci` on Node from `.node-version`, and `npm audit` beside it. Its first run is the proof; see the Actions tab for this commit.

**Package 1.1, follow-up (7 Dec 2026),** on `working` in commit `4540891`. On the owner's word, after reading Study Director's `ts-exp` code and Practice Desk's architecture test ([REFERENCES.md](REFERENCES.md)):

- **Storage names** are `swasthos`, `swasthos~<profile id>` and `swasthos.*` (owner).
- **Numbers** live where their readers can reach them: what the app does in `core/rules.ts`, engineering limits and budgets in `contracts/` (owner; [DECISIONS](DECISIONS.md)).
- **The Hindi line** of the shell is approved (owner).
- **Profile ids** have one exact form (`prof_<name>_<time>_<random>`, Study Director's pattern). They carry a type that only the check produces, and the app checks them again when it reads them back from the page.
- **New checks:**
  - the shipped boot script, run in a sandbox (`tests/boot.test.ts`);
  - the whole lockfile accounted for, 77 packages with versions and licences;
  - only this repository's source reaching the page, by the bundler's own record;
  - `devEngines`, which npm enforces (tried with a wrong Node: install and run both refused);
  - storage only through `data/`, as a lint rule;
  - mutation probes proving the type guarantees on the real files: a Hindi word missing or extra, a note missing, a budget missing;
  - lint probes for misused promises, unsafe calls and non-exhaustive switches.
- **`npm audit`**: no findings (run by hand; it needs the network, so it is not in `npm run check`).

*Proof:* `npm run check` passes in about 8 seconds. Typecheck admits 67 files (46 new, 21 legacy); lint covers 46 files; 112 tests, of which 108 pass and 4 budgets are to-do; the boot script is 2,378 bytes (limit 3,000); `legacy:verify` passes.

*For package 1.2* (Study Director's fail-closed rule): a mirror that is present but unreadable, newer or blocked is not a first run. The active profile comes from the device's database, and nothing is guessed from a damaged mirror.

**Package 1.1 Ground is done (7 Dec 2026),** on `working` in commit `a1954df`.

*Proof:* `npm run check` passes on Node 26.12.1 and npm 12.2.1, in about 5 seconds:

| Gate | Result |
|---|---|
| toolchain | Node, npm and every installed tool at its pinned version |
| typecheck | 64 TypeScript files admitted (43 new, 21 in `legacy/`); the four projects type-check |
| lint | 43 files, type-aware, no findings |
| test | 89 tests: 85 pass, and 4 budgets reported as to-do with the package that measures them |
| build | `dist/`: boot script 2,336 bytes inline (limit 3,000); app 1,470 bytes; stylesheet 468 bytes |
| legacy:verify | the gym tracker's types, typed lint, byte check, smoke checks and 26 unit tests |

*A wrong import arrow fails the test.* Adding `import type { RuleId } from '../core/rules.ts'` to `source/domain/startup-mirror.ts` passed types and lint, then failed the dependency-direction test ("domain may not import core") and stopped `npm run check` at `test`. The file was restored. The negative probes keep four wrong arrows failing for good (type-only, dynamic, re-export, a package), beside faults for each compiler project and the linter.

*Screens:* the empty shell (its name and one line, in the system's colours until the design kit) at 390, 820 and 1440 px, light and dark. Also from the startup mirror: Hindi, dark and text at 1.375 on a light system; light and text at 2 on a dark system; a newer version's mirror (held: first-run defaults); a corrupt mirror (first-run defaults). No console errors, nothing loaded from elsewhere, no sideways scrolling.

*Built:*
- today's app in `legacy/` (`npm run legacy:verify`);
- the layout of [BUILD §1](BUILD.md);
- the pinned toolchain, with a `pure` project beside browser, service-worker and node;
- `contracts/`;
- `core/rules.ts`;
- the word list with the Simple check;
- the startup-mirror codec and reader;
- the early boot script;
- the empty shell, with the build into `dist/`;
- the dependency-direction test;
- the budget harness: the shell measures 2,370 bytes compressed of 150 KB;
- negative probes for each gate.

*Left for later packages, or to note:*
- **1.2:** the mirror's writer and repair, storage health, the databases' layout versions and the kinds' format numbers (the ledger's `layouts` and `kinds` are empty), and the test that every store and key in use is listed. Tests of `data/` over `fake-indexeddb` will need IndexedDB's types, which the node project (Node's libraries, no DOM) lacks: either a test project with the DOM, or the DOM's types in the node project. `fake-indexeddb` and `playwright` (decision F) are not installed yet; they arrive with the code that uses them. *(Built in package 1.2, with a fifth project, `browser-test`, for those tests.)*
- **Budgets still to measure:** one person's year of data (1.2; *measured then*), tap response (1.3), a year of facts (1.5), offline start (1.7).
- **Hindi:** the shell's one line, "नया ऐप बन रहा है।", awaits the owner's eye; package 1.3 replaces it. *(Approved by the owner later the same day.)*
- **The layers:** `ui` reaches the library through `app`, not directly. If the art of 1.4–1.5 needs `ui/art` to read `content/`, that arrow is added in `tools/layers.ts` with its reason.
- **Study Director's code** was not opened this session (adding the repository was refused), so the contracts and the boot script follow [REFERENCES.md](REFERENCES.md) and this folder's descriptions of it. *(Read later the same day, with the owner's permission; see the follow-up above.)*
- **The gym tracker's page** is now `legacy/index.html` on `working`; `main` is unchanged.

**Next:** package 1.2.

**Phase 0 is done (7 Dec 2026):**

- the master plan is split into this folder's documents;
- `AGENTS.md` is rewritten;
- the licences are checked ([NUTRITION.md §2](NUTRITION.md));
- the nutrient registry is specified ([NUTRITION.md §3](NUTRITION.md)).

Next was phase 1, starting with package 1.1.

## Waiting on the owner

| | What | Owner's answer (7 Dec) |
|---|---|---|
| A | NIN permission for IFCT 2017 and ICMR-NIN 2020 | **Deferred** (7 Dec); **being asked** (16 Dec): the owner sends the letter in [NUTRITION.md §6](NUTRITION.md). The personal-use data pack (§2) is the route meanwhile. |
| B | Interim targets | **EFSA**, plus values the owner supplies as the doctor |
| C | Move today's app into `legacy/` in package 1.1 | **Yes** |
| D | Mother's and sister's content | Given when needed (phase 2) |

| E | **Sync readiness** ([DATA §2](DATA.md), "Ready for the sync engine"): per-kind sync declarations, a per-device change counter, a version vector on every record from format 1, write-path observers, the recovery marker | **Yes: ready from day one** (built in package 1.2) |

| F | **Development-only test tools** (needed by package 1.2): `fake-indexeddb` (Apache-2.0; first written here as MIT), so storage is tested in Node against an in-memory IndexedDB that follows the browser's rules; `playwright` for browser journeys. Neither ships to the browser. | **Yes** (owner, 7 Dec) |
| G | **The name under the home-screen icon** (needed by package 1.7): one name per web address, the same for everyone | **Sucharyam** (owner, 22 Dec): both the full name and the name under the icon. It replaces SwasthOS (7 Dec). |
| H | **The Firebase project** (needed by package 1.7): the owner creates it and shares its project id; credentials never enter the repo | **Project id `sucharyam`** (owner, 22 Dec), so the address is `sucharyam.web.app`. It replaces `swasthos` (7 Dec), where nothing was deployed. |

| I | **OpenCap's hosted terms** (16 Dec) | **Not needed:** OpenCap was dropped the same day (owner) |

| J | **The order of work for the study** (16 Dec) | **Settled** (owner): 1.7, S.1, 1.4b-1, S.2, S.3, 1.4b-2, then 1.5, 1.6, 1.8 and phases 2 to 5 (DECISIONS, 16 Dec) |

The muscle colours and the typeface are settled (13 Dec). Now, when convenient: one question on the **Hindi words**, after their blind reviews (13 and 22 Dec; DECISIONS): does your mother say सेव for saving on her phone? If she says something else, that one word changes in twelve lines. Later, at their own phases: your mother's digits and content, and your sister's exercises (phase 2); your own slots, foods and targets, and the deeper nutrient discussion (phase 3).

Package 1.4b-1 waits only for the owner's word on its look; S.2 needs the study's exercise list ([RESEARCH §4](RESEARCH.md)). The first deployment is ready for the owner to make. Package 1.4b-2 begins by asking to allow BodyParts3D's download site. Sessions need Node 26.12.1 and npm 12.2.1 (`.node-version`); where Node 22 is the default, `nvm install 26.12.1`; if `npm -v` is not 12.2.1 (GitHub's build of Node 26.12.1 brings npm 11.20.0), `npm install --global npm@12.2.1` from outside the project; then `npm ci`, and `npx playwright install --only-shell chromium` for the browser journeys.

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
| **1.4b-1 The figure's data and the simple drawing** (owner, 16 Dec) | The skeleton with its named joints, shared by the female and male bodies. Poses as data (joint angles, timings, camera, props, muscles worked and how hard). The exercise entry's whole shape declared in `domain/` with its content tests (PLAN §10, "One library": collections, how it is done with its ranges, source and check, variant of, version). The motion code in `core/` (blending poses, planted feet, joint ranges, the camera's path), tested in Node. The simple drawing: an SVG figurine, clean and clothed, female and male, with the muscles at work as softly tinted regions; its muscle map, front and back; stills for thumbnails and reduced motion. The view interface both renderers share, and the "body pictures" setting. One exercise as proof. No new dependency. | PLAN §10, §12 | The owner approves the simple drawing's look after rounds of screenshots; the exercise plays smoothly on the owner's mother's phone |
| **1.4b-2 The 3D anatomy figure** (owner, 13 and 16 Dec) | The 3D renderer behind the same interface as the simple drawing, on 1.4b-1's skeleton and poses ([PLAN §10](PLAN.md)): female and male bodies from MakeHuman (CC0) on one skeleton, the female figure's anatomy adapted and checked by the owner's sister; muscles and the physiotherapy structures (tendons, ligaments and others) from the BodyParts3D atlas (CC BY 4.0, credited in the app), fitted onto both as named areas; the illustrated style, the muscle map, the Bulgarian split squat, and the continuous shot if it comes easily. three.js as the second runtime dependency, loaded only when someone has chosen 3D. Blender (and later OpenSim) run here, as tools; BodyParts3D's download site needs allowing in this environment. | PLAN §10, §12 | The owner approves the look, after rounds of screenshots; size and smoothness checked on the owner's mother's phone |
| **1.5 Training core** | Today's training logic moved into `core/training` with its tests (agg, target, sug, streak, e1, standards, DOTS, plates, quick log). The roughly 90-exercise library as content, in the shape 1.4b-1 declared (gym, and physio or yoga where they overlap), its muscles a detailed list, each in a group, beside the tendons, ligaments and other structures a physiotherapist needs (PLAN §10). | BUILD §4 | The existing behaviour tests pass against the new modules |
| **1.6 Gym presentation** | Today's workout cockpit, weekly plan by muscle, Lifts, Body, More (with Copy backup / Restore), rest timer, plate calculator, welcome splash, and Cheer at Lively. All in the new look, with the same layout; the muscle map is the figure from 1.4b-1 and 1.4b-2, drawn the way the person has chosen. | PLAN §7 | Browser journeys pass (log a set three ways, build a day, read a lift card, save a body entry); screenshots looked at by the owner |
| **1.7 Install and hosting** (done, 22 Dec) | The manifest and icons. The service worker. The "new version ready" line. `build/stage-firebase.mts`, `release.config.ts` and the local launcher. The owner deploys by hand. | BUILD §2 | Installs and opens offline; staging output checked; nothing deploys by itself |
| **1.8 Close** | Owner review of real screens. `legacy/` removed (with the owner's yes). `ARCHITECTURE.md` and `DATA_AND_STORAGE.md` retired. STATUS updated. | — | The owner's friend uses it |

### The owner's sister's study (owner, 16 Dec 2026)

Built in the order 1.7, S.1, 1.4b-1 (the figure's data and the simple drawing, which S.2 animates), S.2, S.3, then 1.4b-2, and before 1.5, 1.6 and 1.8, so the study's ethics committee can see the app in about mid-March 2027. To start one, write: "Build package S.N of docs/STATUS.md." Each reads [RESEARCH.md](RESEARCH.md) first. Phones only (Android and iPhone), in English, Hindi and Kannada. The study uses the simple drawing for its demonstrations (the 3D figure stays optional); it needs neither OpenSim nor the Care workspace. **Kannada review:** each package's new Kannada lines are listed in its STATUS entry when it is done, for the owner's reviewer.

| Package | Builds | Read first | Done when |
|---|---|---|---|
| **S.1 Study setup and Kannada** (built, 22 Dec; to be tried by your sister) | Kannada beside English and Hindi: `kn.ts` and its typeface. The Simple presentation (PLAN §6), shared by patients and the owner's mother, in any of the three languages: one day of big cards, one thing per screen, its numbers on where a programme needs doses. "Set up for someone else", behind the For family door (how it is guarded, decided here), with the study's own fields: the study code, the operation date if the programme is timed to it, and which optional logs are on. The kinds, written into DATA: the setup, a session (done, partly, not today; supervised or not) and a measurement in one shape (weekly steps first). | RESEARCH, PLAN §5, §6, DATA | The owner's sister sets up a test patient's phone in each language; journeys pass in Chromium; the screens are looked at on an Android phone and an iPhone; the first Kannada lines are ready for review |
| **S.2 The programme** | Also the "body pictures" setting (the woman or the man; owner's word on the look first), and sit to stand in Hindi and Kannada (both from 1.4b-1). Exercise plans written for someone else, generic for patients and the owner's mother (PLAN §9, §10): plan items with dose, schedule or quota, slot, dates and author; occurrences by item and day; one-tap done, partly or not today, the pain faces, at home or supervised, with calm Cheer. The study's prehab exercises as its first plan, each a checked physio exercise and the plan pinned to its versions: each with its animated demonstration as the simple drawing (the first exercises animated after 1.4b-1's own), any education, weekly steps when on. Needs the exercise list and education content (RESEARCH §4). | RESEARCH §2, PLAN §6, §9, §10, DATA | The programme runs offline on an Android phone and an iPhone, every animation plays smoothly on a modest phone, and its records are whole; the same plan works in the mother's Simple setup in Hindi; its Kannada lines are ready for review |
| **S.3 Export and pilot** | The export file per patient (study code and each session's adherence), shared by the phone's share sheet. A pilot with the owner's sister and fixes from it. The app ready to show the ethics committee. | RESEARCH §2, §3 | The pilot is done and its fixes are in; the owner's sister has what she needs for the committee |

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

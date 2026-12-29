# Where the building stands

What is true now and what comes next. **This page alone holds the order of work;** other documents link here. Kept by each session at its end; how each package went is in [HISTORY.md](HISTORY.md).

## Now

- **The study's app comes first** (owner, 23 Dec 2026): Sucharyam's part for the study, which patients will know as **SwasthOS** ([RESEARCH §2](RESEARCH.md)). Food and the rest come after it. **It is to be ready now, as a whole,** for the owner's sister to use, judge and correct, the exercises drawn so far serving as a demonstration (owner, 26 Dec 2026). The gym and food can wait. The owner refines the exercises in a separate conversation, which writes them into [EXERCISES](EXERCISES.md) and [PREHAB_DRAFT](PREHAB_DRAFT.md).
- **Built:** everything marked ✓ below. In short: the app installs and works offline, keeps every record encrypted on the phone, sets up a patient's phone in three languages, and gives the day's exercises, with a figure that shows **thirty-eight movements: all 26 exercises of set A,** some under each of the study's five components, and the nine of set C for the knee and after a knee replacement, in English. A patient's records leave the phone as a file only the researcher can open, the family's as a saved copy that can be brought back, and the phone's calendar rings.
- **Her first list has come** (29 Dec 2026), tentative, and is only noted: [what it says, how it fits, what to ask her](exercise-research/from-her-2026-12-29.md). Nothing is built from it before she settles it; it may put the balance steps and the inner thigh stretch ahead of the hip.
- **Next, S.2c:** her corrections, and more exercises in batches: set C's hip, then balance and walking ([EXERCISES](EXERCISES.md)). The library for her to go through, the player that reads the steps aloud, and the empty pages about the operation are built; the voices are bought once the exercises and their words are settled ([PLAN §10](PLAN.md)).
- **Known faults,** each being mended, waiting or accepted, with the reason: [FAULTS](FAULTS.md). Two must be gone before anyone is given the app: arms and hands past what real joints do, and dangers that the steps leave out.
- **Not yet:** the app is not deployed, and nobody uses it. The study's file cannot be made until the owner's sister has made her keys (`npm run reader`; [LEDGER](LEDGER.md), item 11). Gym and Everything still only say what is to come.
- **One app, no copy for trying out** (owner, 26 Dec 2026). Every exercise can be used, and says above its name that no physiotherapist has checked it, until the owner's sister has; so far that is all thirty-eight. **No patient, and not the owner's mother, is given the app before then:** nothing in it refuses any more, so the owner asks first, and `npm run stage` lists what is missing.
- **PAUSED by the owner on 27 Dec 2026, for a few days, to save usage: the two lines below.** Everything made so far is in `docs/figure-trial/`. **To go on,** read `arms/RESUME.md` in [`arms.tar.gz`](figure-trial/README.md): it says where each part stopped and what comes next. No agent is running, and those that were can't be woken in another session.
- **Under way beside it** (owner, 27 Dec 2026): **the whole anatomical man, then the woman, and the glow of every exercise in the true shapes of their muscles.** Every region of the man is made and examined, and the last corrections are being made; the woman is begun; the glow works in a trial. None of it is in the app before the owner has seen it. Where each stands, and the order: [ANATOMY §1, §7](ANATOMY.md).
- **Arms and hands, made anew first** (owner, 27 Dec 2026), shoulder to fingertips, since every exercise and the glow stand on them. In this order: how real arms and hands move and hold, with sources; one clothed arm, the older woman's, for the owner to see; the anatomical man's arm and hand examined and mended; then the other three people, a true joint for every finger in the app, grips that close until they touch, tests, and fresh examiners. The arms' and wrists' poses in the exercises now drawn are being brought within what real joints do at the same time.
- **Put off, to save usage: the figure's making, easier for a person** (owner, 27 Dec 2026). A person can already change the people and the man's parts in Blender ([blender/](figure-trial/blender/README.md)). Still to do, best once the man and the woman are finished: their finished Blender files in the repository; the scripts out of their archives, laid out to be read, each saying what it does, reads and writes (they are very dense now); and a trial by someone who has only the guide.

**To watch:**

- **The tap-speed test:** 62 to 80 of its 100 ms on GitHub. On a slow machine it can fail with nothing changed (71 to 129 ms, 22 Dec 2026). The limit is not loosened.
- **A weak phone and the moving figure:** the figure steps down by itself, to softer pictures and then still ones. Whether a real phone needs it is for the try on phones ([LEDGER](LEDGER.md), item 16).
- **A person's year is 4.76 of its 5 MB,** since encryption takes room. It is measured again when phase 2's foods are designed; if it goes over, the choices are smaller padding (which hides less) or a larger limit: the owner's to decide.

**What waits on people** is in the [LEDGER](LEDGER.md); building does not wait for it.

## 1. The road, in order

Each step leaves something usable or proved. Decided by the owner on 16, 22, 23 and 26 Dec 2026 ([DECISIONS](DECISIONS.md)).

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
| 5 | **The exercises** (S.2c) — *next, begun* | The study's exercises, drawn and spoken, in five components | The screens are ready for them by then | The sister's corrected list, her message for bad pain, then a voice in each language |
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
| **4 Exercise library and art** | The single library, exercise pages, and the figure's poses and animation for every exercise, with glowing muscles (the figure itself is built in 1.4b-1 and 1.4b-2). How hard each muscle works, from OpenSim, worked out when an exercise is prepared, and muscles that bulge by those numbers (PLAN §10); these wait until people use the app daily (owner, 22 Dec 2026) | Everyone |
| **5 Care** | The Care presentation, which feels like a separate app for clinicians: a plan builder, plans sent between phones as files and imported, seeing how a plan went. The clinical aids on the figure, once the app is in daily use (owner, 22 Dec 2026): a body chart, what lies under a spot, what loads it, measurements over time; the workspace (assessment sessions, measurements on the figure, participants and export, programmes sent as files); the app never names a diagnosis (PLAN §10, "Care") | Your sister, you |

Each phase is checked in screenshots at 390, 820 and 1440 px, in both themes and in every presentation it touches. The core logic has tests.

## 2. Work packages

Each package is one session's work. To start one, write: "Build package 1.N of docs/STATUS.md." (or S.N, 2.1). A session reads [AGENTS.md](../AGENTS.md), this file, and the documents its package names; every S package reads [RESEARCH.md](RESEARCH.md) first.

### To build, in order

| Package | Builds | Read first | Done when |
|---|---|---|---|
| **S.2c The exercises** (begun, 23 Dec 2026) | The study's prehab exercises as its first plan, **in the five components the owner's sister named** (range of motion, stretching, strengthening, balance, aerobic; [PREHAB_DRAFT](PREHAB_DRAFT.md)): first the ones no figure showed, two stretches, balance in three stages, walking, and the sitting knee bend (drawn and in the draft plan, 24 Dec 2026); each a checked physio exercise and the plan pinned to its versions, each with its animated demonstration. Any education. The message for when the pain is bad, in your sister's words (owner, 22 Dec 2026). **Steps that can be heard,** in each language (PLAN §10; the hosting's headers then allow the app's own sound files). Needs what RESEARCH §4 lists. | RESEARCH §2, §4, PLAN §10, LANGUAGE | Every level holds all five components, by a test; your sister has checked every exercise as drawn; every animation plays smoothly on a modest phone; the programme and its recordings work offline on an Android phone and an iPhone; its Hindi and Kannada lines are ready for review |
| **2.1 Your mother starts** (owner, 22 Dec 2026) | Her own plan, in Hindi: a few exercises your sister chooses, and a walk. Her reminders, her digits, and the For family door's final form (PLAN §5), settled on her own phone. A saved copy of her records before she relies on it. What she finds hard, put right. **Her Cheer:** a kind word, and confetti when her whole day is kept (owner, 26 Dec 2026; PLAN §6), its words by LANGUAGE.md; never in the study's app. How a helper reaches Copy diagnostics in Simple is settled here. | PLAN §5, §6, §11 | She has used it unaided for a week |
| **S.3 Pilot** | First, three to five people over 60, not her patients, try the Simple screens, and what they misread is put right (owner, 22 Dec 2026). The export's final form, settled with the owner's sister (the simple one is S.2b's), and the app live at the study's own address, as SwasthOS, from its own repository ([DECISIONS](DECISIONS.md), 24 Dec 2026). A pilot with the owner's sister and fixes from it. The app ready to show the ethics committee. | RESEARCH §2, §3 | The pilot is done and its fixes are in; the owner's sister has what she needs for the committee |
| **1.5 Training core** | Today's training logic moved into `core/training` with its tests (agg, target, sug, streak, e1, standards, DOTS, plates, quick log). The gym's 93 exercises ([EXERCISES](EXERCISES.md), B) as content, in the shape 1.4b-1 declared (gym, and physio or yoga where they overlap), its muscles a detailed list, each in a group, beside the tendons, ligaments and other structures a physiotherapist needs (PLAN §10). | BUILD §4 | The existing behaviour tests pass against the new modules |
| **1.6 Gym presentation** | Today's workout cockpit, weekly plan by muscle, Lifts, Body, More (with S.2b's save and restore), rest timer, plate calculator, welcome splash, Copy diagnostics' button, a field for the person's name, and Cheer at Lively. All in the new look, with the same layout; the muscle map is the figure's, from 1.4b-2. | PLAN §7 | Browser journeys pass (log a set three ways, build a day, read a lift card, save a body entry); screenshots looked at by the owner |
| **1.8 Close** | Owner review of real screens. `legacy/` removed (with the owner's yes). `ARCHITECTURE.md` and `DATA_AND_STORAGE.md` retired. STATUS updated. | — | The owner's friend uses it |
| **1.4b-2, the rest: the true muscles** (begun, 27 Dec 2026, beside S.2c) | The anatomical man and woman whole; their muscles, thinned and fitted to the four people, glow in the app; the simpler glow as a second choice; the stills drawn again; their record kept true. | PLAN §10, ANATOMY, FIGURE, PROVENANCE | You have seen the man, the woman and the glow; a fresh examiner finds nothing false; it stays smooth on a modest phone |
| **1.4b-2, the last: Detailed** (its place is the owner's to say; after the true muscles) | The anatomical man and woman standing still in the app, with an exercise's muscles lit; movement not before phase 4. | PLAN §10, ANATOMY, FIGURE | The owner's sister has checked what it names; you approve each step |

**For the study:** phones only (Android and iPhone), in English, Hindi and Kannada; the figure in Simple; neither OpenSim nor the Care workspace. Each package's new Hindi and Kannada lines are named in the [LEDGER](LEDGER.md), item 20, when it is done, for the native readers.

### Where several agents help most

By the rules in [BUILD §3](BUILD.md) (owner, 22 Dec 2026). What isn't named here is built by one agent, with a fresh reviewer at the end.

| Package | Several agents for |
|---|---|
| **1.4b-2, the rest** | Specialists for look, movement and anatomy; critics with an illustrator's and a physiotherapist's eye |
| **S.2c** | Exercises shared out by component, each checked against your sister's corrected list by another agent, and looked at by a critic with a physiotherapist's eye, the balance ones above all; words by LANGUAGE.md |
| **1.5, 1.6** | The exercise library in groups, cross-checked; separate designs of the workout screen |
| **Phase 3** | Food and nutrient tables read twice by separate agents and compared, value by value |
| **Phases 4, 5** | The rest of the art; anatomy and clinical measures checked at their sources |
| **The end of every phase** | The full QA |

### Built

How each went, what it proved and what it left open is in [HISTORY](HISTORY.md); what each does is in the documents. Those with an open end wait on people ([LEDGER](LEDGER.md)).

| Package | What it brought | Built |
|---|---|---|
| **1.1 Ground** | The gym tracker moved to `legacy/`; the layout, the toolchain, the contracts, the word list, the budget tests | 7 Dec |
| **1.2 Data** | The databases on the phone, the one write path, undo, what sync will need | 7 Dec |
| **1.3 Shell and presentations** | Navigation, the Gym, Everything and Simple presets, first run, settings | 7 Dec |
| **1.4 Design kit** | Colours, type, components, charts, the gallery | 13 Dec |
| **1.7 Install and hosting** | Installs, works offline, updates, staging. *Open: the owner's first deployment* | 22 Dec |
| **S.1 Study setup and Kannada** | Kannada; setting up a patient's phone behind the door. *Open: a try by the owner's sister* | 22 Dec |
| **1.4b-1 The figure's data** | Movements as data and the motion code; its flat drawing is gone | 22 Dec |
| **1.9 Encryption** | Every record encrypted on the phone. *Open: a try on a real iPhone* | 23 Dec |
| **S.2a The programme** | Plans written for someone else, the day in Simple, pain, levels, weekly steps. *Open: the owner's look* | 23 Dec |
| **1.4b-2 The one figure, in Simple** | Four people in 3D, the glow, turn and zoom, our own renderer. *Open: the owner's look on a phone; the sister's check* | 24 Dec |
| **S.2b Files and reminders** | The study's file and its reader, save and restore, calendar reminders, the two names. *Open: her keys; a try on real phones* | 26 Dec |

# Sucharyam: the product plan

What the app does, for whom, and how it feels. Part of Sucharyam's plan; start at [MASTER_PLAN.md](MASTER_PLAN.md). Nothing here is built until [STATUS.md](STATUS.md) says so.

## 1. What the app is for, and the test for everything in it

**A calm daily companion for food and movement, for each person in the family, organised around the slots of their day.**

It has five jobs:

1. Show each person what to eat or do now, and let them record it in one tap. *(Your mother)*
2. Log gym sets fast and show progress. *(Your friend)*
3. Turn what was eaten into a full nutrient picture against Indian reference values. That is arithmetic nobody does in their head. *(You)*
4. Let family write plans (food choices per slot, an exercise prescription), and catch mistakes in them; and let the owner's sister prescribe her patients' exercises the same way. *(You, your sister)*
5. Teach each exercise with good art: how to do it, and which muscles it works. *(Everyone)*

**The test for anything we carry over:**

1. **Who needs it now?** If nobody needs it in the first phases, it waits (§14).
2. **What breaks without it?** If nothing breaks, it's a nice-to-have.
3. **What does it cost** in code, upkeep and screen clutter?
4. **Is it hard to add later?** Anything that shapes stored data is decided now: what is stored, ids, units, keeping people apart, occurrence keys, format numbers. Screens and features wait until they are needed.

## 2. Who it is for

One app, many people. Each person sees only the parts that matter to them.

| Person | Role | What matters to them |
|---|---|---|
| The owner | A doctor. Builds and runs the app. | Everything: training, food, macros and micros, planning for family |
| The owner's sister | A physiotherapist and researcher | Writing exercise plans for their mother and her patients, assessing them, running her research, and seeing how plans went (her study's app first; Care in phase 5) |
| Her patients and research participants | Through the study's app, SwasthOS (packages S.1 to S.3); any age; on their own phones, Android or iPhone; in English, Hindi or Kannada | The programme she prescribes (first, the study's exercises before surgery), calm and easy; they never see Care (owner, 16 Dec 2026) |
| The owner's mother | Reads Hindi, plus very simple English of 3–4 words at most; struggles with technology | Food, gentle exercise, yoga, walking. **Ease of use for her is priority number one.** |
| The owner's father | — | Whatever fits; picks a presentation |
| The owner's friend | Wrote the original app (Plate Log) for gym tracking; has given permission; flexible | Gym only. **Must not be annoyed by new features.** |

The owner and the sister prescribe; the app (and Claude, while building it) points out mistakes in what they prescribe. They decide.

## 3. What the owner asked for

Collected from the conversation, in the owner's terms.

- **What it covers:** a health app for the family: workouts, gym, exercise, yoga, walking and cardio, food and meal planning.
- **Nutrition:**
  - **Macros and micros, robust from the beginning,** not a trivial energy-and-protein model.
  - **The food library matters.**
  - Targets come from the recommended allowances of an authoritative source. They are indicative and suggestive, never forced.
- **Different layouts per person.** Your friend sees the gym layout, you see what matters to you, and your mother sees food plus gentle exercise, yoga and walking.
- **Your mother:**
  - Hindi, no walls of text, very simple and intuitive.
  - Side-by-side Hindi and English looked ugly.
  - She won't understand turning tabs on.
- **Planning:**
  - **Slots across the day** (breakfast, lunch, snack, supper) matter more than weekly planning.
  - Planning must stay flexible, because sticking to a fixed week is hard.
- **Prescribing:**
  - Your sister and you prescribe your mother's exercise and food, and Claude guides and corrects.
  - For now plans are hardwired in the repo, but the design stays generic so later prescriptions can be imported.
- **Libraries in depth:** exercises and foods. Beautiful SVG art and animation showing how each exercise is done and which muscles it works. The existing muscle-map SVGs are loved. *(13 Dec 2026: one 3D figure in an illustrated, vector-like style, with accurate muscles, female and male bodies, both hands visible; §10.)* *(16 Dec 2026: and a simple drawing beside it, chosen in settings; §10.)*
- **The quality bar:**
  - Generic, extensible, well abstracted, well designed, in TypeScript and modular.
  - Polished and informative, not basic.
  - Functional as fast as possible.
- **What to leave out for now:** print, JSON export and import, and downloads. *(16 Dec 2026: the study's app needs one exception, an export file of each participant's adherence and task results; RESEARCH §2.)* *(22 Dec 2026: and a file to save and restore a person's records, for the family, not for study patients; §14.)*
- Optional, but **not so optional that features become invisible**.
- The public repo is fine. *(16 Dec 2026: the owner made the repository private.)*
- Existing tests, fixtures and repo rules do not bind the redesign: app development wins. Always ask the owner first.
- **Learning from the other repos** (Practice Director, Study Director, Calendar, Ayana) is learning only, filtered through what this app needs. It has its own identity.
- **IndexedDB** is the main database. `localStorage` is for emergencies: today a marker that says data was saved here, and the one word light or dark (owner, 23 Dec 2026).
- **Firebase hosting**, as in Study Director. No bloat.
- **Look:** visually appealing and tasteful, nothing overdone. Streak, flame and confetti are kept as an optional setting.
- **Fasting days across the Hindu calendar** are wanted, but much later, as their own programme.
- **No old devices:** everyone uses a device from 2022 or later.
- **Record everything properly:** decisions, plan, architecture, engineering and details must be written down thoroughly. A UI design sheet up front is not the priority.

## 4. Principles of the experience

1. **The app offers; the person decides.** Plans written by family are suggestions with reasons. Nothing is forced.
2. **Recorded as it happens, fixable afterwards.** One tap marks something done. Any record can be corrected later.
3. **Tap, don't type; type, don't fill in forms.** One meaningful tap for the common thing. A search for anything else. A form is the last resort.
4. **Instant, then true.** A tap shows in the same frame and is saved behind it.
5. **Nothing to set up before first use.** Whoever sets the app up for someone else carries the setup.
6. **One main thing per screen.** On Today, the slot or exercise that is due now leads, drawn larger. Detail is one tap away.
7. **Plain words.** A fact first, then the choice. No jargon, no exclamation marks, no filler.
8. **No guilt.** "Not today" instead of "missed". A broken streak is simply not shown. Missing data is never counted as failure.
9. **Honest numbers.** Every number says what it is counted from, and what it lacks ("about 48 of 55 g · 3 of 4 meals counted"). Nutrient figures are indicative, with their source.
10. **Each person sees their own app.** Features appear because of who the person is, not because they found a switch.
11. **Motion explains, never decorates.** Exercise figures move because they show how something is done. Everything else moves only to show what changed.
12. **Beautiful and tasteful.** Warm, with illustrations, the muscle map, food icons, gentle motion and optional celebration. Nothing overdone.
13. **Offline, on phone and laptop.**

## 5. People, profiles and presentations

### Profiles

- Each person's data lives in its own IndexedDB database from the start ([DATA §2](DATA.md)).
- A device keeps a list of profiles. A profile id is random and never changes, and the list holds nothing else.
- There are no accounts and no passwords; this is not a privacy lock. Every record is encrypted all the same, on the phone and in every file that leaves it (owner, 22 Dec 2026); what that does and does not protect is in [SECURITY.md](SECURITY.md).
- For now each device has one profile. The "Who's using?" switcher comes only when a device is shared (§14).

### Presentations

A presentation is plain data: which screens appear and in what order, what Today shows, the text size it gives, the Cheer level, and how many numbers appear. There is **one look**, in light and dark, for every presentation. The language and light or dark are the person's own settings, chosen at first run and in settings, not part of a presentation (package 1.3).

| Presentation | For | What they see |
|---|---|---|
| **Gym** | your friend | The same screens and flows as today's gym tracker, in the new look (§7): Today, Lifts, Body, More |
| **Everything** | you | Today (slots, the workout, a nutrient summary), Food, Training, Body, More (§8) |
| **Simple · सरल** | your mother, and the owner's sister's patients (owner, 16 Dec 2026) | her language (Hindi for your mother; English, Hindi or Kannada for patients), very large text, one exercise at a time with the whole day a tap away, no tab bar, no numbers (patients see their doses and the 0 to 10 pain scale), no settings in sight (§6) |
| **Care** (phase 5) | your sister, and you as doctor | The people you plan for, the libraries, a plan builder, how plans went, assessments, research, and the clinical aids on the figure (§10). It feels like a separate app for clinicians (owner, 16 Dec 2026) |

Your father picks whichever fits. A profile stores its presentation plus any changes to it.

```ts
type PresentationId = 'gym' | 'everything' | 'simple';          // 'care' in phase 5

interface Presentation {          // source/domain/presentation.ts; the presets are in source/ui/presentations/
  id: PresentationId;
  scale: number;                  // the text and touch size it gives when chosen; Simple is the largest
  places: PlaceId[];              // tab bar order; [] means no tab bar (Simple)
  today: SectionId[];             // what Today shows, in order
  numbers: 'none' | 'simple' | 'full';
  cheer: 'off' | 'gentle' | 'lively';
  input: { stepper: boolean; quickLog: boolean; voice: boolean };
}
```

- **Screens and Today sections are registered once** (`source/ui/places/`). Each declares the data it needs, and presentations name them by id. Changing where a button sits for one person changes data, not code. A screen's code is fetched the first time it opens.
- **Places:** `today`, `food`, `training` (called Lifts in Gym), `body`, `more`, plus settings, which every presentation reaches. Each has an address (`#/today`), so the browser's back and forward move between screens; an address the presentation does not reach goes to Today.
- **First run:**
  1. Three big buttons: **हिंदी**, **English** and **ಕನ್ನಡ** (Kannada from package S.1).
  2. "Who is this for?", with the presentations as picture cards. SwasthOS doesn't ask: it is for patients, in Simple, and the language is the only choice (26 Dec 2026).

  Nothing is stored until a presentation is chosen. The profile is then made with that language and presentation, the presentation's text size, the device's light or dark and time zone, and the name "Me" (मैं), which can be changed later. Nothing else is asked (§4).
- **Settings basics** (package 1.3): language, light or dark, text size (in steps of an eighth), and who it is for; from package S.2a, also who shows the exercises (the woman or the man, older or younger; the older woman until someone chooses). Simple or Detailed joins when Detailed is in the app (§10). Each change shows at once, is saved behind it, and can be undone for a few seconds. With a keyboard, the arrow keys move between the presentations and Space or Enter chooses, so none is passed through on the way to another. Moving to another presentation also gives its text size.
- **"Set up for someone else"** (its first part built in package S.1): a screen behind the For family door. You pick Simple at first run or in settings, then fill it in and press "Hand over the phone", which returns to the day and closes the door. It holds the study's fields first (its code, the operation date, the optional logs; [RESEARCH](RESEARCH.md)); above them the exercise programme (built in S.2a): giving one, its level, whether today's exercises were supervised, and taking it away. Under the programme are the reminders (S.2b), for patients and the mother alike (owner, 22 Dec 2026).
- **The For family door:** in the Simple presentation, settings sit behind a small "For family" door at the very bottom. It is a quiet link. **How it is guarded (package S.1):** it opens a page of its own, with one line ("This changes the app"), a big "Back to my day" and a quiet "Open settings". The door closes again on Today, so neither the phone's back button nor an old address leads into the settings. It is two taps, not a lock (no passwords, above): nothing to remember, and it works by touch, keyboard and screen reader. On a phone set up for the study it reads "For the physio". Whether it also needs a long press is decided with your mother in phase 2.
- Anyone can be moved to another presentation from settings. Giving someone one more screen, and changing Cheer or how many numbers appear, come with the screens and features they change (they are additions to the settings, not a change of format).

## 6. Your mother: the Simple presentation

**The exercises come one at a time** (built in package S.2a, 23 Dec 2026; one of two separate designs, chosen by a blind judge):

1. **The app opens on what is to be done now:** the exercise's name, the figure doing it, its steps, and three answers that stay in reach: **Done**, **Did some**, **Not today**.
2. **One tap answers it.** A short stop says what was said, with Undo beside it, asks what belongs there (after "Did some", how many sets; for the mother, the three faces), and shows what comes next. Everything but "Next exercise" can be passed by.
3. **"My day",** at the top left, is the whole day as a list, each thing with its picture and its mark. An answer can be changed there, or taken back. The day's pain, last week's steps, the level and what to read about the operation (one short page to a topic, which can be heard as the steps can; [RESEARCH §4](RESEARCH.md)) are below it.
4. **A patient gives the day's pain first,** so that what to do about bad pain comes before any exercise. It can be skipped, and taken away later. **When the pain is bad,** hers or the mother's worst face, that message takes the whole screen until "Next exercise" is pressed, and again if the app is opened anew.
5. **For a moment after each screen comes, taps are passed over,** so the second of a double tap answers nothing. A tap on a page left open since yesterday answers nothing either: the new day is drawn first.
6. When all is answered it says "That is all today", and no more: no praise, no blame.

Which screen she is on is not stored: opening the app begins with what is still to be done.

**The food slots join later** (phase 2), as below: a day of cards in time order, the one due now large, the others compact, and a strip at the top that fills as each is kept.

```
मंगलवार, 2 दिसंबर
☀️ ● 🚶 ○ 🍲 ○ 🍵 ○ 🌙 ○                 her day: kept ● still to come ○

┌──────────────────────────────┐
│  सुबह की सैर · 15 मिनट          │   due now: drawn large
│  [moving figure, walking]     │
│  [   ✓ हो गया   ]   आज नहीं    │
└──────────────────────────────┘
🍲 दोपहर का खाना · 1 बजे   दाल, रोटी, सब्ज़ी      later: compact
```

- **Words:**
  - At most 3–4 words per label.
  - Hindi only.
  - Everyday spoken Hindi, the words she would say aloud.
  - Never "missed": she sees "आज नहीं" (not today).

  These are checked in code: a Simple label over the limit, or a missing Hindi word, fails the test run.
- **"कुछ और खाया" (ate something else):** 3–4 pictures from her plan, plus "something else".
- **Pain check:** after an exercise, an optional "दर्द?" (pain?) with three faces. (The owner's sister's patients are asked on the 0 to 10 scale instead, once a day; [RESEARCH §2](RESEARCH.md).) After the worst face, what to do (§10, "When the pain is bad").
- **The steps can be heard:** a button on an exercise plays its steps aloud (§10, "Heard as well as read").
- **Sizes:** base text about 20–22 px, main buttons 56–64 px tall, one action per card, high contrast.
- **No numbers** unless the family turns them on.
- **Dates and times** in Hindi via the browser's `hi-IN` formatting. Digits as she reads best ([LEDGER](LEDGER.md)).
- **Cheer: Lively.** A tick pops and a kind word appears; confetti only when the whole day is kept.
- **Reminders:** §11.
- **Done means she used it unaided.**
- **Shared with patients** (owner, 16 Dec 2026): the owner's sister's patients use the same presentation for their prescribed exercises, in English, Hindi or Kannada, set up by her as family sets it up for the mother (§10, "The owner's sister's study"). Its exercise part is built first, in packages S.1 and S.2a to S.2c. **The mother starts straight after them, in package 2.1, with a few exercises and a walk** (owner, 22 Dec 2026); the rest of phase 2 adds the food slots and choices.

## 7. Your friend: the Gym presentation

- **The same layout as today, in the new look:**
  - Today's workout cockpit: the stepper, repeat last set, quick log ("bench 60 x 8"), voice log, finishing a workout;
  - the muscle map;
  - the weekly plan by muscle;
  - Lifts cards with charts;
  - Body: measurements, strength standards, DOTS, the pull-up standard;
  - More: insights, the 12-week heatmap, settings, saving and restoring (S.2b's file, in place of Copy backup / Restore);
  - the rest timer, plate calculator and welcome splash.
- His quick-log grammar stays as it is (today's `parseQuickLog`).
- **Cheer: Lively,** as today: the streak flame (weeks trained), confetti on finishing a workout, the gold PR banner.
- **Tests:** the main journeys are proven in a browser (logging a set three ways, building a day's plan, reading a lift card, saving a body entry). As elsewhere, tests follow what is at stake.
- **His old data:** no import is owed. If he ever wants his history, a one-off converter can be written *outside* the app's core, from his Copy backup text. The data model is never bent for it.

## 8. You: the Everything presentation

- **Today:** your slots (the due one leads), your workout cockpit, and a nutrient summary for the day and the week.
- **Food:** your slots and choices, the food library, dishes, nutrients in full, and plan checks.
- **Training:** the Gym screens.
- **Body:** measurements.
- **More:** settings.
- **Adding food:** one tap on a planned choice, or the **food search** ([NUTRITION §1](NUTRITION.md)).

## 9. The day: slots, choices, repeat rules and occurrences

- **Slots:** each person has their own (for example wake-up, breakfast, mid-morning, lunch, evening snack, dinner, bedtime, a morning walk, evening yoga, a workout), each with a usual time and a kind: meal, movement or other.
- **Plan items:** what a person means to eat or do. Each has:
  - the slot it belongs to;
  - **2–4 acceptable choices** (a food, dish, supplement or exercise, each with an amount);
  - an optional repeat rule;
  - optional start and end dates;
  - who wrote it, and a note.
- **Repeat rules** (from Ayana, shaped like the calendar standard so Calendar can show them later):
  - a **schedule:** every day, chosen weekdays, every N days or weeks, for a count or until a date, with exceptions;
  - a **quota:** N times per day, week or month, "whenever suits". Progress is what was kept in the current span; nothing is "missed" on a particular day.
- **Rotation:** Today suggests one choice per slot, rotated by date (fixed, so every device agrees). "Suggest another" moves to the next.
- **Occurrences:** each day's instance of a plan item has a fixed key: `item id : day : slot`. Recording it, moving it to the evening, or marking it "not today" all refer to that key. It is right from day one because it shapes stored data.
- **What is due, kept or "not today"** is worked out from the rules and the facts, never stored.
- **The day runs from 04:00 to 04:00,** so a late dinner counts on the right day. An app left open shows the new day when it starts. The time zone is a setting filled in from the device.
- **Dates:** days are `YYYY-MM-DD` strings, times `HH:MM`, instants UTC text to the millisecond (`2026-12-07T05:30:00.000Z`). Arithmetic uses `Temporal` (owner, 7 Dec 2026), filled in where a browser lacks it ([BUILD §2](BUILD.md)).

## 10. Exercises, the library and the figure

### One library

**One catalogue for everyone (owner, 16 Dec 2026):** today's gym lifts (about 90) plus walking, yoga, physio movements and breathing. Gym, physio and yoga overlap a great deal (squat and sit-to-stand, step-ups, bridges, calf raises), so each exercise is made once, its art and words included, and plans pick from it; what anyone actually does lives in a plan, never in a copy of the library. Each exercise has:

- names in English, Hindi and Kannada, other names, and short steps in each;
- its kind: strength, cardio, yoga, mobility, balance, stretch or breathing (five of them are the components of the study's programme: mobility is its range of motion, cardio its aerobic exercise);
- its **collections:** any combination of gym, physio and yoga, from a list in `content/` that can grow;
- the muscles worked, primary and secondary, from a detailed list of muscles, each in a group (today's 12 groups refined; package 1.5);
- equipment, and position (chair, floor or standing);
- its dose type: reps × sets, time or distance;
- precaution tags;
- **how it is done, precisely:** the starting position, the movement, the range at each main joint, the tempo and breathing, the common mistakes and what to avoid. A range where the exercise allows one (squat depth, stance width), a fixed limit where physiotherapy demands it (a mini squat to 45° of knee bend);
- **its source** (a guideline, textbook or published protocol), and **who checked it and when;** the owner's sister checks every exercise in the physio collection;
- **variant of:** a variant (a mini squat, a wall squat, a chair-supported squat) is a full entry of its own, linked to the exercise it varies, with its own ranges, precautions, art and doses; it never inherits another entry's doses;
- **its version:** a change to a checked exercise makes a new version, to be checked again; earlier versions stay in the library;
- its art: key poses for the figure, inside its stated ranges.

**Accurate, yet open (owner, 16 Dec 2026).** The library is drawn with clinical care: every exercise is held to the physiotherapy standard, which serves the gym just as well. The motion code's joint-range checks keep every animation inside the exercise's stated ranges, and the content tests refuse an exercise without a source. **Exercises are built ahead of her check** (owner, 22 Dec 2026): an unchecked exercise may be in the library and in a plan, and the app says above its name that no physiotherapist has checked it (owner, 26 Dec 2026; until then a plan could not hold one). No patient, nor the owner's mother, is given the app with it. The list is in [EXERCISES](EXERCISES.md). Ranges, not single numbers, leave room where the exercise allows it; new collections, kinds and fields are added without touching existing exercises.

**Who chooses (owner, 16 Dec 2026).** In their own presentation (Gym, Everything), people choose their exercises freely from the whole library: by muscle, collection, kind, equipment and position, in any combination. A collection only sets where browsing starts, never a wall, so a gym-goer can take a physio or yoga exercise as easily as a lift. Someone with a plan written for them (a patient, the owner's mother in Simple) sees the exercises prescribed to them, and does not browse the library. **Whoever checks the exercises does** (owner, 26 Dec 2026): behind the door, or in the settings elsewhere, stands a list of every drawn exercise under the study's five components, and breathing after them, and a page for each with the figure, the steps, and below them how it is done, precisely, and its sources.

### A plan your sister writes

For each exercise: the dose, a schedule or quota, the slot, start and end dates, and the author. **A plan can have levels,** each with its exercises and doses and the rule for moving on; the person sees which one they are on and what comes next, and whoever wrote the plan moves them on (the owner's sister, by the owner, 22 Dec 2026; details in [RESEARCH §2, §4](RESEARCH.md)). Hardwired in the repo for now. A plan written for someone else names the version of each exercise and uses only checked versions, so a later edit changes nothing the person sees until the plan's author moves it on; the study's plan stays on the versions the ethics committee approved (owner, 16 Dec 2026). The same shape serves her patients' prescriptions (owner, 16 Dec 2026; "The owner's sister's study" below).

### Facts

Done, partly or not today, with the optional pain faces for the mother (patients give 0 to 10 once a day), the versions of the plan and exercise shown, and how much was done when that is said (owner, 22 Dec 2026; [DATA §1](DATA.md)). **After "partly", the app asks how many sets,** as large numbers to tap, never typed, with "did some" always beside them for whoever can't recall (owner, 22 Dec 2026). A dose of one set has nothing to count, so there it is not asked (session, for the owner's sister to confirm).

**When the pain is bad** (owner, 22 Dec 2026): after the worst of the three faces, or from the number the owner's sister sets on her patients' 0 to 10 scale, the app shows a short message saying what to do, such as stopping and whom to call. The owner's sister writes it, for her patients and for the mother; the app never makes one up, and names no diagnosis. Nobody is given a programme before its message is written, and the ethics committee sees it with the app.

### Heard as well as read (owner, 22 Dec 2026)

Simple should not depend on reading, so each exercise's steps can be played aloud, by a button, never by themselves. **The voices are made once, by a speech service, and kept in the app as files** (owner, 26 Dec 2026; until then a person was to record them). The phone's own voice is not used: it may have none for Kannada or Hindi, and it differs from phone to phone.

- **Whose voice:** Google's or Sarvam's best, in each language whichever sounds the more natural and warm to people who speak it, chosen by ear from the same steps (owner). A person's recording can take the place of any file.
- **When:** only once the exercises are settled and their instructions refined, so that nothing is bought twice (owner); and the Hindi and Kannada once a native reader has passed the words ([LANGUAGE](LANGUAGE.md)). Before a patient hears them, someone who speaks the language has listened to every one.
- **One file for each different step** (`content/sounds/<language>/<key>.mp3`, the key worked out from the words). Exercises with the same step play the same file, and a step whose words change has no sound until one is made. Whole steps are shared, never parts of them: joined pieces sound like a machine.
- **`npm run sounds`** says what is still to be made, how much it is, and which steps say the same in slightly other words, so that they can become one. It buys nothing.
- **The player** is a small loudspeaker in the bottom right corner of the figure's picture, beside its pause (owner, 26 Dec 2026). It is small to the eye and full size to the finger, and turns green while it speaks. **Neither covers the figure:** the figure stands a little to the left of them, and over still pictures, which are too small to share, the loudspeaker stands above. It marks the step being said and waits a moment after each. It is there only where every step of the exercise has its sound. The sounds of a person's programme, in their language, are kept on the phone with its pictures, so they play offline.

### The figure (owner, 13 and 16 Dec 2026)

**One 3D body, shown in two ways (owner, 22 Dec 2026): "Simple" and "Detailed".** There is one figure, female and male, moved by one set of exercise data. *Reverses* 16 Dec's separate SVG figurine and 3D figure, after a trial showed one body doing both jobs, on both sexes, without a library.

- **Simple** (the default everywhere at first, and always in the Simple presentation and the study): an ordinary, decent, clothed person with a natural face, drawn as calm illustration. The muscles at work show as a soft **marigold** glow in the cloth that follows the muscle beneath. Never orange or peach there: next to skin it looks like bare skin. No anatomy.
- **Detailed:** the same body, in the same movement, showing its muscles, tendons, ligaments and bony landmarks. **A choice of Anatomical or Clothed** (owner, 22 Dec 2026): Anatomical, the default (owner), shows the muscles alone, as a teaching atlas does, the groin always plain; Clothed puts a plain top and mid-thigh shorts on everyone, with working muscles showing softly through. In both, no view looks up between the legs. For exercises that work the knee, **"See inside the knee"** shows its ligaments, menisci, cartilage and tendons by name, as a healthy knee, up to 90 degrees of bend. Offered once the owner's sister has checked it.
- **Older people by default,** since most who use it first are over 60; younger ones too.
- **A stretch does not look like work** (session, 23 Dec 2026): a muscle being stretched shows in a calm blue, not the glow of one at work. How any stretch is shown: [FIGURE §3](FIGURE.md). And where the weight goes over one leg, that leg's muscles glow more than the other's.
- **Turn and zoom, in both** (owner, 22 Dec 2026): by touch, mouse or keys, with a button to go back. A finger moving up or down still scrolls the page.
- **Small movements come close:** tightening the thigh hardly shows from afar, so such an exercise has a close-up, an arrow, and a line where the movement began.
- **What is shown is safe to copy:** holds are counted down on the picture, the working leg is named, words say "as straight as it goes", and there is a version for a stiffer knee.
- **On a kitchen floor its tiles are drawn,** so that one sees where each foot stands, and when one is off the floor. Whoever walks wears plain closed shoes, made round their own feet, as the exercise's words ask (owner, 24 Dec 2026).
- **Bodies rest on real things:** a bed, a chair, a rolled towel, a pillow, a counter, a step, without sinking in or floating.
- **A phone that cannot draw it** (no WebGL2) shows still pictures of each exercise, drawn beforehand from the same figure (`npm run figure:pictures`).
- **A slow phone** gets softer pictures once it is seen to fall behind, and still ones only where even those would come in jerks (owner, 24 Dec 2026; the numbers are in `core/rules.ts`). It is found out anew each time the app is opened.
- **A person's body is downloaded once, and each exercise is a small file that moves it** (about 0.3 MB and 3 KB, compressed). A phone downloads the one person it shows and the exercises of its own programme, all of them while it is being set up, so they show without internet from then on; the setup says when they are there (owner, 24 Dec 2026). Quality is not given up for size; a budget only raises an alarm ([BUILD §3](BUILD.md)).

**How it is drawn and moved** (owner, 24 Dec 2026): the rules for the body, hands, feet, furniture, movement, stretches, views and arrows, with every mistake made and what it taught, are in [FIGURE](FIGURE.md), the figure's rule book. It holds for Simple now and for Detailed later. How an exercise itself is written, and every correction to one, is in [EXERCISE_RULES](EXERCISE_RULES.md) (owner, 26 Dec 2026).

The flat SVG drawing of package 1.4b-1 is gone (23 Dec 2026): it was taken out when the figure's player went in, before the try on a real phone that it was to wait for. Git keeps it.

**What it is for (owner, 16 Dec 2026):** above all, planning training soundly. Choose the muscles to work; get exercises for them and tailor the day; see which muscles each exercise works and how hard (primary, secondary, tertiary); and over a week or longer, plan the whole body holistically, in a way that is sound in physiotherapy terms. The same holds for the owner's sister's exercises.

**In both:**

- **A pose is a set of joint angles.** An exercise is data: 2–5 key poses with timings, the camera's path, props (bench, chair, mat, dumbbell), the muscles worked and a one-sentence description. Art is numbers, not drawing, so it scales to hundreds of exercises, and Claude can draft poses.
- **A foot planted stays planted, and the body stays balanced:** the content tests play every exercise through on all four people and refuse one that leaves its stated ranges, slides a planted foot, sinks into its chair or, off the seat, lets the body's weight pass outside the feet (package 1.4b-1).
- **The muscle map** is the figure standing front and back, lit by what was trained. Stills for thumbnails and reduced motion come from the same data.
- **Both hands are visible,** from any angle.

**The body and its anatomy:**

- **Two bodies, one skeleton.** Female and male, healthy and well proportioned, the older ones too (owner, 22 Dec 2026; before, an athletic, trained build), sharing the same named joints (neck, shoulders, elbows, wrists, spine, hips, knees, ankles), so every exercise plays on both. The bodies come from MakeHuman (CC0, confirmed 16 Dec 2026): one mesh for both, shaped by its female and male settings, prepared in Blender.
- **The muscles are the atlas's own 3D shapes** (owner, 22 and 23 Dec 2026: "why draw those muscles if a library is already available?"). *In Detailed,* the anatomical figure is built from them: the man stands, and the owner has approved him standing (23 Dec 2026). *In Simple,* the glow in the clothes is worked out from the same muscles, laid on each person. *Reverses* the muscles outlined by hand on the skin, which the owner found wrong from many angles on 22 Dec. Each further step (bending, sitting, the woman) is approved before anything is built on it.
- **The anatomy comes from an atlas (owner, 16 Dec 2026):** BodyParts3D (DBCLS; CC BY 4.0 since its 2025 release, so it asks only for credit), one adult male body built from a reference MRI scan and refined by medical illustrators. The app credits it at the foot of the settings (S.2a), since the glow is made from it. **Nothing of Z-Anatomy's goes into the app** (owner, 23 Dec 2026: no permission to ask for): what BodyParts3D 4.0 lacks comes from its own 3.0 release, or is made from published anatomy, never traced; what is missing and where the figure departs from the library, with the reasons, is in [ANATOMY](ANATOMY.md). *Found on 22 Dec 2026:* the atlas names no cruciate or collateral ligaments of the knee, no menisci and no patellar tendon. **They come from Open Knee(s)** (owner, 22 Dec 2026: "if Open Knee serves the function"): its third specimen, the left knee of a woman of 25, has all four ligaments, both menisci, the cartilages, and the patellar and quadriceps tendons, each a closed surface. Its model archive says CC BY 4.0, credit only; an older licence file on the same site says share-alike, so its authors are asked before it ships. They may be made by us instead ([ANATOMY §5](ANATOMY.md)); decided when they are built. Z-Anatomy's 2021 files were looked through and hold no knee ligaments. Release 4.0 also lacks the straight abdominal muscle, latissimus dorsi and the thoracolumbar fascia; release 3.0 has the two muscles, and the fascia is made by us and marked as such. Every structure has its Terminologia Anatomica name, so what the app shows maps onto research models such as OpenSim's, for the owner's sister's research too. Its level is a good teaching atlas: where each muscle lies and roughly where it attaches; it publishes no accuracy figures and covers no human variation.
- **The female figure (owner, 16 Dec 2026; asked again 22 Dec):** one body for both sexes is the right way here, because the two differ in shape and proportion far more than in which muscles there are or where they attach. No free female muscle atlas is known, so she is adapted from the same atlas, not taken from a female specimen. Her own anatomy is set by hand and checked by the owner's sister: the wider pelvis and its angle to the knee (the Q-angle), narrower shoulders, and how muscle mass is spread; the OpenSim model is scaled to her proportions too. A paid atlas with true female anatomy (Zygote's, for example) is the route if that ever matters enough to pay for.
- **Everything a physiotherapist needs is there too (owner, 13 Dec 2026):** the tendons, ligaments, fasciae, joints and bony landmarks that physiotherapy plans and precautions talk about, each a named structure the figure can show. A starting list, confirmed with the owner's sister before it is drawn:
  - *tendons:* Achilles, patellar, quadriceps, the hamstring and gluteal tendons, the rotator cuff (supraspinatus, infraspinatus, teres minor, subscapularis), the long head of biceps, the common extensor and flexor origins at the elbow (tennis and golfer's elbow), the tibialis posterior and the peroneals;
  - *ligaments:* the knee's ACL, PCL, MCL and LCL, the ankle's ATFL, CFL and deltoid ligament, the shoulder's capsule, the sacroiliac ligaments;
  - *fasciae and other soft tissue:* the plantar fascia, the iliotibial band, the thoracolumbar fascia, the knee's menisci, the spinal discs;
  - *joints and landmarks:* the spine by region (cervical, thoracic, lumbar), the sacroiliac joint, the hip, knee, ankle, shoulder, elbow and wrist, the patella and the pelvis;
  - *nerves* where exercises are planned around them, such as the sciatic nerve.

  Muscles and tendons near the skin are drawn on the body; deep structures (a ligament inside the knee, a disc) are shown, only when asked for, as a calm, simplified see-through view of that joint, never a dissection. The library's list of these structures (ids, names in the app's languages, kind, region) lives in `content/` from package 1.5, so exercises can say which structures they load and plans can name precautions by structure.
- **The continuous shot:** from the muscle figure, the camera turns to the exercise's viewpoint and the exercise plays, as one shot. In 3D this is a camera move, so it is kept; the owner calls it a nice-to-have, so it is the one thing dropped if it proves a problem.

### Muscles at work (phase 4; owner, 16 Dec 2026)

**It waits until people use the app daily** (owner, 22 Dec 2026): the glow comes from each exercise's list of muscles until then.

- **How hard each muscle works comes from OpenSim** (open source, Apache 2.0), run here when an exercise is prepared, never on the phone. From published musculoskeletal models and the exercise's motion, it works out each muscle's length and activity through the rep. The results are stored as data beside the exercise, and the phone only plays them back: the glow rises and falls with real muscle activity, in place of hand-written primary and secondary lists. Each model's terms are checked before it is used.
- **Muscles bulge and change shape:** each surface muscle has a bulge shape prepared in Blender, set at every moment from OpenSim's numbers. A muscle working and shortened swells; one stretched flattens, keeping its volume. Illustrated, cheap enough for a phone; not a soft-tissue simulation, which needs studio software and hardware far beyond a phone.
- **Motion:** each exercise's key poses (§10 above), and, where their licences allow, recorded motion from open libraries, such as CMU's motion-capture database (free for all uses) or the AddBiomechanics Dataset (licence to be checked); reused first, made only where missing (owner, 16 Dec 2026). OpenCap, which measures movement from video, is not needed (owner, 16 Dec 2026).
- **Coverage:** the best open models detail the legs and hips; arms, shoulders and the spine need other published models, and a few movements may have none. Those exercises keep atlas-based lists of muscles, checked by the owner's sister and marked as such.

### How it looks

- **Tasteful, calm and illustrated,** like the rest of the app and like vector art: flat colour in two or three tones (as in anime), clean outlines of even weight, no gloss and no texture. Never a game character, never a biology class: pleasant, intuitive and never overwhelming.
- **Muscle shape comes from the silhouette and a few separation lines** (chest, shoulders, abdominals, the quads' teardrop), not from realistic shading.
- **Colour:** the body is one calm neutral; only the muscles worked are tinted, in soft colours from the design kit, never red or anatomical pink. Effort shows as a gentle rise in the tint.
- **Simple** keeps the same calm palette and outlines; its clothes are cool colours, so the warm tint of a working muscle stands out.
- **Motion explains:** reduced motion shows the key poses as stills; each figure has a one-sentence description for screen readers; small free choices are seeded, never random (from Ayana).

### How it is built

- **The motion is our own pure code** in `core/`: blending poses, keeping planted feet planted, joint-range checks, the camera's path. It is tested in Node, with no graphics.
- **One small renderer of our own,** in WebGL2, behind the interface of package 1.4b-1 (set the pose, set the camera, set the highlights, draw a still). In the trial it needed no library, so **three.js is not added** (session, 22 Dec 2026). It is fetched only when a figure is first shown.

### When

- **Package 1.4b-1** (built): the skeleton and its named joints, poses as data, the motion code, and the first, flat drawing.
- **Package 1.4b-2, the one figure:** *Simple is built* (24 Dec 2026): the woman and the man, older and younger, with what holds them, close-ups, turn and zoom; its look and smoothness are still to be seen on a modest Android phone and an iPhone. *Detailed* joins as a choice after the study's app is built (owner, 23 Dec 2026), once the owner's sister has checked it.
- **Package 1.6** uses the same figure for its muscle map.
- **Phase 4** builds the rest on it: the art of every exercise in the library, the exercise pages, muscle activity from OpenSim and the bulging (owner, 16 Dec 2026).
- **Phase 5** adds the clinical aids, in the Care presentation (owner, 16 Dec 2026).
- **OpenSim, the bulging and the clinical aids wait until the owner's friend and mother use the app daily** (owner, 22 Dec 2026). They are large, and nobody needs them before then.

### Later

A development-only pose bench for adjusting angles by eye.

### The owner's sister's study (packages S.1 to S.3; owner, 16 Dec 2026)

Her first study, on knee replacement, needs the app only for **the set of exercises patients do before surgery** (prehabilitation, the same for every patient), in five components: range of motion, stretching, strengthening, balance and aerobic exercise (the owner's sister, 23 Dec 2026): a study setup on the patient's phone, the exercises with their doses and demonstrations, any education she wants, adherence, an export file, English, Hindi and Kannada, and a pilot. **Graded motor imagery is given by her offline, not in the app** (the owner's sister, 16 Dec 2026). **It shares one design with the owner's mother's** (owner, 16 Dec 2026): a patient's programme is a plan written for someone else, shown in the Simple presentation (§6) in the patient's language, so what is built for the study serves her exercises too. Outcome measures and allocation stay outside the app for now. Its demonstrations are animations from the app's own exercise data, shown as the figure in Simple, the same way the app shows every exercise (owner, 16 Dec 2026); weekly steps is an optional log; sessions work at home or supervised. It does not use OpenSim. The details are in [RESEARCH.md](RESEARCH.md); its ethics committee is to see the app in about mid-March 2027.

### Care (phase 5; owner, 16 Dec 2026)

The Care presentation feels like a separate app for clinicians: its own screens and home, reached deliberately. Nothing of it shows in the other presentations, and patients never see it. Use by anyone for food, exercise and activity stays the app's first purpose.

**The clinical aids** (after the app is in daily use; "When" above), for the owner's sister and the owner as clinicians, on the same figure:

- **A body chart:** tap where it hurts on the body, with how bad it is and when it happens, recorded over time.
- **What lies under a spot:** the muscles, tendons, ligaments and joints beneath it, from the atlas (for the front of the knee: the patellar tendon, the kneecap's joint, the fat pad).
- **What loads it:** which exercises stress those structures, from the OpenSim data, to help choose what to avoid or build up.
- **Measurements the clinician enters:** range of motion and strength, charted over time beside pain.

**The app never names a diagnosis; the clinician does.** Software that diagnoses counts as a medical device (regulated in India by the CDSCO, and by similar bodies elsewhere); software that records findings and shows anatomy for a professional to reason with does not.

**The workspace,** wanted once the study's app is done and not needed by the study:

- **Assessment sessions:** a visit holds the measurements taken in it, its notes and the questionnaires completed (each questionnaire added only after its licence is checked; some, such as WOMAC, need a licence).
- **One shape for every measurement** (DECISIONS, 16 Dec 2026): where on the body (an atlas structure and its side), which measure, the value, and how it was taken. Each measure is declared once in `content/`, so the figure can show any measure as a coloured layer, left against right, and before against after.
- **Participants under study codes** and a de-identified export, if outcome measures move into the app.
- **Programmes sent to patients' phones as files,** and results back, until sync exists.

The data shapes are specified in [DATA](DATA.md) when phase 5 begins.

## 11. Reminders

**Built in package S.2b, for patients as well as the mother** (owner, 22 Dec 2026; first planned for phase 2): a programme that is forgotten cannot help, or be studied.

**A reminder says nothing about health:** on Android its text goes to Google Calendar, and calendars show on the lock screen. It names the app only (SwasthOS on a patient's phone): no exercise, physiotherapy, knee or study. On Android Google also learns the day it ends, the day before the operation ([SECURITY §5](SECURITY.md); [LEDGER](LEDGER.md), item 39).

**Simple but effective.** A web app cannot ring while it is closed without a server, so reminders live in the phone's own calendar.

- **"Add to the calendar" at setup** (usually by family, in "set up for someone else") turns the time of each part of the day that has exercises into a daily calendar event with an alert, up to the day before the operation where there is a date. The times start at 10 in the morning for a programme without parts of the day, else 8, 16 and 18 (session; [LEDGER](LEDGER.md), item 22):
  - **iPhone and iPad:** one calendar file holding every slot, each repeating daily, imported in one tap. An app on an iPhone's home screen only offers a calendar file that comes from an address, so the service worker answers at one (`reminders.ics`), on the phone itself.
  - **Android:** one "Add to Google Calendar" link per slot, which opens the calendar ready to save with the daily repeat. Google Calendar's Android app does not open calendar files directly.
- **A slot's time changes,** or the programme ends: the app says that the calendar still has the old reminder, to be deleted there, and offers the same step again. It cannot change the calendar itself.
- **While the app is open:** the due slot leads Today. That is the in-app reminder.
- **Fallback:** phone alarms set by family.
- **Checked on real phones:** an Android phone and an iPhone in the pilot (S.3), and the mother's own in package 2.1.
- **The calendar file is written by a small writer of our own** (about 60 lines), not Calendar's `ics.ts`, which depends on that library's core, sync and internal modules.

**Why Calendar is not copied in now (7 Dec):** the app plans by slot, not by time block, so a week is 7 days × slots, which we draw ourselves. Repeats with no time-zone handling are a few dozen lines. How closely plans were followed is our own arithmetic. Copying about 21,000 lines to use a sliver would be bloat. Its week and month views are reconsidered when the Care presentation needs long-range planning; the repeat-rule shape is kept compatible for that.

## 12. Charts, motion and look

### Charts

**Looks decide.** By default, a small SVG chart kit of our own, in `source/ui/kit/charts/`:

- lines with a soft fill, bars and sparklines;
- rings and bands for nutrients;
- the heatmap and strength-standard bars (already our own);
- a week strip.

It works offline, matches the design and animates with CSS. Each chart's geometry is worked out apart from its drawing (`charts/geometry.ts`), so it is tested without a browser. Honest numbers (§4): a missing day is a gap, never a zero; bars and amounts (steps, grams) start from zero; a measure that moves within a narrow range, such as weight, is drawn on a scale fitted around its values, with the scale's marks shown, so a change is visible (package 1.4). If a chart cannot look right without a library, one is adopted, kept in the repo, with the owner's OK. Chart.js 4.4.1, loaded from a CDN today, is 200,807 bytes (about 69 KB compressed) and vanishes offline, so it is not kept by default.

### Motion

Our own: CSS transitions and the Web Animations API. The exercise figure is drawn by our own small WebGL2 renderer (§10); its motion is worked out by our own code (§10, 13 Dec 2026). No animation library. One easing curve and a few named durations. Everything is off under reduced motion.

### Look

- **One look, light and dark,** from one set of colour roles.
- Calm structure (Practice Director), with warmth: illustrations, the muscle map, food icons, optional celebration.
- **Tokens:** the colour roles, type sizes and weights, spacing, radii, touch sizes and motion are declared once, in `source/ui/kit/tokens.ts`, with what each colour is for; the stylesheet's custom properties are generated from them at build time, and every pair of colours that meet on screen is listed with the contrast it needs and checked in both themes (package 1.4).
- Muscle colours: a calmer palette, proposed by the design kit (1.4) for the owner's approval, replaces today's muscle-group colours, never red or anatomical pink (owner, 13 Dec 2026). **Approved** (owner, 13 Dec 2026; shown in the gallery since package 1.4): a warm neutral body, the muscles helping in light saffron, the muscles working hardest in deep saffron (light theme `#c9c3bb`, `#f2c98a`, `#e0922f`; dark `#6b655f`, `#a8772f`, `#f0a640`). The figure's own colours (skin, clothes, hair, furniture, and the marigold of a working muscle, §10) are in `source/ui/art/figure/looks.ts`. Only the main and the helping muscles light up; those that help a little are listed and not lit.
- **Type:** Latin and Devanagari that sit well together, tabular figures, nothing below 12 px. Candidates: Inter with Noto Sans Devanagari, or a family covering both scripts, such as Mukta or Hind (OFL). **Chosen: Inter with Noto Sans Devanagari** (owner, 13 Dec 2026). In a blind reading test on real text at Simple's size, your mother found it easier to read than Mukta or Hind. Regular and semibold, kept in the repo (no CDN); Devanagari is given more room between lines than Latin. **Kannada** (owner, 16 Dec 2026) joined with package S.1; its typeface is Noto Sans Kannada (OFL), beside Inter and Noto Sans Devanagari, to be confirmed by a native reader.
- **Contrast:** WCAG AA in both themes. Touch targets at least 44 px; larger in Simple. One exception (26 Dec 2026): the eleven steps of the pain line, which cannot all be 44 px across on a phone. They are tall, touch each other, are never under 24 px across (WCAG 2.2, 2.5.8), and what is picked counts only once it is saved.

## 13. Design without boards

To reach a working app fast and save effort, there is **no mock-up pass**:

- **The design system is built straight in code:** colour roles, type, spacing and motion tokens, and the kit's components.
- **A development-only kit gallery** shows every component in both themes and at the Simple scale. It serves as a living design sheet at almost no cost.
- **Review happens on real screens:** screenshots at 390, 820 and 1440 px in both themes, looked at by the owner.
- **The risk** is rework if the direction is wrong. It is reduced by showing the first real Today screens early: package S.2a, then your mother's own use in 2.1; package 1.6 for your friend. Three to five people over 60 also try the Simple screens before the study's pilot (owner, 22 Dec 2026).

## 14. Deliberately later

None of these is lost; each is built when a real need appears.

| Item | Note |
|---|---|
| **Care presentation** | Phase 5: definitely. The owner's sister's study comes first, in the Simple presentation (packages S.1 to S.3; owner, 16 Dec 2026) |
| Plans and results sent between phones | With Care: files first, both ways (a programme to the patient, results back to the clinician) |
| **Native apps (Tauri)** | Android, iPhone and computers, wrapping the same build, only when a need appears that the installable web app cannot meet, such as Bluetooth sensors on an iPhone. Rust and Python only where a function needs them (owner, 16 Dec 2026) |
| **A handheld sensing device** | On hold (owner, 16 Dec 2026). If built, its readings arrive as measurements taken by a device and show as layers on the figure (§10) |
| Sync between devices | Study Director's **new sync engine** (`Sync` branch, `docs/sync-design.md`): per-device change files overwritten in place, version vectors, a conflict rule per kind (`laterWins` for most of this app's kinds), month shards for facts. Sucharyam becomes its third consumer, after Study Director and Practice Director ([REFERENCES](REFERENCES.md)). |
| Automatic backups and safety-net snapshots | **A simple file to save and restore comes early, in S.2b** (owner, 22 Dec 2026; below). Later, the same engine's repository: immutable, verified, content-addressed versions; retention set by this app (for example latest, daily for a week, weekly for a month); a protected safety version before every restore; Drive, the Device Folder, or an "on this device" location; encryption by password. |
| Reminders inside the app | Only if calendar events and alarms prove not enough |
| Calendar views (week, month) | Calendar's library reconsidered when Care needs long-range planning |
| The one-line reader (+ bar) | Only once the app is fully functional, if ever |
| Reading everything else aloud, and voice | After testing with your mother. Exercise steps are heard from S.2c (§10) |
| The person switcher | When a device is shared |
| Your friend's old data | A one-off converter outside the core, only if he wants it |
| **Hindu calendar and fasting days** | A programme of its own, much later but certain. Below. |
| Print | — |

### Save and restore, by hand (built, package S.2b; owner, 22 Dec 2026)

Until automatic backups exist, a lost phone or a cleared browser would lose everything. So everyone in the family can keep a copy before they rely on the app. **Patients in the study do not get this file:** their export, taken at each visit, is their copy ([SECURITY §4](SECURITY.md)).

- **Save** writes one file with everything the app holds about the person, and hands it to the phone's share sheet, to keep where the family chooses. The app sends it nowhere. In Simple it is behind the For family door.
- **Restore** puts a file back, on the same phone or a new one: from the settings, at the first run, and where the browser has removed the data or it will not open. The whole file is checked before anything changes. It replaces what is there and never merges; where there are records already, it says so, asks, and keeps a copy to go back to ([DATA §2](DATA.md)).
- **It is not the study's export,** which is a spreadsheet for reading and restores nothing.
- **It is always encrypted** (owner, 22 Dec 2026; before, it was not to be). The app makes one code of 20 digits for the person, to write down, and shows it again behind the For family door. How, and what happens if it is lost, is in [SECURITY §4](SECURITY.md).

### The Hindu calendar and fasting days

Your mother keeps fasts across the Hindu calendar, not only Ekadashi.

- **What it would do:**
  - Work out her observances from:
    - the lunar day (tithi): Ekadashi, Purnima, Amavasya, Pradosh, Sankashti Chaturthi;
    - the weekday: for example a Monday fast;
    - the solar calendar: Sankranti;
    - festivals with fasts: Navratri, Maha Shivratri, Janmashtami, Karva Chauth;

    limited to those she keeps.
  - Switch that day's slot choices to fasting foods from plans written by family (for example sabudana, kuttu, singhara, fruit, sendha namak).
  - Show "आज एकादशी" (today is Ekadashi) on her screen, with tomorrow's fast shown the evening before.
- **How it plugs in:** an observance becomes one more kind of "when" for a plan item, worked out by a pure module. The sun and moon arithmetic can come from Ayana's astronomy code.
- **What it will need:**
  - which observances she keeps;
  - her tradition and region (whether months end at new moon or full moon, which rule decides an Ekadashi);
  - her town, since a tithi is reckoned at local sunrise;
  - what she eats on each kind of fast.
- **How it is checked:** computed dates are compared with a published panchang for her region before she relies on them.

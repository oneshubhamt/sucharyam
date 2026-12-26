# Data: what is stored, and how

Part of Sucharyam's plan; start at [MASTER_PLAN.md](MASTER_PLAN.md). The storage (§2) is built, and of the kinds those in the table of §1; foods, a person's own plan, the gym's sets and sync are not ([STATUS](STATUS.md)).

## 1. What is stored

Practice Director's kinds, with Ayana's three ideas.

| Kind | Examples | How it's kept |
|---|---|---|
| **Library** | nutrients, foods, dishes, supplements, exercises, poses, icons, ICMR-NIN tables, strength standards, plans written by family | Versioned files in the repo, shipped with the app; never in anyone's database. Each exercise keeps every version it has had, so a plan pinned to one keeps working ([PLAN §10](PLAN.md)) |
| **Records** | settings (one per key), the study setup, slots, plan items with repeat rules, own foods, dishes and exercises, targets the doctor sets, profile details, notes | Replaced in place |
| **Facts** | eaten, done, partly, not today (with pain), a session of a programme, a set logged, an activity, a measurement (a body measurement, weekly steps), a workout started or finished | Written once, corrected in place |
| **Worked out** | due, kept and not-today states; rotation; nutrient totals, coverage and averages; check findings; personal records; streaks; muscle volume; what leads Today | **Never stored** |

### The envelope

Every record and fact carries:

| Field | Holds |
|---|---|
| `id` | from `crypto.randomUUID()`; a setting's id is its key |
| `kind` | which kind it is |
| `v` | its format number |
| `at` | when it changed (records) or happened (facts) |
| `rev` | the version vector: for each device that changed it, that device's change counter at the time (§2, "Ready for the sync engine") |
| `day` | facts only: the day it counts on, for the day indexes |
| the kind's fields | its own data |

Dates and times are Temporal values (owner, 7 Dec 2026), stored as text: `at` is an instant in UTC to the millisecond (`2026-12-07T05:30:00.000Z`), `day` a calendar date (`2026-12-07`). Built in package 1.2: `source/domain/envelope.ts`, `kinds.ts` and `time.ts`.

### References and quantities

- A fact that keeps a plan item holds its **occurrence key** (`item:day:slot`).
- **What** it was is a **library or own-item id**, never free text, except an honest "something else" note.
- **Quantities are whole numbers** of a base unit, plus the home measure and count as written: `{ base: 300, unit: 'g', as: { measure: 'katori', count: 2 } }` (300 g, written as 2 katori). This is the one shape for every amount of food, the `Quantity` type below (owner, 7 Dec 2026); exercise is counted in sets (`did`, below). Which base units exist is decided with the foods, in phase 2.
- **Lifted and body weight in whole grams.**
- **Missing is stored as missing.**

### The table of kinds

Every kind is declared once in `domain/`, with its fields, its codec (checked on every read and write) and its format number. Data in a format this version can't read is left untouched and never written over. The app says to update.

The table is `KINDS` in `source/domain/kinds-table.ts` (how a kind is declared and read is `kinds.ts`). It started empty in package 1.2: each kind arrives with the package that brings it, and the write path is proven on kinds that exist only in tests. Settings are declared on their own (`settings.ts`), since they live in their own store. The person's name is a kind too (`profile`), a record in their own database, so that the device's list names nobody (package 1.9). A kind whose answers must not be told apart by length says what its longest is (`longest`).

**The kinds so far,** besides `profile` (packages S.1, S.2a and S.2b, each format 1). S.1 writes only the setup; the programme, sessions and measurements are first written in S.2a. The session gained the versions shown and how much was done on 22 Dec 2026 (owner), still format 1, since none had been written.

| Kind | Fields | Rules |
|---|---|---|
| `study-setup`, a record, one per person | `code`, `operationDay?`, `logs` | **The code** is capitals and digits in parts joined by hyphens (`TKR-012`), at most 12 characters, with one to six digits and at least one letter, and never one a spreadsheet would turn into a number or a date (`1E5`, `DEC-12`): a name has no digit and a phone, hospital or Aadhaar number has more, so those slips are refused. **The operation day** is there only if the programme is timed to it, within a year of today. **The logs** are the measures that are on. No name, and no field that could hold one |
| `programme`, a record, one per person | `plan`, `level`, `from` | Which plan of the library, at which version, the level the person is on (from 1) and its first day. Plans themselves are in `content/plans/`. What is due on a day is worked out (`source/core/programme.ts`). An exercise nobody has checked is shown with a line that says so, and words for bad pain that are not written yet say that (owner, 26 Dec 2026) |
| `session`, a fact, one for an occurrence | `occ`, `state`, `plan`, `exercise`, `did?`, `supervised?`, `pain?` | `state` is `done`, `partly` or `not-today`, never "missed". `plan` and `exercise` are each an id and a version: what was shown, so it can be looked up later. `did` is how much was done, when that was said: the sets, and what each held if known, in the exercise's own unit (repetitions, seconds, minutes or metres). Without it, `done` means the dose that version of the plan asks for, and `partly` some of it, how much unknown: the person chose "did some" because they could not recall the number of sets (owner, 22 Dec 2026). `supervised: true` only when it was, marked for all of a day's sessions behind the door, and kept when an answer is corrected; `pain` 0 to 2, the three faces, only when given |
| `copy-code`, a record, one per person (S.2b) | `code` | The 20 digits that open the person's saved copies, made at the first save, or anew if the record is damaged ([SECURITY §4](SECURITY.md)) |
| `reminders`, a record, one per person (S.2b) | the times that were last sent to the phone's calendar, and until when | Only so that the app can say that the calendar's reminders are out of date: the app cannot see the calendar. It counts only on the phone that sent them, since a saved copy may come back on another. When each should ring is worked out (`source/core/reminders.ts`) |
| `measurement`, a fact, one for a day, measure and site | `measure`, `value`, `site?`, `how` | One shape for every measure. `site` is an atlas structure and its side (`knee:left`). The measures are in `content/measures.ts` (`weekly-steps`, one for a week from Monday to Sunday, on the Sunday it ends; and `pain`, 0 to 10, one a day) with their unit, bounds and source; the codec checks only the form, so a measure a newer version adds is read without a new format |

**The setting `figure`** (package S.2a) is who shows the exercises: `female`, `male`, `female-older` or `male-older`. A database made before it reads as `female-older`.

What the setup changes on screen (doses shown, celebration calm, the door named for the physio) is worked out from it, never stored.

### Undo

The last command's inverse is held in memory for a few seconds (`RULES.undoSeconds`, eight, as in Practice Director; "Undo" at the foot of the screen). After that, the record itself can be edited. Undo checks that each entry is still as the command left it, so it never overwrites newer work, and it is a change like any other: the entries it restores get a new `rev`. Where there is only one of a thing (`onePer`: the study setup, the name, the programme, the session of an occurrence, a day's measurement), it is not brought back beside a newer one, which it would hide. An undo that could not be written, as on a full disk, can be tried again.

**The shapes planned for food** (phase 2), not built. The plan as it is built, with its repeats and doses, is `source/domain/plan.ts`; the session and the measurement are in the table above.

```ts
type Text     = { en: string; hi?: string; kn?: string };   // kn: Kannada (owner, 16 Dec 2026)
type Quantity = { base: number; unit: BaseUnit; as?: { measure: string; count: number } };
type Slot     = { id: string; name: Text; time?: string; kind: 'meal' | 'move' | 'other' };
type Choice   = { ref: string; amount: Quantity };
type Repeat =
  | { type: 'schedule'; every: 'day' | 'week' | 'month'; interval: number;
      weekdays?: number[]; count?: number; until?: string; except?: string[] }
  | { type: 'quota'; per: 'day' | 'week' | 'month'; times: number; until?: string };
type PlanItem = { slot: string; choices: Choice[]; repeat?: Repeat; from?: string; to?: string;
                  by: string; note?: Text };
type Fact     = { occ?: string; what?: string; other?: Text; amount?: Quantity;
                  state: 'done' | 'partly' | 'not-today'; pain?: 0 | 1 | 2 };
```

## 2. Storage: IndexedDB and localStorage

### IndexedDB, the main database

| Database | Stores | Holds |
|---|---|---|
| `sucharyam` (one per device) | `profiles`, `device` | Which people are here, each a random id and nothing else; in `device`, the device marker (this device's id), the active profile, whether the browser agreed to keep the data, and which people's records are kept, since when, because others took their place |
| `sucharyam~<profile id>` (one per person) | `records` | Records, the person's name among them. Index: kind |
| | `facts` | Facts. Indexes: kind; day; occurrence |
| | `settings` | One entry per setting |
| | `meta` | The library marker (whose database this is: the profile id), this device's change counter, and the person's key |

The **device id** takes Study Director's form, `inst_<type>_<browser>_<first use>_<random>` (for example `inst_iphone_safari_mj8w2k1c_3f9c2b1e`), so any device can be named ("iPhone · Safari") from its id alone. It is made once, in the upgrade that creates the device's database. A database's layout version is separate from its kinds' format numbers; both are in `contracts/format-ledger.ts`. Both databases are at layout 2, since package 1.9 changed what they hold; one of layout 1, from a test before then, is left as it is, and the app says it is an old one.

- **One write path:** a command reads and decrypts, decides, encrypts, and then makes all its writes in one transaction, which first checks that nothing has changed since it read. Whole or not at all, with every value checked by its kind's codec. If something had changed it runs once more, so a command keeps nothing outside itself ([SECURITY §3](SECURITY.md)). Screens never touch the database.
- **Tabs:** writes are serialised with Web Locks (`sucharyam` for the device's database, `sucharyam~<profile id>` for a person's), and other tabs are told of changes over `BroadcastChannel` (`sucharyam.changes`), so two tabs never interleave half a write. Where a browser has no Web Locks, each tab queues its own writes, and the check above catches another tab's. The lock is held until the write's storage-health marker and notice are out, so another tab's write cannot come between a commit and its marker.
- **Persistent storage** is requested (`navigator.storage.persist()`) at the first real save. It is asked once per device, no save waits for the answer (Firefox asks the person), and it is kept in the device's database. If refused, one plain line explains it, behind the door where there is one.
- **Durable writes:** every write asks for `durability: 'strict'` (as Revision Director does).
- **A change clock (epoch)** in `meta`, raised by one in every committed write. It is the basis for "this needs a backup" later (Study Director), and costs one integer now.
- **Creation:** a fresh database creates its stores, its `meta` and its default settings in the same upgrade transaction. Afterwards, a missing `meta` is corruption: start-up stops plainly rather than inventing replacements (Revision Director).
- **Nobody with data here is hidden or called cleared:** if the device's list is empty but a person the storage-health marker names has a database, a first run was cut off or the list alone was lost, and the next start puts them back on it. A first run left open in one tab opens the person made in another.
- **Bringing back a saved copy** (package S.2b; `source/app/bring-back.ts`): the whole file is checked, every entry by its kind's codec. Then the person is made anew, in a database of their own under a new random id: its stores, key and counter as it is created, then every entry, version stamps included, in one transaction; and only then does the device's list name them in place of the one before, in one transaction too. Stopped at any point, the phone has the old state or the new one. If someone else has come to the phone since the page opened, from another tab, nothing is put in their place, and the page opens as them. The new database counts its saves on from the highest number this phone has given, and a copy whose counters are beyond any real use (`savedCounterMax`) is refused as damaged, since nothing could be saved after it. The one before is **kept,** never deleted, and can be gone back to the same way. An unreadable entry is not in a copy, and the copy says how many were left out; one of a newer version refuses the making of the copy. *Not built:* removing what was kept, which waits until someone needs the room.
- **A database closed under the app** (another tab upgraded it, or the browser ended the connection) can neither save nor read, so the page starts again by itself. A change that was not saved is never left on the screen.
- **Layout version vs. format numbers:** the IndexedDB layout version and each kind's format number are separate. The release string is provenance, never a compatibility gate.

### Encrypted at rest (package 1.9; owner, 22 Dec 2026)

The shapes of §1 are what a command sees. Stored, each entry is this and nothing more:

| Store | An entry, as stored |
|---|---|
| `records` | `id`, `v`, `kind` (a code), `sealed` |
| `facts` | `id`, `v`, `kind`, `day`, `occ` (codes; `occ` only when there is one), `sealed` |
| `settings` | `id` (the setting's name), `v`, `sealed` |

`sealed` is the whole entry, encrypted, `rev` and `at` included. The codes are the same for the same kind, and for the same day or occurrence of one kind, so the indexes still find them, but say nothing without the person's key. A day's code is its own for each kind, so a kind on a day is one lookup, with no index of the two together. What is and is not protected is in [SECURITY §3](SECURITY.md).

### Ready for the sync engine (Study Director's new design)

Sync is later ([PLAN §14](PLAN.md)), but [Study Director's new engine](REFERENCES.md) expects some things in every app's stored data and write path. **Decided (owner, 7 Dec 2026): ready from day one.**

1. **Each kind declares its sync shape** in the table of kinds: key, fingerprint, shard (`hash`, `month` or `single`), conflict rule (`laterWins` or `review`), whether it keeps tombstones, and `immediate` or `settle` sending. This is metadata only, unused until sync.
2. **A change counter per device** (the change clock above becomes exactly this), raised once per committed save batch.
3. **A version vector `rev: { [deviceId]: counter }` on every record and fact,** from format 1. It costs a few bytes, and avoids a format change on real data later. This is not the dropped Ayana machinery: there is no merging, change history or compaction now, only the stamp the engine needs.
4. **The write path accepts observers that join its transaction** (the engine's `changes.record(tx, kind, key)`; it is told which entry changed, never what is in it), so a to-send list can be added later without touching any command.
5. **The storage-health marker becomes the engine's recovery marker:** data existed, the profile's library id, the device id, and the counter at the last good write.
6. **The profile id doubles as the library id** that a person's second device adopts when it joins.

Deletion records and the to-send list themselves come with sync. Until then, data lives on one device, so nothing can be missed.

### Data rules (from Study Director's data contracts)

1. **Unknown is not empty.** A failed or incomplete read never authorises deleting, cleaning or reporting "nothing there".
2. **Newer work is never overwritten.** Writes check the revision they read; stale completions and replays fail rather than clobber.
3. **Derived state comes only from complete inputs.** Totals, adherence and search are rebuilt from authoritative data, never patched from caches or screen state.
4. **Data this version cannot read is held, not changed.** It is kept out of reads and refused for writes, and the person is told once.
5. **Before sync or backups ship:** deletions must become explicit (a small deletion marker that travels), and destructive operations (clear, restore) must journal a rollback first. Neither is needed while data lives on one device only. **Save and restore by hand** (package S.2b; [PLAN §14](PLAN.md)) comes first: its restore replaces and never merges, so it needs the rollback, which is the database that was there, and not yet the deletion markers.

### localStorage: two small things, and never a record

**The owner's rule (23 Dec 2026):** `localStorage` is for emergencies; data belongs in IndexedDB. It holds two things, neither anyone's content:

| Use | Key | Holds |
|---|---|---|
| **Light or dark** | `sucharyam.theme` | One word, only if the person chose light or dark. The early boot script ([BUILD §2](BUILD.md)) reads it so that the page opens without a flash, which IndexedDB is too late for (owner, 23 Dec 2026). It is never the truth: every start writes it again from the person's settings, and a test fails if anything else reads it. |
| **Storage health** | `sucharyam.storage-health` | How many saves there have been here, for each person's random id, and this device's id; not when. It must sit outside IndexedDB: if that is later found empty while this says data existed, the app says plainly that the browser cleared it. A saved copy, if there is one, brings everything back ([PLAN §14](PLAN.md)); plans written by family come back from the app itself. |

If a copy of an unfinished save is ever kept here for emergencies, it is encrypted like the rest.

**Every place data lives is listed once** in a registry, and a test fails on any store or key used without being listed (`tests/storage-registry.test.ts`). The names, with the stores, indexes, channel and locks, are in `contracts/canonical-identities.ts`, which is the authority; every database, key, channel, lock and cache begins with `sucharyam`, the app's name (owner, 22 Dec 2026).

## 3. Where everything lives

| What | Where |
|---|---|
| App code and styles | Built files on Firebase, kept by the service worker for offline use in Cache Storage (`sucharyam.app-<fingerprint>`, one cache per version), never data ([BUILD §2](BUILD.md)) |
| Fonts | `woff2` files in the repo with their licences, served by us |
| Library content (nutrients, foods, dishes, exercises, plans, reference tables) | `content/` as typed TypeScript or JSON, validated by tests, built into files loaded per screen, cached offline |
| The figure's renderer and player ([PLAN §10](PLAN.md)) | `source/ui/art/figure/` |
| The figure's people and finished movements; the movements as written | `content/figure/`, `content/movements/` |
| Personal data | IndexedDB per person |
| Personal-use data packs (phase 3, optional) | IndexedDB `packs` store per person, imported from a file kept privately (since 16 Dec 2026 it may live in this private repository, in a folder the build never reads); never bundled into the public app ([NUTRITION §2](NUTRITION.md)) |
| Light or dark for the first paint; storage health | `localStorage` |
| Nothing | CDNs |

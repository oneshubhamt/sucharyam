# The Hindi and Kannada words

How every Hindi and Kannada line in the app is written, tested and changed (owner, 22 Dec 2026).

**The rule.** When a Hindi or Kannada line is added or edited, or the English it stands for changes, it goes through the blind review below before it is pushed. `npm run check` fails until it has: `tests/word-review.test.ts` compares every line with `contracts/word-reviews.json`, the record of the exact wording that was reviewed. The record is written only for a review that was really done; it is never written to turn the check green.

**What it is for.** Correct, right for the place and the reader, simple, and pleasant to say aloud. The test of a line: would the person who reads it say it, or understand it at once?

- **Hindi:** a woman of 60 to 70 who reads only Hindi and struggles with technology; patients over 60 before a knee operation.
- **Kannada:** patients over 60 in Udupi, many of whom speak Tulu or Konkani at home and read Kannada from school and newspapers.
- **Both:** their grown-up children, and the physiotherapist.

## Three rounds

| Round | Who | What it can settle | Recorded as |
|---|---|---|---|
| 1. Blind | Independent AI reviewers | Finds and repairs most faults. It does not approve the words: reviewers of one kind can share a blind spot | `blind` |
| 2. Reader | A native reader the owner arranges | Whether it is right | `reader` |
| 3. Listeners | Three to five people over 60 who speak the language, on the real screens | Whether it is understood | `listeners` |

Round 1 is the gate. Rounds 2 and 3 wait on people, so they do not hold up the building, but **no patient, and not the owner's mother, is given the app in Hindi or Kannada before round 2 of that language** ([RESEARCH §2](RESEARCH.md)). An edit sends a line back through every round. `npm run words` says what each language still needs.

## Round 1, step by step

The owner's rule is the go-ahead to use separate agents for this. **Every line changed at once is reviewed at once;** the whole list is done again only when the owner asks.

1. **Prepare:** `npm run words -- packet hi` (or `kn`; add `all` for the whole list) writes three packets into folders of their own under `.tmp/words/`. A new family of lines first needs its place and reader written in `tools/word-review.ts`; a test asks for it.
2. **Write blind.** Three writers, one of them a different model, each get only the `brief` packet (the English, where it shows, who reads it) and write their own line for each. They never see ours.
3. **Read back blind.** One reader gets only the `bare` packet (our lines, numbered) and says in English what each plainly means, what pressing it would do, and any second reading. Every mismatch with what was meant is a fault.
4. **Attack.** One critic gets the `full` packet and tries to prove each line wrong: meaning, bookish or stiff words, phrasing carried over from English or Hindi, grammar and spelling, an embarrassing or frightening second reading, coldness or blame, the wrong word for its place, one idea under two words. A needless change counts as a fault too.
5. **Judge blind.** Where versions differ, two judges, one of them a different model, get them shuffled and unlabelled and choose. About one line in ten also carries a **planted fault**, made as set out below. A judge who misses more than one planted fault in five is not trusted, and another is asked.
6. **Decide.** The session chooses each line from the evidence. Ours stays unless another is clearly better. One idea keeps one word across the list. The owner's word settles any line: सरल, the Simple presentation's name, is the owner's choice over the reviewers' आसान, so later reviews leave it.
7. **Read the result back** (step 3 again, for the changed lines, by a new reader who also reads the whole list as one voice) and repair what is found.
8. **Look** at the changed lines on the real screens at 390 px, in Simple at its text size: nothing cut, wrapped badly or misplaced.
9. **Record:** `npm run words -- record hi blind 2026-12-22`, and in [HISTORY](HISTORY.md) what changed and what the reviewers could not agree on. Those lines go first to the native reader.

**A small edit takes a smaller review.** For up to about five lines, four agents: two blind writers, one of them a different model, one blind reader-back, and one judge, who is also the critic and gets at least two planted faults. It is never the author of the line alone.

### Planted faults

They must be hard enough to tell a good judge from a careless one. In the first run every judge caught all twelve, because most were plain: a meaning reversed, a wrong gender, an official word.

- **At least half are subtle:** a line that is good by itself but wrong for its place or reader; a shade of meaning lost ("only the coming year" for "a year either way"); a second reading heard only when the line stands alone on a button; a faint reproach; a word that breaks the one-idea-one-word rule; one wrong case ending, nukta or joined letter.
- **The rest are plain,** to catch a judge who is not reading.
- Faults the reviews have really found are the best source ("The first full run", below).
- Each is written before judging, with what is wrong with it, and is truly a fault, not a matter of taste.
- Plain and subtle catches are counted apart, and HISTORY gives both. The one-in-five limit is on all of them together. If every judge catches every subtle one, the next review's are made harder.

### Models and effort

Set these when starting the agents (owner, 22 Dec 2026); left alone, an agent takes the session's own effort or its model's.

| Role | Model | Effort |
|---|---|---|
| Blind writers | The session's; one writer a different model | medium |
| Blind reader-back (step 3) | The session's | medium |
| Critic | The session's | high |
| Judges | The session's; one judge a different model | high |
| Last reader (step 7) | The session's | high |

A different model here is still a near relative, so agreement among the reviewers is weaker evidence than it looks: in the first run all of them chose आसान, and the owner chose सरल. More agents or more effort do not cure that; rounds 2 and 3 do.

Reviewers are told to open nothing but their own folder, and their packets hold no names, nor anything about the family or the patients beyond the two descriptions above. **The blindness has a limit:** an agent starts with this repository's instructions in view, so it knows what kind of app this is; what it does not see is our wording, or whose version is whose.

**What a reviewer is told, every time:** who reads the language and where; everyday words people say aloud, English ones included where people really use them; the respectful form; nothing that assumes a man or a woman; plain, short, never blaming, no exclamation marks; one idea, one word; the word limits; and that a change for taste alone is a fault.

**Tests do not quote a Hindi or Kannada line;** they read it from the word list, so rewording never breaks them. The development gallery's sample words (`source/ui/kit/gallery.ts`) never reach the app and are not reviewed.

## Round 2, the native reader

Asked "is this fine?", a kind person says yes. So the reader is asked to:

- read each line aloud, and say in their own words what it means;
- say how they would tell their own mother the same thing;
- choose between two versions, unlabelled, wherever round 1 disagreed.

## Round 3, listeners

Three to five people over 60, one at a time, with the app on a phone. Point at a line: "What does this say?" Then: "You have finished the exercise. What would you press?" Never explain first. Two people stumbling on the same line is enough to change it. For patients of the study, the owner's sister settles first whether her ethics committee must approve this.

## The first full run (22 Dec 2026)

All 114 lines in each language. 71 Hindi and 68 Kannada lines changed. The Hindi had been through a lighter review on 13 Dec (one reviewer), and lines added since had not. All four judges caught all 12 planted faults, and the last readers, reading blind, understood every line as meant.

What it found that one careful writer had not: अध्ययन की तैयारी and ಅಧ್ಯಯನದ ಸಿದ್ಧತೆ ("study setup") read as preparing for an exam; ತಿಳಿ ("light") reads as "know!"; "within a year" allowed only the year ahead, though the app accepts a past date too; "hospital number" was heard as the hospital's phone number, which defeats the privacy warning; लिफ़्ट is an elevator; and marks for "still to come" sounded overdue.

**A second round the same day (owner: settle the words now, and let the readers' corrections come later)** took the lines the judges had split on or a last reader had doubted, 24 Hindi and 28 Kannada, past two fresh judges a language, at high effort, with seven planted faults each, five of them subtle. Plain faults caught: 8 of 8. Subtle: 19 of 20 (one Hindi judge passed over "steps taken" in place of steps walked). It changed 4 Hindi and 8 Kannada lines, read back blind without a fault. In all, 73 Hindi and 69 Kannada lines now differ from before the first run.

**The run for the day of exercises (23 Dec 2026):** 123 lines in each language, the names, descriptions and steps of eleven exercises among them. Both judges of each language caught all 12 planted faults, most of them subtle (the wrong side, direction, tense or part), and chose none. They agreed on 57 of the 97 Hindi lines that had more than one version, and on 85 of 100 in Kannada; the session settled the rest. The last readers understood every line as meant. The writers also found faults in the English: "the other knee" and "a hand's length" could be taken two ways, and both were put right there first. In Hindi सीधा पैर also means "the right leg", so the straight leg is said another way.

**The run for the seven new exercises (24 Dec 2026):** 44 lines in each language: the names, descriptions and steps of seven exercises, the minutes of a walk, and two lines of the setup. The first round found serious faults in our own drafts: in Kannada "the next knee" for the front knee, "in front of the chair" for forward on it, and "take off the clothes" for taking the cloth away; in Hindi a bare "bend" that didn't say where. Thirteen English lines were unclear too and were rewritten first. All four judges caught all seven planted faults. One judge counted the Hindi descriptions wrong for being written as "doing", not "someone does"; that is the form every description in the app has, so it stays, for the native reader to say. The last Hindi reader found that the chair was to be put behind only after the hands were on the counter: the chair now comes first, in all three languages. That reader's two smaller repairs were taken as proposed and not read again by another. Left open: चिकना कपड़ा ("smooth cloth") can also mean a greasy one.

**The run for files and reminders (26 Dec 2026):** 74 Hindi and 77 Kannada lines, 56 of them new; the rest name the app or were reworded. Hindi: one serious fault and nine small ones; Kannada: fourteen small ones, where one thing had two words (a copy, to bring back, to delete). Both judges of each language caught every planted fault, eight in Hindi and seven in Kannada, five of them subtle in each. The last readers found four and seven small faults, repaired as proposed. One line was written after that (`copy.unreadable`) and went through the small review with two Kannada lines repaired last; each judge caught all of the planted faults, two and three, and kept ours. That reviewer still doubts one thing: "remove the study details" does not say *from this phone*.

**The run for the pain question and scale (26 Dec 2026):** three lines in each language, by the small review: two writers, a reader-back, and a judge who was also the critic. Each judge caught all three planted faults ("slight" for moderate, "more than before" for the worst, "how often" or "how long" for how much). The Hindi stayed as drafted. In Kannada our question had an ending set apart from its digit, which is a spelling fault, and our end of the scale did not say "possible"; both were replaced by a reviewer's line. If a voice ever reads the question, it must say ಸೊನ್ನೆಯಿಂದ for 0ಯಿಂದ.

**The run for the last eleven exercises of set A (26 Dec 2026):** 52 lines in Hindi and 51 in Kannada. Here each reviewer took both languages, one after the other. The reader and the critic found real faults in our drafts: in Hindi "without being pulled by the railing", a heel lifted "from behind", "sit down" for "do it sitting"; in Kannada two names that read as massaging the knee and the heel by hand, and "a little tight is enough" for a firm squeeze. Six English lines were unclear and were put right. Both judges caught all seven planted faults in each language, five of them subtle. They chose the same version for 19 of 27 Hindi pairs and 18 of 21 Kannada ones; the session settled the rest. The last reader understood every line as meant and found four small faults: three repaired as proposed, the fourth is below.

**Where the reviewers did not agree, for the native reader first:**

| Line | Kept | Also proposed |
|---|---|---|
| `simple.not-today` | ಇದು ಇವತ್ತು ಬೇಡ | ಇವತ್ತು ಆಗುವುದಿಲ್ಲ |
| `undo.button` | पहले जैसा करें; ಮೊದಲಿನಂತೆ ಮಾಡಿ | Beside an exercise, could it be heard as "do it again, as before"? |
| the study | ಸಂಶೋಧನೆ; रिसर्च | ಅಧ್ಯಯನ |
| `simple.study-door` | ಫಿಸಿಯೋ ಅವರಿಗೆ; फ़िज़ियो के लिए | ಫಿಸಿಯೋಥೆರಪಿಸ್ಟ್ ಅವರಿಗೆ; फ़िज़ियोथेरेपिस्ट के लिए |
| `simple.door.back` | वापस मेरा दिन दिखाएँ | वापस मेरे दिन पर |
| `place.food` | ಆಹಾರ | ಊಟ |
| `place.more` | ಇತರೆ | ಇತರ |
| `start.choose` | ನಿಮ್ಮ ಹೆಸರು ಆರಿಸಿ | Sucharyam ಬಳಸುತ್ತಿರುವವರು ಯಾರು? |
| `export.check` | ಪರಿಶೀಲನೆಯ ನಂಬರ್ | ತಾಳೆ ನೋಡುವ ನಂಬರ್ |
| `setup.remove` | ಸಂಶೋಧನೆಯ ವಿವರಗಳನ್ನು ತೆಗೆದುಹಾಕಿ | Could it be heard as leaving the study? |
| `export.no-key`, `reminders.google`, `reminders.line`; `copy.not-opened`, `copy.enter.line`, `start.again.line` | the first three in Kannada, the others in Hindi, as they stand | The judges chose differently |
| `simple.day.listen` | ಮಾಡುವ ವಿಧಾನ ಕೇಳಿ | Beside the loudspeaker, is ಕೇಳಿ "listen" or "ask"? `simple.teaching.listen` says ಆಲಿಸಿ, which can only be "listen" but is stiffer: which one for both? |
| `simple.pain.worst`, under 10 on the pain scale | सबसे ज़्यादा दर्द; ಆಗಬಹುದಾದ ಅತಿ ಹೆಚ್ಚು ನೋವು | सबसे ज़्यादा संभव दर्द ("possible" said outright, but it can be heard as "most likely"); ಅತಿ ಹೆಚ್ಚು ನೋವು. Ask what 10 means to them |
| `day.pain.ask` | 0 से 10 के बीच बताएँ, आज आपको कितना दर्द है? | आज आपको कितना दर्द है, 0 से 10 के बीच? (the judge found both equally good) |
| `library.stretch` | स्ट्रेचिंग | खिंचाव, as in the names of the two stretches; alone, could it be heard as a strain? |
| `library.cardio` | साँस और दिल की कसरत; ಹೃದಯಕ್ಕೆ ವ್ಯಾಯಾಮ | Could it be heard as exercise for heart patients? |
| the buttocks | ಪೃಷ್ಠ | A word from newspapers; the everyday ones are coarse. What would a physiotherapist in Udupi say? |
| the buttocks and the hips | कूल्हे for both | Is it plain in "Buttock squeeze" that the seat is meant? |
| a dizzy spell | चक्कर आए तो कसरत रोक दें | चक्कर आए तो रुक जाएँ |
| light, dark | ಬಿಳಿ, ಕಪ್ಪು | ತಿಳಿ ಬಣ್ಣ, ಗಾಢ ಬಣ್ಣ |

## Exercises (from package S.2c)

The names, steps, doses and precautions of exercises go through the same rounds (`npm run words` lists them by their English, one translation for each English line), with one addition: the back-reading of every instruction is checked by the owner's sister ([LEDGER](LEDGER.md), item 36), because a misunderstood instruction can hurt someone.

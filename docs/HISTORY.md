# How the building went

Each package's notes as they were written when it was done, newest first, moved here from [STATUS.md](STATUS.md) on 22 Dec 2026 so that STATUS says only where things stand now. A record, not instructions: where a note and a current document differ, the document is right. New notes are added at the top, one per package. "§1" to "§3" in a note mean STATUS's own sections.

## The notes

**The first list from the owner's sister, noted (29 Dec 2026; the owner: "dont make anything yet, just note"),** on `working`. Her message, a handout on doses and her part-finished sheet of 28 studies were read whole and set beside the app and the 216 exercises: [from-her](exercise-research/from-her-2026-12-29.md). No exercise, plan or code was touched. The sheet's 190 rows were matched to the list by the session alone; nobody has gone over that.

**The man's shoulders and hand, and the first clothed arm (2 Jan 2027; the owner),** saved as they stand; nothing of it in the app.
- *Shoulders:* his 33 cm were mostly posture. The woman's maker measured it against a CT study of standing men, the arm's first maker moved blade, collar bone and arm, and mended what hangs on them. The blade is turned in 29 degrees, the published mean, where the proposal had 32.
- *Wrist and hand:* gone over by a second maker, 59 parts put right and 26 made. They also did the examining, so a stranger still has to.
- *The older woman's arm:* three rounds. The session sent back the closed hand; a stranger who saw only pictures then found the raised shoulder "dislocated", a hold on a rail that was a hook, and no bones in elbow, wrist and knuckles: all taken up. Not taken: the thumb's edge cannot be seen straight from behind a fist, and a wrist on the hip cannot be quite straight.
- *Learned:* four agents at once used up the owner's five-hour limit in little over an hour; since then two at a time.

**Every arm within what a real one does (2 Jan 2027; the owner, from our own list of faults),** on `working`. All thirty-eight exercises, all four people.
- *The root:* the elbow's place was written by hand for each exercise, and the forearm was turned before the elbow was swung, so what was too much went into the wrist: hands twisted on their forearms by up to 78 degrees, bent sideways by up to 67. Now the tool puts the elbow, and the way the fingers point, where shoulder, forearm and wrist are easiest (`tools/figure/ease.ts`); no movement says where its elbow goes. At the worst now: twist 0, sideways 22, forearm 72, wrist back 49.
- *Held by* `tests/exercises.test.ts` (every arm, all through), `ease.test.ts` and a stricter `wristFaults`. The limits are in `content/joints.ts`, closer than before, each with its source; some were read only as abstracts. No physiotherapist has set or checked them.
- *Looks different:* everything at a counter or a table, the calf stretch, lying on the side, the straps, and face down, where the arms now lie bent up beside the pillow.
- *Agents:* one made it; one wrote down how arms and hands move and hold, with 36 sources, for the new arms (SPEC.md, to be saved with them). The session looked at every exercise whose picture changed. What is still not right is in [FAULTS](FAULTS.md).

**Arms and hands begun, then all of it paused (27 Dec 2026; the owner, to save usage),** on `working`. Nothing in the app changed.
- *Finished before the pause:* the foot and the trunk, put right after their examiners; a first whole woman; the pelvic floor's sling in both. Each by its maker's own checks only.
- *Agents:* the foot's, the trunk's and the woman's makers went on; four new ones (the exercises' arms; how arms move; the clothed arm; the anatomical arm) were stopped after 5 to 10 minutes. What they left was looked through for anything odd, not judged. Where each stopped: `arms/RESUME.md` in `docs/figure-trial/arms.tar.gz`.

**Everything behind the figure and the exercises saved in the repository (27 Dec 2026; the owner: "so we can replicate, refine these in another session").** Until now the scripts were here, but much of what they read was not, and their paths pointed at one machine.

- *The people:* `people.tar.gz` holds one script and all it reads. Every step was run again from it, first from two files that were given, and later the same day from nothing but MakeHuman's bare body and the man's muscles; the result is the app's eight files (four bodies, four faces) to the last byte.
- *The anatomy:* the joined library, 1,138 shapes, in one file of 30 MB; the brief, the kit and the regions' work so far, **unfinished and unchecked**, to be saved anew as it goes on.
- *The exercises* were in the repository already, with their movements, sources, pictures and tools, but two records were not: the 31 leaflets read before they were chosen, and the research. They are in [exercise-research/](exercise-research/evidence.md).
- *A record for the ethics committee* (the owner, the same day): [PROVENANCE](PROVENANCE.md), with the makers' notes and the examiners' reports as pages in `anatomy-record/`. Its claims were held against the notes before it was saved; one was wrong (27 published points for the glow, where there are 11) and is right now.
- *For a person to work on, not only AI* (the owner, the same day): the four people as a Blender file, and scripts that take them and the man's parts into Blender and back, tried both ways ([blender/](figure-trial/blender/README.md)). The rest was put off by the owner to save usage; it is in [STATUS](STATUS.md), "Now".
- *The documents read through again* (the owner: "in consonance, well mapped, consolidated"). All the live ones whole. Put right: the anatomy's new state and the day's decisions stood in no plan page, and four pages still said that the anatomical man waits; ANATOMY is rewritten to what holds now; PROVENANCE's name had been promised to something else in two places; Open Knee is no longer needed, so its question left the ledger. No sprawl found that was worth moving.
- *Left out on purpose:* the 340 MB of downloads all this began from (their addresses and checksums are in [figure-trial/](figure-trial/README.md)), the papers and web pages that were read, and trials that were given up.
- *A slip, put right:* the first run of the old scripts wrote an earlier step's people into the working folder. `git status` showed it, nothing had been committed, and `make.sh` writes only in its own folder.

**The rest of the knee: straps, a band, and lying face down (27 Dec 2026; the owner),** on `working`. Five exercises of set C, and with them all nine for the knee and after a knee replacement: the heel slide with a strap; the back-of-thigh stretch with a strap; the front-of-thigh stretch, lying on the side, with a strap; standing knee straightening with a band; knee straightening, lying face down. In English, each marked as not checked, none in the study's plan.

- *A second agent attacked them as a strict physiotherapist,* and nearly all of it was taken. The front-of-thigh stretch had been drafted standing on one leg, as it is mostly taught: it is done on the side now, by two hospitals' leaflets, and the strap in that position is ours. The loop of the band goes on and comes off sitting. Nobody is told to kneel to lie face down. A time of 5 to 30 minutes face down came from a list for the front cruciate ligament: the entry now says that no source gives one for older people. The sources it sent were opened again before they were named.
- *Two fresh judges, one after the other, saw only pictures.* The first knew all five, and found an arrow beside the wrong leg, another that asked for the wrong movement, and lying on the side that read as lying on the front; what each taught is in FIGURE §4. The second found the elbow still too near the neck in the side stretch: the start is now more bent, so that the arm pulls less far, and it stays by the ribs. That last redrawing was looked at by the session alone. *Turned down or left:* the knee of the back foot gives a little with the band's knee, since both feet stay down; someone face down is still seen with the face half in the pillow, for a neck turns 60 degrees and no more; on a phone the nearer picture of the band covers the hands on the table, as it does in heel raises; the glow behind the thigh stops above the knee, which is the muscles' map on the four people; the green arrow is pale on the green bed, as in every exercise there.
- *New in the figure:* a strap and a band, one strip with two looks (owner, asked 27 Dec), whose places go with the leg or the hand that holds them, drawn as bones are (`core/motion/strap.ts`, `tools/figure/strap.ts`); a hand that pulls on it; a table to tie it to; lying on the front; a wider bed. The check sees a strap that goes through something, a strap that gives, and a band that hangs loose. The thirty-three earlier movements came out the same to the last byte.
- *A journey that tapped too early:* on a slow machine at GitHub (tests with no figure in them took up to nine times as long) the tap on an exercise in the list came while the page still passed taps over, and its second try ran out of time. Every journey that waits for a screen now waits until it answers taps (`screen` in `phone.ts`).
- *On a phone too slow for the moving figure, its place shrank to half as the still pictures took over,* and what stood below moved under the finger. GitHub's busy machine was slow enough to show it (257 px, then 125). The still pictures stand in the place the figure had now, and a test holds it.
- *Beyond exercises and pictures:* "table" and "strap" among the things an exercise can need, shown to the physiotherapist.

**The documents consolidated (26 Dec 2026; the owner: "consolidate and bring the docs in consonance"),** on `working`. All were read whole: the central ones by the session, the rest by four agents that had not written them, each against the code or the exercises, line by line. They sent about a hundred findings, each with its evidence; most were taken. A fifth then read the whole change for what it had lost or got wrong: seventeen points, all put right, a loosened safety line on the low step-up first among them. What it came to:

- **Contradictions settled by the newest word:** a plan may hold an unchecked exercise (PLAN still said "only checked versions"); a speech service reads the steps (RESEARCH still asked who would record them); the save file, the door's name, the build order. Things told as built that are not now say so: the stiffer knee, a hold counted down on the picture, the button of Copy diagnostics, the mother's Cheer, the app noticing when a level is done.
- **Twenty-six rows of DECISIONS had been reversed or changed without a mark,** though the page said reversals were marked. Each now says so.
- **One home for each fact:** what a finished package brought is one line in STATUS; the reviews of words, and their counts, are in "The word reviews" below; how each of the 26 exercises is done is in the app's entries, and the prehab draft keeps the doses, the research and the questions; the gym tracker is described once. From about 85,800 words to 77,700, and what a session must read is shorter by more.
- **Faults in the exercises, found on the way:** sit to stand's account said "a chair without arms" and two seconds up, where the figure has arm rests and takes about five, and leaned 3 degrees past its own range; no test looked at the lean of the body or at an elbow, and one does now. Cautions that only the draft had are in the entries: a physiotherapist sees the low step-up done safely before anyone does it at home, the stick goes in the hand opposite the sorer knee, something sweet is carried on insulin, and six more. The steps patients read were not touched; those that lack a danger are listed in STATUS.
- **Weight shift left set C's list,** since set A has it: 216 exercises, not 217.
- **A journey that asked too early** (`journeys.test.ts`, the app starting again by itself): it read what start-up had found before the page had said it, and failed once in Safari's engine on GitHub. It waits for that now.
- **A test that failed each night in India** from midnight to four (`files.test.ts`, the reminders): it counted by the calendar's day, the app by its own, which runs until 04:00. It asks for the app's day now.
- **The page the owner's sister answers on** had eighteen exercises, called eleven of the others "not drawn yet", and still asked for the pain wording she had given. It has all thirty-three with their pictures, says which to look at first, and asks only what is open.
- **A warning in Safari's engine on the list of exercises,** once in three languages on GitHub: a small picture began to watch its size whenever its data came, which can be while the browser is telling sizes. Shown on a bare page in the same engine, with the same words. It begins on the next frame now (`watchSize`), for the moving figure too, and a test holds it.
- *Turned down:* cutting the "Built" lists inside this page's old notes. It is a record, and nobody reads it through.

**A rule book for exercises (26 Dec 2026; the owner),** [EXERCISE_RULES](EXERCISE_RULES.md), beside the figure's: whose word counts, the rules, the steps that come back, what physiotherapists have said, and what went wrong. Its first entries are what the two reviews of today found. It stands in layers, from first principles to what one exercise alone needs, and says when a rule may be left. **What to read for which work** is now one table in AGENTS.md (the documents had grown to 85,000 words, with nothing that said which to read), and the folders of the exercises, the movements and the figure's tools bring their rule books in by themselves. A test holds every link and every section named.

**Four knee exercises of set C (26 Dec 2026; the owner),** on `working`: a partial wall sit; a step-down with the heel tapping to the side; a sitting knee bend helped by the other leg (after a knee replacement); sit to stand on one leg. In English, each marked as not checked, none in the study's plan. From now on batches are of a size a session finishes (owner).

- *A second agent attacked them as a strict physiotherapist:* 31 findings, all but a few words of them taken. The four that mattered most: warnings the patient never saw, because they stood only in the physiotherapist's part (a slippery floor, an ordinary stair being too high, nothing to hold once up on one leg); and a figure that stood up on one leg with its arms held out while the words said to push on the arm rests. Six source lines said more, or other, than the source does; one said "a week" for "a day".
- *A fresh judge saw only pictures:* three of four had to be filmed from another side. Seen again after the redrawing, none had a fault that must be mended, but the one-leg stand was then redrawn once more, for the hands, and looked at again. *Left as it is:* the hands closed round the sloping ends of the arm rests, which the judge would lay flat; they are the same as in sit to stand with the hands.
- *New in the figure:* a wall behind the back to slide down; a step under one foot alone, with its rail beside; one ankle crossed before the other and pushing it; balance asked over the foot that stands. The twenty-nine earlier movements came out the same to the last byte.
- *The list of exercises draws its small pictures as they come near the screen* (`pictureOf`). It drew them all at once: with 33 that held a slow machine up for over ten seconds, and GitHub's run failed on it. It would have held up a slow phone too.

**The pain screen, drawn again (26 Dec 2026; owner: "quite ugly"),** on `working`. The question is now the size of a sentence, two lines on a phone and not four; the band is smooth, in a card of its own, with small marks under it; and the number picked shows in a tag that points to its place, instead of a large number above and a ball over the band. No words changed. Looked at from 320 to 1440 px, light and dark, in the three languages. Not tried by a patient, nor on a real phone. With it, a browser journey that fails now says in the log what its pages reported and showed (`tests/browser/pages.ts`): on `5d587c2` GitHub's Safari run timed out once on the text size in Settings, which the runs before had passed, and the log could not say why. 220 tries in Chromium, slowed and with fonts arriving late, did not show it again. The cause is not known.

**Her pain question and scale (26 Dec 2026; the owner's sister, by the owner),** on `working`. She sent the printed scale and the question. The app now asks it in her words, over a band from pale to dark grey with "Moderate pain" under 5 and "Worst possible pain" under 10 ([RESEARCH](RESEARCH.md) §2, 13); it is answered as before, picked and then saved. The band is the same in light and dark. Three new or changed lines in Hindi and Kannada went through the small blind review ([LANGUAGE](LANGUAGE.md)). Looked at from 320 to 1440 px, light and dark, in the three languages. Not tried by a patient, nor on a real phone. A size name that did not exist had silently kept the words under the line from shrinking on narrow phones; a test now asks that every name the stylesheets use has a value.

**Set A is drawn whole (26 Dec 2026; the owner),** on `working`. The first batch of the exercises still to be drawn: heel on a roll, buttock squeeze, heel press, lying leg slide, arm push-up in a chair, small knee bend, side leg lift, leg back and heel lift behind (standing), low step-up, belly breathing. With them all 26 exercises of set A are in the app, in three languages, each marked as not checked. **None was added to the study's plan:** that is the owner's sister's to decide.

- *Drafted from named sources,* about fifty, each opened: NHS hospitals, the NIH, Versus Arthritis, the AAOS, Otago, and trials read whole or in their abstracts. They stand once in `content/exercises/sources.ts`; each exercise says what each gave it, and under "No source found" what is ours.
- *A second agent attacked the drafts as a strict physiotherapist* and opened the sources again. About forty points, nearly all taken. The worst: for pain under the kneecap we had said to go back to sit to stand, which bends the knee far more (also in the prehab draft, now corrected); the push-up in a chair was drawn as half a standing up; "low" said nothing of how low a step, when the one step with a rail at home is a stair; no step told to take the cloth away. Five source lines claimed more than the source says. *Turned down:* a line in every exercise on when to stop, and which leg first, since the owner's sister has both questions already (LEDGER 9 and 31).
- *Two fresh judges, one after the other, saw only pictures.* The first could not recognize the buttock squeeze and took the leg back for a step; the second found the hand left behind on the rail. What each taught is in FIGURE §4. *Left as it is:* the glow at the side of the hip sits high, by the shirt's hem, in every exercise that lights it, and the thigh's stops above the knee: that is the muscles' map on the four people, not these exercises.
- *New in the figure:* a towel under the heel; low arm rests; a step with a rail, both feet stepping on and off it (`tools/figure/stand.ts`) and a hand that slides along; a hand on one's own belly or chest; a belly that rises with the breath, worked out as it plays from one number a moment. All eighteen earlier movements came out the same to the last byte.
- *Beyond exercises and pictures:* a sixth heading in the list, "Breathing", since every drawn exercise must be found there and this one is in none of the five components; the diaphragm among the muscles, which no body lights.
- *One step, one wording:* "Pull the toes up", "Hold for 5" and "Lower it slowly" are now said as their longer or shorter twins everywhere. The heel slide too now tells to take the cloth away.
- *Hindi and Kannada:* 52 and 51 lines, the full blind review ([LANGUAGE](LANGUAGE.md)).

**Whole at every seam (26 Dec 2026; the owner),** on `working`. The owner saw a foot apart from its leg in two exercises. The skin under the clothes ended just inside them, so a gap showed at the ankles whenever the figure was turned or came near, for all four people, and small ones at sleeves, collars and under the jaw. The skin now goes up to 23 cm into the trouser legs and down into the collar, and ends against the cloth; sleeves and trouser legs are closed inside; the slits are filled. A shortened trouser leg has a whole outline. A new check, `tools/figure/openings.ts`, looks at every place where skin ends, in all 18 exercises and all four people, at every `npm run check`: it finds 53 to 101 such places on each of the bodies as they were, and none now. Each person's file is about 2.5 % larger. The tool is `seams/` in the trial's `clothed.tar.gz`. [FIGURE](FIGURE.md) §3 and §4 have the rule.

- *The tap-speed test takes the middle of seven tries, not three.* It failed once on GitHub, at 104 ms of 100, on the first opening of a tab. The code before and after was equally quick (57 to 69 ms, 14 tries each, twice); the limit is unchanged.

**New faces (26 Dec 2026; the owner's choice),** on `working`. The owner and the owner's sister did not like the first ones. Two agents each designed all four people anew, one with very few marks and one warmer and more natural; a critic who saw only pictures preferred the second, which was then put right on nine points, and the owner chose it. Heads, faces, ears and hair are new; the bodies, clothes, joints and the glow are as they were.

- *The older man has a moustache,* which the owner has not spoken of; without it only his face's picture changes ([figure-trial](figure-trial/README.md)).
- *The movements and still pictures are made again,* since a resting head lies by its hair.
- *Size:* a person's shape is about 11 % larger, and the picture of the face twice as large, 37 to 42 kB.
- *Still weak:* in dark mode a face seen exactly from the side is hard to read; from behind, the bun has no outline of its own. Not seen on a phone.

**Pages about the operation, still empty (26 Dec 2026; the owner),** on `working`. The fourth step of what is left of S.2c.

- *Where:* "About the operation", below the exercises in My day, before the programme begins and after it ends too. It lists the topics, each a short page, and from each the next is one tap away.
- *What:* the three topics of the November design of the owner's sister ([RESEARCH §4](RESEARCH.md)). None is written: each page says so, and `npm run stage` lists them. They belong to the plan (`teaching` in `source/domain/plan.ts`), so a plan without any shows no row. Nothing is stored about who read what.
- *Heard as the steps are:* a written page has the same loudspeaker beside its heading, once every paragraph has its sound; `npm run sounds` counts them with the steps. Tried with stand-in text and tones, which are not kept.
- *Words:* six in each language, through the small review with a judge for each language. Both caught all six planted faults. The Hindi stood; in Kannada "hear this page" was changed to the writers' ಆಲಿಸಿ, and read back without a fault.

**Two ways a tap could be lost (26 Dec 2026; session),** on `working`, found because one of GitHub's runs failed.

- *Between the finger and the tap:* the app draws nothing anew while something is pressed, but it took the finger's lift for the end of the press. On a busy phone the tap itself comes later, and a button drawn anew in between never got it. It now waits for the tap (`tapAfterLiftMs`).
- *Under the finger:* while a figure was being fetched its place shrank, and all below it jumped up and back. It keeps its size now; with less motion, that of two still pictures.
- Each has a test that fails without its repair. The other failed test of that run looked at whichever of the gallery's two figures became still first; it now looks at the one it means.

**Hearing the steps, without the voices (26 Dec 2026; the owner),** on `working`. The third step of what is left of S.2c.

- *A player:* a small loudspeaker beside the figure's pause reads the steps one after another, marks the one being said, brings it into sight, and goes on from it after a rest. It falls silent when the person goes on to something else. It shows only where every step has its sound, so today it shows nowhere.
- *Its place, by the owner's eye:* a wide button under the name was too large, one in the picture's top corner covered the figure, and one beside the name crowded it. In the bottom right corner the two buttons are now small and quiet, and the figure moves aside for them (`framed` in `source/core/motion/camera.ts`); looked at in all eighteen exercises.
- *A library of sounds:* one file for each different step. The 86 steps of the eighteen exercises are 71 files a language, about 11,200 characters in all three. `npm run sounds` lists what is to be made and three pairs of steps that could be worded as one.
- *Tried in the whole app* with tones in place of voices, in each language, under the hosting's rules and offline; the tones are not kept. The hosting's rules now let the app play a sound from its own memory (`media-src blob:`), and nothing else.
- *Words:* two in each language, through the small review; ours stood, and all five planted faults were caught. Whether ಕೇಳಿ beside the loudspeaker is taken as "listen" or "ask" is for the native reader.

**The pain on a graduated line (26 Dec 2026; the owner's sister, by the owner),** on `working`. The eleven buttons looked like a phone's keypad; the scale is now drawn as it is printed (`source/ui/kit/number-line.ts`), and answered in two steps, picked and saved, because a finger easily lands one mark off. No new words. Looked at from 320 to 820 px, at Simple's letters and at twice the size, light and dark, in the three languages. Not tried by a patient, nor on a real phone.

**One arrow for everything (26 Dec 2026; the owner's note),** on `working`. The stretch's arrow and the movement's looked as if from different universes: one a bold round line, the other a thin one with an open head. There is now one arrow (`source/ui/art/figure/arrows.ts`), a slender stroke that swells into its head: once, in green, for the way to move; twice, back to back, smaller and in the stretch's blue, for a pull. It also bends as the part beside it travels, worked out from the joint's own way. The rule is in [FIGURE §3](FIGURE.md). Looked at in twelve exercises, light, dark and mirrored; the still pictures are drawn again.

**The library of exercises (26 Dec 2026; the owner),** on `working`. The second step of what is left of S.2c.

- *A list of all eighteen,* under the five components, reached from the settings (in SwasthOS: For the physio, Open settings, Exercises). A mark stands beside each that nobody has checked. A patient does not come upon it: it is behind the door.
- *A page for each:* what a patient sees (the figure, the steps, the line that nobody has checked it), and below it, in English, what the owner's sister has to judge: the start, the movement, the joint ranges in her own terms, tempo, breathing, mistakes, what to avoid, muscles, precautions and sources. One button leads on to the next.
- *Words:* six headings in each language, through the small review. The reader-back found a true fault in our Kannada for aerobic exercise (it said breathing exercises). It and three other Kannada lines were changed, and the Hindi for the same heading. Each judge caught all four planted faults given them.
- *Found on the way:* at the largest letters on the narrowest phone, a long Kannada word in the steps ran off the side of the screen, on the patient's page as well. Put right.
- *Safari found one more:* it doesn't hyphenate Kannada, so names in the list ran off the side at that size, where Chromium broke them. They may break anywhere now, and at that size the mark stands below the name.

**One app, for the owner's sister to try (26 Dec 2026; the owner),** on `working`. The first step of what is left of S.2c.

- *No copy for trying out any more.* Any exercise can be given, in SwasthOS and in Sucharyam. Above the name of one that no physiotherapist has checked stands a line that says so; it goes once `checked` is filled in. Where her words for bad pain will stand, the app says that they are not written.
- *In place of the lock,* `npm run stage` ends with a list of what is missing before a patient may have the app (`tools/readiness.ts`). It stops nothing.
- *SwasthOS opens on the patients' screens* once a language is chosen. It no longer asks who it is for, since the other two answers led to empty places, and its door reads "For the physio" from the start.
- *Words:* three lines in each language, through the small review. Both judges caught all three planted faults given them. The Hindi line about the check was changed for a writer's; the others stayed. Both critics said the same of the line for bad pain: it is right only while she looks the app over, and must not reach a patient.

**Files and reminders (S.2b; 26 Dec 2026),** on `working`. What waits on people: [LEDGER](LEDGER.md) items 11, 22, 30 and 37 to 39.

- *One word per address.* The app's name is set when a copy is made: SwasthOS on the study's, Sucharyam on the family's. A test reads both staged copies whole and finds neither name in the other's.
- *A saved copy* (family): one text file, locked with 20 digits the app makes. It is checked whole, every entry by its own codec, then made into a new person beside the one there, who is kept and can be gone back to. It can be brought back from the settings, at the first run, and where the data is gone or will not open.
- *The study's file:* sealed to the researcher's public key by HPKE (RFC 9180), written out over the browser's own encryption and held to the standard's example. **The reader** (`npm run reader`) is one page kept on her computer: she makes her keys in it, opens the files, is told what does not agree, and saves one spreadsheet. `npm run trial -- study` makes a copy with a practice key.
- *Reminders:* a calendar file from an address the service worker answers, or a link for Google's calendar on Android; daily, ending the day before the operation.

*The attack.* One agent tried over 120 damaged, cut, forged and newer files: none changed anything. It found one way to lose sight of a person's records (two tabs restoring at once left one of them on no list) and seventeen smaller faults. Put right: two tabs; copies whose counters left no room for another save; a restore that failed late and left its database behind; a damaged code record that stopped every copy; the storage marker that became unreadable after 32 restores; reminders taken for given on a phone whose calendar had none; codes and check numbers a spreadsheet would read as numbers; full-width signs that could start a formula; a calendar file that gave a wrong time of making.

*The fresh review* found no way to lose records, and one real fault in the spreadsheet: an answer taken back and given again stood twice, and the phone was said to have been cleared. Each question now has one answer, by the phone's own count. Also put right: a file the phone could not read was called damaged; a copy that lacked something did not say so when it was brought back; the plan's start date and the logs were in the study's file though nothing read them; codes such as DEC-12, which Excel makes a date; the reader showed the public line before the key was saved; and the journey from phone to spreadsheet now carries real answers.

*Left as it is:* a copy older than the last reminders, put back on the same phone, may say that the calendar has the older times. What a restore keeps cannot be removed yet. On Android, Google learns the day the reminders end ([LEDGER](LEDGER.md), item 39).

*The words:* 74 Hindi and 77 Kannada lines, reviewed blind ([LANGUAGE](LANGUAGE.md)). *Not tried:* a real phone, a real calendar, a real spreadsheet program.

**The documents brought into step (24 Dec 2026; the owner asked for a full reading),** on `working`. Documents only. Every document was read whole, then checked for dead links, missing sections and commands that do not exist.

- *They disagreed about:* who gets the saved file (the family; not study patients), whether Hindi too waits for a native reader (it does), how patients give their pain (0 to 10), and what the study's app is (SwasthOS, a part of this one, under its own name).
- *They were behind on:* how many movements are built, that the figure in Simple is, nine decisions filed under "Open", and the units energy is stored in.
- *Added to the ledger:* two-step sign-in, a back-reading of every translated step, and practice in opening the study's file.
- *Merged:* what was read in the owner's other repositories is only in REFERENCES; `CHANGELOG.md` is gone. What only it held is below: three small repairs of 22 Dec, and the time before the redesign.

*Three small repairs of 22 Dec 2026, until now only in the changelog:* the line that says a change was saved could slide over a button while a finger was on it, and the tap did nothing: it waits for the finger to lift; a choice made with the space bar while the one before was being saved could be lost: the screen waits for the key too; every language's letters are fetched at first run, so that choosing Hindi or Kannada answers sooner and works later without a network.

**Hands, stretches that can be seen, shoes, a floor, and a rule book (24 Dec 2026; the owner's notes after trying the page),** on `working`.

- *Stretches.* The calf stretch went from 15.5 to 20 degrees at the ankle, so hardly anything moved; it now starts at 12.7, with both legs nearly straight, and the hips come forward over the front foot. The seated stretch leans a little further and is seen from the side. Every stretch now has one blue shape that spreads and a double arrow that grows with the pull. The rule is for all of them, with a check: [FIGURE §3](FIGURE.md). The arrow was then made half as heavy (owner).
- *The hands,* which the owner found all wrong. The bodies' fingers at rest were fanned, each bent by another angle, and were straightened about the slanting row of knuckles, so that a hand laid flat came out twisted. They are posed anew in all four bodies (`body.py`), side by side and bent alike, and bend about a line square to them. Nothing else in the bodies' files changed. `flat-hand.test.ts` finds each finger and fails on the old hands, on all four people.
- *Hands on the thighs* stood off them (owner): a thigh is round, and the hand was laid on a flat slope over its highest point. It now lies on the leg's own surface and the fingers bend until they touch (`lap` in `patches.ts`; `lapFaults`).
- *Two fresh critics saw only pictures of all eighteen.* One, as a physiotherapist, opened leaflets of the AAOS, three NHS hospitals and two Otago programmes: every movement, range and lit muscle was judged right or nearly so, but **the arrow for sitting down pointed the head backwards**, while the figure's own head, rightly, comes forward. It is now at the hips. Also put right: elbows as high as the shoulders when pushing up; an arrow cut off by the picture's edge (arrows now count towards what the picture holds); hands hidden behind the forearms at the counter; a gap that looked like a tear by the seated stretch's hand. The leaflets are now named as sources of each exercise. *Left for the owner's sister:* shoes for every standing exercise (the leaflets ask for them), and whether the third balance stage is heel to toe (ledger 17). *Turned down:* that both hands on the wall have the thumb on one side (it is the little finger).
- *The rule book,* [FIGURE](FIGURE.md): principles, every mistake with its cause and the check that now holds it, and what carries over to the anatomical figure.
- *The leg that cut into the chair.* The tool let the thigh sink 6.5 cm into the front of the seat. It now sinks 4, and is drawn over what it presses in.
- *Shoes for walking,* made on the phone from each person's own feet (`core/motion/shoes.ts`), so that nothing more is downloaded.
- *One foot in front: in the air, or down?* In line with the other foot it is further from the viewer, so it rose in the picture, over a blank floor. The floor at the counter now has tiles, the shadow of a foot that is down is darker, and the foot steps 4 cm high in place of 2.

The first tries broke four limits (ankle, wrists, a heel off the floor, a knee too quick); the movements were changed, not the limits.

**Four faults of the figure put right (24 Dec 2026; the owner asked for the first three),** on `working`.

- *The legs merged into one with the feet together.* An outline is drawn where a shape ends against another; pressed together, neither trouser leg ends. The line where they meet is now drawn itself, in every exercise.
- *The far elbow showed behind the back, one foot in front.* The camera stands more to the side, and the counter a little further off.
- *The front toes were close to the cupboard:* measured, they were in it, by up to 5.6 cm on the men. No check looked for that. The counter's top now reaches 10 cm out over its cupboards, the toes have 6 cm or more, and `toeFaults` (`tools/figure/rest.ts`) holds every exercise at a counter to 4.
- *Small dark specks on the clothes,* found on the way: folds that face the viewer got a bit of outline. The outline is now only of what turns away.

All 72 still pictures were drawn anew; the session looked at all eighteen exercises, and at the two corrected ones mirrored and in the dark. No test looks at the line between the legs, only people.

**Seven more exercises and a lighter figure (24 Dec 2026),** the first part of S.2c, on `working`. What waits on people: [LEDGER](LEDGER.md) items 2, 16, 17, 20 and 33. Nobody can be given any of it yet, except in a copy for trying out.

*The exercises:* sitting knee bend; back-of-thigh stretch, sitting; calf stretch; moving the weight from side to side; feet together; one foot in front; walking. With them every level of the draft plan holds all five of the components the owner's sister named, which a test keeps. The walk is worked out from measured walking of 21 people aged 70 to 80 (Van Criekinge and others, 2023, CC0).

*How they were made:* one agent drew the six, another the walk, the session joined them. Two fresh critics with a physiotherapist's eye saw only pictures, one after the other. The first found that hands hidden from behind read as "hand on hip", that the wall looked like an open door, and that arrows stayed on through a hold. The second found the calf stretch's step too short to stretch much, and the feet in the sitting knee bend seeming to stand on one another. All were put right; the last corrections were looked at by the session only. *Left, and small, and put right the same day (the note above).*

*What a phone downloads* (the owner and the owner's sister asked): a person's body is sent once, about 0.3 MB, and each exercise is a small file that moves it, about 3 KB. Until now every phone fetched every exercise for all four people when the app was installed, but a person only when first shown, so a phone that had not yet shown a figure had none without internet. Now the programme's own files, all levels, are fetched as soon as it is given, and the setup says when they are really kept. A browser test turns the network off and looks at exercises never opened before.

*Slow phones:* the time between pictures is watched while an exercise plays; below 24 a second they get a quarter of the dots, and below 5 even so, the still moments take over. The numbers are ours, to be tried on a cheap phone. Phones without WebGL2 get pictures drawn beforehand, 72 files made by `npm run figure:pictures`; a test tells when they are out of date with a movement or a person, but not with a change in how the figure is drawn.

*The words:* 44 lines in each language through the blind review ([LANGUAGE](LANGUAGE.md)).

**Package S.2a, the exercise day, is built (23 Dec 2026),** on `working`. What waits on people is in the [LEDGER](LEDGER.md): items 2 to 5, 9, 17, 20, 31 and 32. Nobody can be given it in the app that is staged until the owner's sister has checked the exercises and written the words for bad pain.

*What is there* ([PLAN §6](PLAN.md)):

- **One exercise at a time,** moving, with its steps and three answers: Done, Did some, Not today. After "Did some", how many sets. Every answer can be undone at once, or changed later from the whole day.
- **A patient's day begins with the pain,** 0 to 10, which can be skipped; from 7 the physiotherapist's message comes at once, and stays on the day. The owner's mother may show a face after an exercise instead, and is shown no numbers.
- **Last week's steps,** Monday to Sunday, where the setup turns them on.
- **Behind the door:** giving the programme, its level, taking it away, and saying that the day's exercises were supervised.
- **A copy for trying out** (`npm run trial`), marked on every screen.

*How it was made:* two designs apart and a judge who did not know whose was whose; then the session built it. Two fresh reviewers looked at it: one at the screens alone, as an older patient, a physiotherapist and a designer; the other tried to make it lose or mix up an answer.

*What the look at the screens changed:* the steps fade under the buttons, where they were sliced through; at the largest letters the buttons come after the steps, which they had hidden; the pause mark is a button that looks like one; the way on from the day names its exercise; who decides about the next level is said first, and that level is paler; small pictures show the exercise at work; no numbers of sets are asked of someone who is shown none. Left for people to decide: a line on when to stop, the pain question's exact words and the word for "Undo".

*The words:* 123 lines in each language through the blind review ([LANGUAGE](LANGUAGE.md)), the exercises' names and steps among them.

*What the attack found* (all reproduced, and put right with a test for each of the worst): a double tap on "Next exercise" in My day wrote "Not today" for an exercise nobody had answered; an answer given just after waking the phone on a new morning went to yesterday; the number of sets was lost if a face was tapped quickly after it; an answer taken back could still be shown as done; with a slow save the screen changed under the finger; exercises were offered after the operation if the setup had been saved by a newer version; the mother's message for bad pain lay half under the buttons. *The cure is one, not many:* everything a person says is shown at once, merged with what is stored inside the save, and drawn by one path in the shell, which passes over taps whenever another page comes, and refuses a page drawn on an earlier day. GitHub's Safari run had failed on the same slow-save fault. *A day later (24 Dec)* its runs failed again, on time: with no graphics chip the machine draws the moving figure so slowly that one journey took three minutes. The journeys now use the still pictures, but for one. The double-tap tests now ask whether anything on the new page can be pressed at all; as first written, one of them passed even without the protection. *Left as they are:* one answer saved by a newer version hides the exercises until the week ends (safe, and only after going back a version); the time zone is the one of the first run.

*The figure, in the same pass:* hands close round the ends of the arm rests they push on. The glow's edge is smooth: each point of the clothes holds how far inside the muscle it lies, where it held a strength that made a saw of the edge. The calf is one shape, a man's chest is whole, a woman's glows only above the breast, and the back of the arm is one patch. All 27 muscles were compared before and after. *Still not right:* the yellow is a little different on a sleeve and on skin; hands on the counter lie flat; the buttock's glow in the bridge is only its lower part.

**Package 1.9, encryption, is built (23 Dec 2026),** on `working` (this entry's commit). What waits on people: a try on a real iPhone, a restored backup above all ([LEDGER](LEDGER.md), item 30), and a native reader for five new lines.

*What is there* ([SECURITY §3](SECURITY.md)):

- **Every record, fact, setting and name is encrypted on the phone,** with a key of the person's own that the browser uses but hands to no script. Kinds, days and occurrences are stored as keyed codes, and every answer at one length.
- **A missing, wrong or weak key stops the app and changes nothing.** No key is ever made for a database that exists.
- **The device's list names nobody:** a person is a random id there, and their name is in their own database.
- **The study's setup asks two things before the phone is handed over:** that it has a screen lock, and that the app was opened from its icon. Start-up names a browser that cannot encrypt.
- **`localStorage` keeps one word,** light or dark, and the safety marker (owner, 23 Dec). The early script went from about 2,900 bytes to 257.

*How it was made (several agents, BUILD §3):* one built the encryption, the session read all of it and made the rest; then two fresh ones, one of them a different model, set out to break it, each in its own copy.

*What the attack on the encryption found.* Nothing was read without the key, and no changed entry was taken for true, in some 23,000 tries. Put right:

- The page said nobody could tell which kind an entry is; it can be guessed, and SECURITY now says so.
- The safety marker held the moment of the last save, which nothing used; it is gone.
- A weaker key, or one that could be taken out, was accepted.
- A name's bytes had no cap, so a very odd name showed its length.
- The write transaction could have been handed readable entries by a later mistake; it now refuses them.
- Several protections had no test that would notice their loss, the stored length above all; they have now.

*What the attempt to lose data found.* No acknowledged save was lost or half made in 38 page closes, crashes and kills of the browser in mid-write, nor between two tabs. It proved six faults, all older than this package, now put right:

- A first run left open in one tab made a second, empty person and hid the one set up in another.
- A failed save looked saved if the database had also become unreadable.
- Undoing the removal of a study setup hid a newer one.
- While Firefox's question about keeping data stood unanswered, later saves could fail unseen.
- Closing the app just after the first run could make it say that the browser had cleared the data.
- An undo that failed could not be tried again, and gave the wrong reason.

*Turned down, or left:* hiding which kind an entry is (it needs more room than the year has); a time limit on the browser's encryption, which no browser is known to hang; showing "the key is missing" and an offer to restore, which come with the saved file (S.2b): until then it says the records are damaged.

*Proof:* `npm run check` passes on Node 26.12.1. The browser journeys pass in Chromium, and in Safari's engine on GitHub. Each new test was seen to fail without what it guards.

| Budget | Now | Limit |
|---|---|---|
| A person's data after a year | 4.76 MB (3.85 before) | 5 MB |
| Opening offline, slowed four times | 135 ms | 1,000 ms |
| A tap answered, slowed four times | 57 ms | 100 ms |
| The app's shell and Today, compressed | 43.5 KB | 150 KB |

Reading a year of 6,000 facts takes about 0.75 second in Chromium slowed four times, a day's 7 to 49 ms (the builder's measure). *Not measured:* a real phone.

*The tests, too:* two that failed by chance are mended. One closed the first visit before its fonts were kept (about one run in five, also before this package); one looked for a number that random bytes can spell.

*Anyone who opened a test version before today* is told that its saved data is laid out in a way this version cannot read: clear the site's data in the browser.

**The audit's faults are fixed (22 Dec 2026).** The owner asked for the plans, documents and app to be audited, then for its faults and documents to be put right:

- **Every tap on the text size counts,** however fast, and on a phone the button stays under the finger as the text grows.
- **A new day is shown at 04:00** in an app left open, not only on coming back to it.
- **The largest text fits the smallest phone** (200% at 320 px, in all three languages). Before, the tab bar ran off the screen, and More, the way to settings, could not be reached.
- **The arrow keys** move between the presentations without choosing one; Space or Enter chooses.

*Proof:* `npm run check` passes. Each new browser test was watched to fail without its fix.

**The journeys also run in Safari's engine** (owner, 22 Dec 2026): `npm run test:safari`, and on GitHub at every push. The first run found faults, now fixed:

- A second tap within a few milliseconds of the first could be lost (any browser).
- The page jumped after each save, and the text-size button could leave the finger (Safari).
- On a first visit in Kannada, its typeface was sometimes not kept for offline use (any browser).

This is close to an iPhone, not one: the owner's own try on a phone still matters.

**The one figure's trial (22 Dec 2026),** for package 1.4b-2, outside the app ([figure-trial/](figure-trial/README.md)). Ten exercises play on a woman and a man, older and younger, in Simple and Detailed, with turning, zoom, close-ups, a working-leg switch, a stiffer-knee version and a view inside the knee.

*How it was made (several agents, BUILD §3):* one specialist each for the simple look, the anatomy and the movement; the last joined them. Two fresh critics judged it blind, one with an illustrator's eye and one with a physiotherapist's; then a round of corrections, then the session's own look.

*What the critics found, now put right:* sit to stand from too low a seat with no hands; heel raises holding a loose chair; a thigh squeeze whose knee never met the bed; a leg lift with no rest; holds shorter than the draft; a tint that looked like a stain; Detailed looking undressed; the person too small on a phone; calf, kneecap tendon and hamstrings drawn slightly wrong. *What the session found last:* the new tint was close enough to skin to make the seat look bare, so it is marigold now.

*Checked:* 16 tests of its movement; named contacts within 0.01 cm on all four people; dragging, pinching, scrolling, keys, reduced motion and both themes in Chromium; opening, the looks, the knee view and reduced motion in Safari's engine. **Not checked:** a real phone, or by any physiotherapist or anatomist.

*Still wrong:* faces could be warmer; small dark ticks at the waist, armpit and behind a bent knee; the mattress does not dent; gluteus medius looks small; the knee is one person's, scaled, up to about 1.5 cm off the body's outline; inside the knee a slow phone may stutter (peaks of 66 ms a picture with the CPU slowed four times).

*Your sister first:* sit to stand; the thigh squeeze; the bridge's neck and hips; the side-lying hip; the knee's ligaments, above all the lower part of the MCL, which is drawn by hand.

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

- **The native readers' round is under way, arranged by the owner, in both languages,** starting with the lines the reviewers could not agree on ([LANGUAGE](LANGUAGE.md), "For the native reader first"). Until it is done, no patient is given the app in Kannada.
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

- The decisions, and what was withdrawn the same day, are in [DECISIONS](DECISIONS.md) under 16 Dec: her study, one design for patients and the mother, two ways to show a body, the order, the figure's purpose, one library, one shape for measurements, Care, the private repository.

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

## The word reviews

The procedure is in [LANGUAGE](LANGUAGE.md); what each run found, oldest first.

**The first full run (22 Dec 2026):** all 114 lines in each language. 71 Hindi and 68 Kannada lines changed. The Hindi had been through a lighter review on 13 Dec (one reviewer), and lines added since had not. All four judges caught all 12 planted faults, and the last readers, reading blind, understood every line as meant.

What it found that one careful writer had not: अध्ययन की तैयारी and ಅಧ್ಯಯನದ ಸಿದ್ಧತೆ ("study setup") read as preparing for an exam; ತಿಳಿ ("light") reads as "know!"; "within a year" allowed only the year ahead, though the app accepts a past date too; "hospital number" was heard as the hospital's phone number, which defeats the privacy warning; लिफ़्ट is an elevator; and marks for "still to come" sounded overdue.

**A second round the same day (owner: settle the words now, and let the readers' corrections come later)** took the lines the judges had split on or a last reader had doubted, 24 Hindi and 28 Kannada, past two fresh judges a language, at high effort, with seven planted faults each, five of them subtle. Plain faults caught: 8 of 8. Subtle: 19 of 20 (one Hindi judge passed over "steps taken" in place of steps walked). It changed 4 Hindi and 8 Kannada lines, read back blind without a fault. In all, 73 Hindi and 69 Kannada lines now differ from before the first run.

**The run for the day of exercises (23 Dec 2026):** 123 lines in each language, the names, descriptions and steps of eleven exercises among them. Both judges of each language caught all 12 planted faults, most of them subtle (the wrong side, direction, tense or part), and chose none. They agreed on 57 of the 97 Hindi lines that had more than one version, and on 85 of 100 in Kannada; the session settled the rest. The last readers understood every line as meant. The writers also found faults in the English: "the other knee" and "a hand's length" could be taken two ways, and both were put right there first. In Hindi सीधा पैर also means "the right leg", so the straight leg is said another way.

**The run for the seven new exercises (24 Dec 2026):** 44 lines in each language: the names, descriptions and steps of seven exercises, the minutes of a walk, and two lines of the setup. The first round found serious faults in our own drafts: in Kannada "the next knee" for the front knee, "in front of the chair" for forward on it, and "take off the clothes" for taking the cloth away; in Hindi a bare "bend" that didn't say where. Thirteen English lines were unclear too and were rewritten first. All four judges caught all seven planted faults. One judge counted the Hindi descriptions wrong for being written as "doing", not "someone does"; that is the form every description in the app has, so it stays, for the native reader to say. The last Hindi reader found that the chair was to be put behind only after the hands were on the counter: the chair now comes first, in all three languages. That reader's two smaller repairs were taken as proposed and not read again by another. Left open: चिकना कपड़ा ("smooth cloth") can also mean a greasy one.

**The run for files and reminders (26 Dec 2026):** 74 Hindi and 77 Kannada lines, 56 of them new; the rest name the app or were reworded. Hindi: one serious fault and nine small ones; Kannada: fourteen small ones, where one thing had two words (a copy, to bring back, to delete). Both judges of each language caught every planted fault, eight in Hindi and seven in Kannada, five of them subtle in each. The last readers found four and seven small faults, repaired as proposed. One line was written after that (`copy.unreadable`) and went through the small review with two Kannada lines repaired last; each judge caught all of the planted faults, two and three, and kept ours. That reviewer still doubts one thing: "remove the study details" does not say *from this phone*.

**The run for the pain question and scale (26 Dec 2026):** three lines in each language, by the small review: two writers, a reader-back, and a judge who was also the critic. Each judge caught all three planted faults ("slight" for moderate, "more than before" for the worst, "how often" or "how long" for how much). The Hindi stayed as drafted. In Kannada our question had an ending set apart from its digit, which is a spelling fault, and our end of the scale did not say "possible"; both were replaced by a reviewer's line. If a voice ever reads the question, it must say ಸೊನ್ನೆಯಿಂದ for 0ಯಿಂದ.

**The run for the last eleven exercises of set A (26 Dec 2026):** 52 lines in Hindi and 51 in Kannada. Here each reviewer took both languages, one after the other. The reader and the critic found real faults in our drafts: in Hindi "without being pulled by the railing", a heel lifted "from behind", "sit down" for "do it sitting"; in Kannada two names that read as massaging the knee and the heel by hand, and "a little tight is enough" for a firm squeeze. Six English lines were unclear and were put right. Both judges caught all seven planted faults in each language, five of them subtle. They chose the same version for 19 of 27 Hindi pairs and 18 of 21 Kannada ones; the session settled the rest. The last reader understood every line as meant and found four small faults: three repaired as proposed, the fourth is in LANGUAGE's table for the native reader.

## Before the redesign

Moved here from `CHANGELOG.md` when that page was retired (24 Dec 2026). The gym tracker, Health Director, now in `legacy/`; paths are as they were then.

- **Strict TypeScript 7 conversion:** Modularized the application under `source/` (`app.html`, `styles.css`, `types.ts`, `main.ts`, `data/`, `core/`, `ui/`) with zero runtime npm dependencies while keeping generated single-file `index.html` output and `platelog.v1` compatibility.
- **Tooling & build pipeline:** Added `package.json` (`typescript@7.0.2`, `esbuild@0.25.12`, `oxlint@1.89.0`, `oxlint-tsgolint@7.0.2005`), `tsconfig.json`, `.oxlintrc.json`, and `build/` (`build.mjs` with `absWorkingDir: rootDir` deterministic bundling, `typecheck.mjs`, `verify.mjs`) for strict TypeScript checking, `--type-aware` linting, single-file `index.html` bundling, and verification.
- **Tests & documentation:** Expanded `tests/smoke.cjs` (42 bundle/HTML/source-parity checks), added `tests/core.test.mjs` (26 `node:test` unit, data-integrity, and behavioral parity tests wired into `npm test` and `build/verify.mjs`), and updated `README.md`, `AGENTS.md`, and `docs/` (`README.md`, `ARCHITECTURE.md`, `DATA_AND_STORAGE.md`, `PLAN.md`) to match the TypeScript 7 architecture and build workflow.

- Set up the **Health Director** repository from `Plate Log_ Gym Exercise Tracker.html` (`index.html`), preserving the `platelog.v1` `localStorage` key and adding `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/`, and `tests/smoke.cjs`.
- Updated `<title>` and main `<h1>` from `Plate Log` to `Health Director`.


What came with Plate Log (1 Dec 2026):

- **Strength standards & DOTS:** Added Strength Level standards (`Bench Press`, `Squat`, `Deadlift`, `Overhead Press`, `Pull-up`) and powerlifting Total / DOTS calculation on the Body tab (`#std`).
- **Welcome splash & quotes:** Added first-launch name prompt and quote splash (`#wel`).
- **Layout & Today workflow:** Consolidated navigation to 4 tabs (`Today`, `Lifts`, `Body`, `More`) with the weekly plan inline below Today, scrolling day strip, collapsible lift cards, Repeat last set button, and clickable 12-week heatmap day history (`openDay`).
- **Core tracker:** Single-file workout planner, interactive front/back muscle map, stepper/quick/voice set logging, rest timer, plate calculator, lift/body Chart.js charts, insights, and JSON backup/restore.

## Settled questions

The questions A to J that waited on the owner up to 22 Dec 2026 (NIN, interim targets, `legacy/`, sync readiness, the test tools, the name, the Firebase project, OpenCap, the study's order) are answered in [DECISIONS](DECISIONS.md), 7 to 22 Dec. D, what the owner's mother and sister supply, was to be given when needed. If the owner's mother does not say सेव for saving, that one word changes in twelve lines ([LEDGER](LEDGER.md), item 8).

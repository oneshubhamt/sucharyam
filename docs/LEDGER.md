# The ledger: what people still have to do, while the app is being built

**Building does not wait for these** (owner, 22 Dec 2026). The app goes on with a sensible stand-in, marked as such, and changes when the answer comes. **What does wait is real people's use:** the "before" column says what an item must come before. This is the one list of what waits on people; every session reads it, reminds the owner of what matters next, and moves an item to "Done" when its answer is in the app.

## You can do these now

| | What | Who | Meanwhile, the app has | Before |
|---|---|---|---|---|
| 1 | **Look over the exercise list** ([EXERCISES.md](EXERCISES.md)): cut, add, and mark the ones you and your friend really do | You, your friend | The whole proposed list, most common first | The gym (step 8) |
| 2 | **Say which exercises go under each of her five components** (she named them on 23 Dec: range of motion, stretching, strengthening, balance, aerobic), with doses and order. The draft, now grouped under them, is there to correct ([PREHAB_DRAFT.md](PREHAB_DRAFT.md), with eight questions at its end). *First:* is walking right for the aerobic part, and what instead for someone who can't walk far; may patients do the balance ones alone at home, holding on; do they see the five names, and in which order do they do them? *Now drawn, so she can correct what she sees: in the app, For the physio, Open settings, Exercises* | Your sister | The draft as written | Any patient; your mother |
| 3 | **The daily pain scale, 0 to 10:** its exact question, when it is asked, from which number her message shows, what else changes that day ([RESEARCH §4](RESEARCH.md)); and are eleven buttons, laid out like a phone's keypad, right for this scale? | Your sister | Once a day, before the exercises, 0 to 10, can be skipped; the message from 7; nothing else changes | The pilot |
| 4 | **Progression:** the levels, the rule for moving up or back, and who moves the patient on ([RESEARCH §4](RESEARCH.md)) | Your sister | The draft's three levels; she moves them on, never the app | The pilot |
| 31 | **Five questions about the day of exercises:** your mother sees no numbers, so how is she told how much to do? Is a patient told which leg? Are the exercises still offered after her message for bad pain? Do they stop on the day of the operation, and the steps with them? Is "a hand span, about 20 cm" the right height for the straight leg raise? | Your sister | She is not told; no leg is named; still offered; they stop; a hand span | The pilot |
| 5 | **Choose your mother's first few,** with doses | Your sister | Four suggested ones | Your mother starts (step 6) |
| 6 | **Read the Kannada words** (the PDF sent on 22 Dec) | A native reader | Words reviewed by AI only | Any patient, in Kannada |
| 7 | **Read the Hindi words** (the PDF sent on 22 Dec) | A native reader | Words reviewed by AI only | Your mother; any patient, in Hindi |
| 8 | **Ask your mother:** does she say सेव for saving? 1-2-3 or १-२-३? When does she walk and exercise? Which phone? | You | सेव; 1-2-3; common times | Your mother starts |
| 9 | **What to do when the pain is bad:** a sentence or two, and whom to call. For patients, and for your mother. And should each exercise say when to stop? | Your sister | A marked blank place. Claude never writes this one | Any patient; your mother; the ethics committee |
| 10 | **Confirm the setup:** what her study codes look like, whether exercises are timed to the operation date, and the door's name "For the physio" ([RESEARCH §4](RESEARCH.md)) | Your sister | Codes like TKR-012; an optional date; that name | The pilot (step 7) |
| 11 | **Make the two keys that open the study's files, and say who keeps the spare.** Claude gives your sister one page to keep on her computer; she makes both keys there, writes down each code, keeps the key files and the codes apart, and sends you only the two "public lines", which are no secret ([SECURITY §4](SECURITY.md)) | Your sister, her guide | No key yet: the study's app says that its file cannot be made. The guide holds the spare, sealed | The pilot (step 7) |
| 12 | **Put the app online and try it** on an Android phone and an iPhone: install, open, flight mode, open again ([BUILD §2](BUILD.md)) | You | Tested in browser engines only | Anyone's real use |
| 33 | **After the first deployment, tell Claude the address:** it looks once whether Firebase compresses the figure's files, as expected | You | Files as they are; about 0.5 MB for a person without compression, 0.3 with | — |
| 13 | **The app's icon:** a person moving inside a ring. Is it right? | You | That icon | The first real use |
| 14 | **Send NIN the letter** for Indian food values ([NUTRITION §6](NUTRITION.md)); has it gone? *Put right on 24 Dec: your sister's study has an app of its own, without NIN's values.* Send that one | You | A private data pack, kept out of the app | Food (step 9) |
| 34 | **Make the `swasthos` repository private** before anything is put in it? It is public now | You | Nothing is in that repository | The pilot (step 7) |
| 35 | **Turn on two-step sign-in** for your Google account (Firebase) and for GitHub. Whoever gets into either could change what the app does on every phone ([SECURITY §2](SECURITY.md)) | You | — | Anyone's real use |

## These come up when a piece is ready

| | What | Who | When | Before |
|---|---|---|---|---|
| 16 | **The figure's look and smoothness** on your phone: all eighteen exercises, on each of the four people. **Best on the cheapest phone you can borrow:** the page shows "pictures a second"; 30 or more is smooth | You | **Now:** the private page was made anew on 24 Dec | Drawing exercises in quantity |
| 32 | **Look at the day of exercises on your phone,** in the private page, or in SwasthOS once it is online: is it right for your mother and for a patient? | You | **Now:** the private page, made anew on 24 Dec | Your mother starts; the pilot |
| 17 | **Check each exercise as it moves:** position, range, what to avoid; above all sitting down with the hands, and how far the hips bend there. *Of the seven new ones:* does the back foot of the calf stretch stand far enough behind, and is the ankle's bend there (from about 13° to 20°) right for these patients; is the lean of the sitting stretch right; in the third balance stage, are the feet in line or a little to the side; are the right muscles shown in the balance ones; how far should the sitting knee bend go; whoever walks is now shown in shoes: with a stick too? And should every standing exercise be shown in shoes, as the leaflets ask, though people go barefoot at home? | Your sister, in person | **Now, all eighteen,** on the same page | A patient or your mother is given it |
| 18 | **Check the anatomy.** Now, the man standing: is any muscle or tendon in the wrong place or the wrong shape? Later the woman, and the inside of the knee | Your sister | **Now:** you have the pictures (23 Dec), and will show her | Detailed is offered in the app |
| 19 | **Ask Open Knee's makers** which licence holds (Claude drafts the letter); not needed if we make the knee's ligaments ourselves ([ANATOMY §5](ANATOMY.md)) | You | Before the knee view goes in | The knee view ships |
| 20 | **New words** in Hindi and Kannada, a package at a time. *Waiting now: the five lines the setup asks before the phone is handed over (`setup.before` to `setup.icon.why`), the 123 lines of the day of exercises, the steps of eleven exercises among them, and the 44 new lines of 24 Dec (seven exercises, the minutes, and two lines of the setup), and the lines of the files and reminders of 26 Dec (56 new, and about 20 reworded or naming the app), and three more of the same day (`day.unchecked`, `day.pain.unwritten`, `simple.day-cards.line`), and the six headings of the library (`library.`)* | The native readers | At each package's end | As 6 and 7 |
| 21 | **Record the steps aloud** in each language, with the speaker's consent | Someone your sister chooses | Once a reader has passed the words | Steps can be heard |
| 22 | **When patients are reminded:** the usual times. *Now:* 10 in the morning, once a day, and whoever sets the phone up can change it | Your sister | **Now:** reminders are built | The pilot |
| 39 | **May Google learn when a patient's reminders end?** On an Android phone they go into Google Calendar as SwasthOS, every day up to the day before the operation, so Google holds that day. The other way is reminders without an end, which someone must delete before the operation ([SECURITY §5](SECURITY.md)) | Your sister, with her committee in mind | They end the day before | The pilot |
| 23 | **Any teaching** for patients about the surgery | Your sister | By about January 2027 | The pilot |
| 24 | **Three to five people over 60** to try the screens; does even this need approval? | Your sister, you | The exercise day works now. In Hindi or Kannada, once a native reader has passed the words | The pilot |
| 36 | **Read what each translated instruction says:** a plain English back-reading of every exercise step in Hindi and Kannada, since a misunderstood step can hurt someone ([LANGUAGE](LANGUAGE.md)) | Your sister | Once her exercises are settled and a native reader has passed the words | Any patient; your mother |
| 38 | **Try the files and reminders on real phones,** an Android phone and an iPhone, with the app opened from its icon: does "Add to the calendar" open the calendar, does it ring, and at the right minute; does "Send or save the file" offer WhatsApp, email and Drive; does a saved copy come back on another phone? None of this can be seen in a browser on a computer | You | Once the app is online (item 12) | Your mother starts; the pilot |
| 37 | **Practise opening the study's file:** one from a real phone, with her key and with the spare ([SECURITY §4](SECURITY.md)). Is the spreadsheet what she needs? | Your sister, you | Once her keys are made (item 11) and the app is online | The first patient |
| 25 | **Ethics approval, consent wording and registration** ([RESEARCH §3](RESEARCH.md)) | Your sister | The committee sees the app in about mid-March 2027 | Any participant's data |
| 26 | **Your mother's food:** her meal times, 2 to 4 foods at each, what to avoid; age, weight and conditions if targets are to be personal | You, your mother | Food (step 9) | Her food plan |
| 27 | **Your own meals, foods and targets,** and the nutrient talk you mentioned | You | Food (step 9) | Your food screens |
| 30 | **Try the encrypted app on a real iPhone:** does it open quickly, and what happens after the phone is restored from a backup? The records may come back without their key; the app should then say that it can no longer unlock the saved data, and offer to bring back a saved copy | You, with an iPhone that can be restored | Once the app is online (item 12) | The pilot |
| 29 | **Three questions about the knee:** does it bend rightly? Is the kneecap better 1.7 cm higher than in the library? Where does the flesh of the outer thigh muscle (vastus lateralis) turn to tendon? With [ANATOMY §4](ANATOMY.md), which lists every change from the library | Your sister | With 18; the bend when he is taken up again | Detailed is offered in the app |

## Done

| Date | What | Outcome |
|---|---|---|
| 24 Dec 2026 | The name patients see (was part of item 34) | SwasthOS, everywhere in the study's app; built in S.2b |
| 23 Dec 2026 | What the study's programme is made of (your sister) | Five components: range of motion, stretching, strengthening, balance, aerobic ([RESEARCH §2](RESEARCH.md)). Which exercises in each is still item 2 |
| 23 Dec 2026 | How far the anatomical figure should go (was item 31) | Later: the study's app comes first ([ANATOMY §7](ANATOMY.md)) |
| 23 Dec 2026 | The corrected man standing still (was item 15) | You said he looks fine; any further corrections will come later. Your sister's check is item 18 |
| 22 Dec 2026 | The road's order | Goes ahead, with checks alongside |
| 22 Dec 2026 | The man standing still, beside the library's own | You said yes; bending one knee is next. *But he lacked eight muscles, found on 23 Dec; the corrected man is the line above* |
| 23 Dec 2026 | Asking Z-Anatomy's makers (was item 28) | Not needed: nothing of theirs goes into the app ([ANATOMY §3, §5](ANATOMY.md)) |

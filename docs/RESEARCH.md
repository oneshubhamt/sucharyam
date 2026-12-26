# Research: what the owner's sister's study needs from the app

Part of Sucharyam's plan; start at [MASTER_PLAN.md](MASTER_PLAN.md). Nothing here is built until [STATUS.md](STATUS.md) says so.

The repository is private since 16 Dec 2026 (owner), so the study's requirements for the app are written here. The study's full protocol, its literature and her guide's notes stay with the owner's sister, in the claude.ai project "SHRISTI". This file holds only what the app must do, and changes when her protocol does. Where it says *to confirm*, her protocol decides.

**What the app is for in the study (the owner's sister, 16 Dec 2026):** the **set of exercises patients do before their surgery** (prehabilitation), the same for every patient. **Graded motor imagery is separate: she gives it offline, in the traditional way, not through the app.** The app is built for that alone, from first principles (owner, 16 Dec 2026; packages S.1 to S.3, [STATUS](STATUS.md) §2); more can be added later if it proves worth it.

## 1. The study (as of 16 Dec 2026; not final)

- **Who:** a physiotherapy PhD at MAHE, Udupi, on the knee: patients having a total knee replacement (TKR).
- **Fixed by her guide:**
  - a randomised crossover with washout;
  - the graded motor imagery (GMI) programme lasts 7 days;
  - GMI and blood-flow-restriction (BFR) training are alternative proposals, never combined.
- **Her design (status note of 12 Nov 2026, as corrected on 16 Dec):**
  - every patient gets the same prehabilitation before surgery: education and demonstrated exercises, in the app;
  - the trial itself compares GMI with a sham, delivered offline by her, in an AB/BA crossover;
  - about 50 recruited, about 42 completing.
- **Her preferences:** about 40–50 participants; a research budget of about ₹1 lakh.
- **The ethics committee is to see the app in about three months,** around mid-March 2027, and recruitment follows its approval (owner, 16 Dec 2026). The app is built and piloted with her before then.

## 2. What the app does for the study

1. **Installs and works offline** on patients' own phones, Android or iPhone (package 1.7). There is no tablet (owner, 16 Dec 2026).
2. **English, Hindi and Kannada** (owner, 16 Dec 2026). Kannada joined the word list with package S.1; every Kannada line goes through the three rounds of [LANGUAGE](LANGUAGE.md), and **no patient is given the app in Hindi or Kannada before a native reader has been through that language.** Neither has been read by one yet.
3. **A study setup on the patient's phone,** done by the owner's sister and kept out of the patient's way (behind the For family door, which reads "For the physio" in SwasthOS; [PLAN §5](PLAN.md); built in S.1): the study code (no name or other identifying detail) and, if the programme is timed to it, the operation date.
4. **The prehabilitation programme** (*hers to specify*), in the patient's own day. The patient sees the **Simple presentation** ([PLAN §6](PLAN.md)), the same one the owner's mother uses, in their language: one exercise at a time, done, partly or not today, with the doses shown, and the day's pain from 0 to 10 (13, below) (owner, 16 Dec 2026: patients and the mother share one design). The programme is a plan written for someone else ([PLAN §9, §10](PLAN.md)):
   - **five components** (the owner's sister, by the owner, 23 Dec 2026): **range of motion, stretching, strengthening, balance and aerobic exercise.** The study's programme holds all five; which exercises make up each, their doses and their order are still hers to say (§4). *From the session, for her to confirm:* every level holds all five, which a test keeps, and a day goes in the order range of motion, strengthening, balance, the walk, stretches;
   - the set of exercises, each with its dose (repetitions, sets, how often) and an **animated demonstration drawn from the app's own exercise data, shown as the app's figure in Simple** (an ordinary clothed person, older by default, who can be turned and brought closer; the Detailed view is a choice, not for patients), the same way the app shows every exercise (owner, 16 Dec 2026);
   - short education before surgery, if she wants it (her November design had it: what happens in surgery and on the ward; that pain is expected and moving is safe).
5. **Adherence:** each session done, partly or not today. No guilt ([PLAN §4](PLAN.md)); celebration stays calm. **At home or supervised,** a session works the same; one she supervises can be marked so (owner, 16 Dec 2026). Each session also says **which version of the plan and of the exercise was shown, and how much was done** when the patient says so (owner, 22 Dec 2026). **A patient who did part of it is asked how many sets,** by tapping a number, with "did some" always beside them for when they can't recall (owner, 22 Dec 2026).
6. **Optional logs** (owner, 16 Dec 2026): weekly steps first, on for a study when its setup says so. Each is a measurement in the app's one shape (DECISIONS, 16 Dec 2026), so another can be added later without changing any stored format.
7. **An export file** per patient (study code, each session's adherence, amounts, versions and which of the five components it belongs to, and any optional logs), which the owner's sister collects at a visit, by the phone's own share sheet. **A simple one comes with the programme, in S.2b** (owner, 22 Dec 2026), because until it is taken the records are only on the patient's phone; taken at every visit, it is also the study's safety copy. It is for reading, in a spreadsheet; it does not put records back on a phone. **It is encrypted so that only she can open it** (owner, 22 Dec 2026; [SECURITY §4](SECURITY.md)); a second key kept by her guide opens it too, if the guide agrees. **Built** (26 Dec 2026): "File for the study", behind the door, and the reader that turns the files into one spreadsheet. It has a row for each answer and each measurement, with what was asked for beside what was done. S.3 settles its final form with her in the pilot; *for her to say then:* a day without an answer has no row (it is a gap, not a "no"), "done" is counted as the whole dose, and the operation's date is left out.
8. **A pilot** with her before the ethics committee sees the app. **Before it, three to five people over 60 try the screens** (owner, 22 Dec 2026): what does this say, what would you press? They are not her patients; whether even this needs approval is hers to check. It can be the same sitting as the third round of [LANGUAGE](LANGUAGE.md).
9. **An app of its own, SwasthOS** (owner, 24 Dec 2026): a part of Sucharyam, with the same design. **Patients see the name SwasthOS** everywhere: on the screens, under the icon, in reminders and in the names of files. It is copied once, at the pilot, from a tested version into the repository `swasthos`; until then it is built and tried here ([BUILD §2](BUILD.md)). It has **a web address of its own** (owner, 22 Dec 2026), `swasthos.web.app`, so a change made for the family never reaches a patient mid-study, and it is deployed only when she and the owner mean to change what patients have. Once patients are using it, a repair starts from the version they have (its commit is in the staged `release.json`), not from the newest. *Session's reading, for the owner to confirm:* it is made in `swasthos`, and brought back here where the family's app needs it too.

10. **When the pain is bad,** the app shows her own message saying what to do (owner, 22 Dec 2026). It is hers to write (§4), and no patient is given the app before it is there.
11. **Reminders** in the phone's own calendar, set up with the phone (owner, 22 Dec 2026; built in S.2b); [PLAN §11](PLAN.md).
12. **Each exercise's steps can be heard,** in each language, in a voice made by a speech service and kept in the app (owner, 26 Dec 2026); [PLAN §10](PLAN.md).

13. **Pain, every day, on the 0 to 10 scale** (the owner's sister, by the owner, 22 Dec 2026): the Numeric Pain Rating Scale (NPRS), 0 for no pain and 10 for the worst possible, in place of the three faces for her patients. *Until she says otherwise (session):* asked once a day, on rest days too; it can be skipped, and a skipped day is a gap, never a zero. **Her question and her scale** (by the owner, 26 Dec 2026, with a picture of the printed one): *"How much pain do you have today, on a scale of 0 to 10?"*, over a band that darkens from pale to dark grey, with a mark and a number for each step and "No pain" under 0, "Moderate pain" under 5 and "Worst possible pain" under 10. It looks the same in light and dark, as an instrument should, and has no red or green, which would say what to answer (session). Before that the eleven buttons had looked to her like a phone's keypad. *How it is answered (session):* nothing is picked beforehand; one tap picks a number, which is then shown large in a tag pointing to its place; it counts only when it is saved. It is not dragged, because a slider draws answers towards where it starts and more people leave it unanswered (Funke 2015, doi 10.1177/0894439315575477; Brucks 2025), and it keeps to the eleven numbers rather than a bare line, which older people fill in wrongly more often (Gagliese 2005; Herr 2004). The line stands alone, without number buttons under it (the owner asked, 26 Dec 2026): its numbers are the buttons, and the scale is one row in its usual form. On a phone its steps are about 5 mm across, and small targets are hard for older hands (Hwangbo 2012), so at the pilot it is watched whether patients hit the number they mean; if not, a large minus and plus go beside the number picked. It is a measurement in the app's one shape, one of the optional logs' kind, and goes into the export. Her message (10, above) shows at the number she sets. She also said the app should take the pain **into account:** what it changes that day is hers to say (§4).
14. **Progression** (the owner's sister, the same day): the exercises can be moved on, with a place that shows it. *Until she says otherwise (session):* the programme has levels; the patient sees the level they are on and what comes next; she moves it on, behind the door; it never moves on by itself. Once she gives the rule for moving up, the app is to tell her when it is met (not built).

**Outside the app, for now** (owner and the owner's sister, 16 Dec 2026; may move into the app later): graded motor imagery and its sham, given offline by her; allocation; the outcome measures, recorded on her case record forms or a spreadsheet; analysis. **Used for the study:** the figure in Simple, for the demonstrations (package 1.4b-2, then S.2a and S.2c). **Not used:** OpenSim and the Care workspace.

## 3. Ethics and data

- **Before the first patient:** the institutional ethics committee's approval and the study's registration (for example, CTRI), with consent wording that covers the app and its data. The committee is to see the app in about three months (owner, 16 Dec 2026).
- **Data:** the patient's phone holds only their study code and their programme's records; the export file leaves it only by the owner's sister's hand. India's Digital Personal Data Protection Act, 2023 applies. Its Rules were notified in November 2025, and most duties begin 18 months later, in about May 2027, close to when recruitment may start ([PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2190655), [SCC Online](https://www.scconline.com/blog/post/2025/12/26/digital-personal-data-protection-rules-2025-key-highlights/)); what they ask of the study is for her ethics committee to say.
- **No diagnosis:** the app delivers a programme and records that it was done; it never names a diagnosis ([PLAN §10](PLAN.md)).

## 4. What the app needs from the owner's sister

**Answered** (16 Dec 2026): phones only, Android or iPhone; English, Hindi and Kannada; the ethics committee sees the app in about three months; outcomes are recorded outside the app; GMI is given offline, not in the app; demonstrations are animations; weekly steps is an optional log; sessions at home or supervised; the owner arranges the Kannada review (each package says when its lines are ready).

**To confirm, from package S.1:**

- **The study code's form:** capitals and digits with hyphens, such as TKR-012, at most 12 characters and six digits. If hers is longer or has no digit, the app's rule changes before the pilot.
- **Whether the programme is timed to the operation date.** The field is optional until she says.
- **"For the physio"** as the door's name on patients' phones (फ़िज़ियो के लिए, ಫಿಸಿಯೋ ಅವರಿಗೆ).

**For package S.2c (the exercises), by about January 2027:**

1. **The exercises.** She has named the **five components** (23 Dec 2026; §2, 4). Still to be decided: which exercises in each (owner, 22 Dec 2026: **a draft of 26 waits for her corrections**): the dose of each, how often, and for how long before surgery, in [PREHAB_DRAFT](PREHAB_DRAFT.md), which has a few questions more; and how each is done, in the app. She checks each exercise as drawn; the study's plan then stays on the versions the ethics committee approves ([PLAN §10](PLAN.md), "One library").
   Three things the five components raise: is **walking** right for the aerobic part, for how long, and what instead for someone who cannot walk far; may patients do the **balance** exercises alone at home, holding on, or only with someone near (and what after a fall in the last year); and should patients see the five names, or only the exercises?
2. **The education content,** if she wants any. Its place is built (26 Dec 2026): "About the operation" in the patient's day, with a page for each topic of her November design: the day of the operation; in hospital, after the operation; pain, and moving the knee. She may add, rename or drop any, or all. For each: a few short paragraphs, in English or whichever language she writes in, plain enough to be read aloud. The app makes none up, and each page says that it is not written yet until she has.
3. **What a patient should do when the pain is bad:** a sentence or two, with whom to call. Before the ethics committee sees the app.
4. **Which voices read the steps,** chosen by ear with the owner from a few samples, once the exercises and their words are settled (§2, 12; [LEDGER](LEDGER.md), item 21).
5. **When patients should be reminded:** the usual times of day.
6. **Who keeps the spare key** to the study's files (her guide, sealed, is suggested), and what the consent form says about the phone ([SECURITY §2, §8](SECURITY.md)).
7. **Pain on the 0 to 10 scale:**
   - her question is settled in English (26 Dec 2026: "today"). In Hindi and Kannada the words are ours: does she have a translation that studies already use, to put in their place? And is it the pain at rest or moving, and in which knee, or does "today" suffice?
   - when in the day, and also before or after the exercises?
   - from which number her message shows, and what else changes that day (easier exercises, fewer, or none).
8. **Progression:** the levels and what is in each; the rule for moving up, and for going back; whether she moves a patient on, or the patient may; and how it fits "the same for every patient" (§1).
9. **To confirm:** after "partly", the app does not ask how many sets when the dose is a single set.

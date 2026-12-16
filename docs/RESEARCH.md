# Research: what the owner's sister's study needs from the app

Part of the Health Director redesign. Start at [MASTER_PLAN.md](MASTER_PLAN.md). Nothing here is built until [STATUS.md](STATUS.md) says so.

The repository is private since 16 Dec 2026 (owner), so the study's requirements for the app are written here. The study's full protocol, its literature and her guide's notes stay with the owner's sister, in the claude.ai project "SHRISTI". This file holds only what the app must do, and changes when her protocol does. Where it says *to confirm*, her protocol decides.

**First principles (owner, 16 Dec 2026):** the study needs one thing from the app, to **deliver seven days of graded motor imagery, or the sham task, on participants' phones, and record that it was done.** Everything else is done the usual way or waits. The app is built for that alone (packages S.1 to S.3, [STATUS](STATUS.md) §2); more can be added later if it proves worth it.

## 1. The study (as of 16 Dec 2026; not final)

- **Who:** a physiotherapy PhD at MAHE, Udupi, on the knee: patients having a total knee replacement (TKR).
- **Fixed by her guide:**
  - a randomised crossover with washout;
  - the graded motor imagery (GMI) programme lasts 7 days;
  - GMI and blood-flow-restriction (BFR) training are alternative proposals, never combined.
- **The leading proposal** (status note of 12 Nov 2026):
  - 7 days of **app-delivered GMI against a sham app task**, in an AB/BA crossover;
  - about 50 recruited, about 42 completing;
  - primary outcome: pain during movement on day 7 of each period.
- **Two versions under consideration:**
  - staged bilateral TKR: one knee per period, the washout being the gap between the two operations;
  - unilateral TKR: days 1–7, washout days 8–14, then days 15–21.
- **Her preferences:** about 40–50 participants; a research budget of about ₹1 lakh.
- **The ethics committee is to see the app in about three months,** around mid-March 2027, and recruitment follows its approval (owner, 16 Dec 2026). The app is built and piloted with her before then.
- **If BFR is chosen instead,** the app has no part in the intervention, and this file is revisited.

## 2. What the app does for the study

1. **Installs and works offline** on participants' own phones, Android or iPhone (package 1.7). There is no tablet (owner, 16 Dec 2026).
2. **English, Hindi and Kannada** (owner, 16 Dec 2026). Kannada joins the word list with package S.1; every Kannada line is reviewed by a native reader, as the Hindi lines were.
3. **A study setup on the participant's phone,** done by the owner's sister and kept out of the participant's way (behind a door, like the For family door; how it is guarded is settled in S.1):
   - the study code (no name or other identifying detail);
   - the period, and which programme it runs: GMI or the sham.
4. **The 7-day programme** (*the content of each part is hers to specify*), in the participant's own day, with large text and one thing per screen:
   1. **Left/right judgement:** a photograph of a left or right knee or leg, at varied angles, is shown; the participant taps Left or Right. Accuracy and response time are recorded for each picture. The pictures are photographs (her own, of consenting volunteers, or a set whose licence allows it), each mirrored to make the other side, as standard GMI apps do.
   2. **Imagined movement:** short guided scripts with a timer.
   3. **Mirror work:** instructions with a timer, for a physical mirror.
   4. **The sham task:** matched in time and attention, without motor imagery.
5. **Adherence:** each session done, partly or not today, with the task results. No guilt ([PLAN §4](PLAN.md)); celebration stays calm.
6. **An export file** per participant and period (study code, period, programme, each session's adherence and task results), which the owner's sister collects at the day-7 visit, by the phone's own share sheet.
7. **A pilot** with her before the ethics committee sees the app.

**Outside the app, for now** (owner, 16 Dec 2026; may move into the app later): allocation (for example, sealed envelopes prepared by someone independent); the outcome measures (pain, goniometer range and any others), recorded on her case record forms or a spreadsheet, as trials usually do; analysis, in SPSS, R or Python. **Not used for the study:** the 3D figure, OpenSim and the Care workspace.

## 3. Ethics and data

- **Before the first participant:** the institutional ethics committee's approval and the study's registration (for example, CTRI), with consent wording that covers the app and its data. The committee is to see the app in about three months (owner, 16 Dec 2026).
- **Data:** the participant's phone holds only their study code and their programme's records; the export file leaves it only by the owner's sister's hand. India's Digital Personal Data Protection Act, 2023 applies.
- **No diagnosis:** the app delivers a programme and records that it was done; it never names a diagnosis ([PLAN §10](PLAN.md)).

## 4. What the app needs from the owner's sister

**Answered** (owner, 16 Dec 2026): phones only, Android or iPhone; English, Hindi and Kannada; the ethics committee sees the app in about three months; outcomes are recorded outside the app.

**For package S.2 (the programme), by about January 2027:**

1. The photographs for left/right judgement, or permission to take them, and how many a session shows.
2. The imagined-movement scripts, and the mirror-work instructions.
3. The daily dose of each stage over the 7 days.
4. The sham task.

**Also open:** GMI or BFR as the final proposal, and the bilateral-staged or unilateral version; who reviews the Kannada lines; supervised on the ward or at home.

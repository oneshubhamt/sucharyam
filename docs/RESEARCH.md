# Research: what the owner's sister's study needs from the app

Part of the Health Director redesign. Start at [MASTER_PLAN.md](MASTER_PLAN.md). Nothing here is built until [STATUS.md](STATUS.md) says so.

The repository is private since 16 Dec 2026 (owner), so the study's requirements for the app are written here. The study's full protocol, its literature and her guide's notes stay with the owner's sister, in the claude.ai project "SHRISTI". This file holds only what the app must do, and changes when her protocol does. Where it says *to confirm*, her protocol decides.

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
- **Her preferences:** GMI delivered on the ward after the operation; about 40–50 participants; a research budget of about ₹1 lakh.
- **The ethics committee is to see the app in about three months,** around mid-March 2027, and recruitment follows its approval (owner, 16 Dec 2026). The app is built and piloted with her before then ([STATUS](STATUS.md) §2, packages C.1 to C.4).
- **If BFR is chosen instead,** the app records sessions and measures, and the GMI tasks below are not needed for the study.

## 2. What the app must do

### For the clinician (the Care presentation)

- **Participants under study codes,** each with:
  - the arm sequence (AB or BA) and the current period;
  - the knee (left or right) and the operation date or dates;
  - any identifying details, only if she wants them, kept only on the clinician's device.
- **Allocation is made outside the app** (for example, sealed envelopes prepared by someone independent), so the clinician cannot foresee it. The app records the allocation; it does not make it. *To confirm.*
- **Assessment sessions** at the protocol's time points, holding the study's measures:
  - pain from 0 to 10 during movement (the primary outcome);
  - knee flexion and extension by goniometer;
  - *candidates from her concept notes, to confirm:* quadriceps lag and the straight-leg raise, Timed Up and Go, the Tampa Scale for Kinesiophobia (TSK-11), and left/right judgement accuracy and time. Each questionnaire's licence is checked before it is added.
- **Comparisons:** the operated knee against the other, and each period's start against its end ([PLAN §10](PLAN.md)).
- **De-identified export:**
  - one row per participant, period and time point;
  - each session's adherence and task results;
  - read into SPSS, R or Python outside the app.

### For the participant (the prescribed programme)

- **Seven days of sessions,** at the daily dose the protocol sets (*to confirm*).
- **GMI's three stages, in order** (*the content of each is hers to specify*):
  1. **Left/right judgement:** a picture of a left or right leg or knee, turned to varied angles, is shown; the participant taps Left or Right. Accuracy and response time are recorded for each picture. The pictures are stills drawn from the 3D figure ([PLAN §10](PLAN.md); package 1.4b), so the still-drawing path must allow a limb on its own, from any angle and mirrored.
  2. **Imagined movement:** knee movements imagined in turn, guided by the figure's animation and short instructions, with a timer.
  3. **Mirror work:** instructions and a timer, as the protocol specifies.
- **The sham task:** matched in time and attention, without motor imagery. *Designed with her.*
- **Adherence** for each session: done, partly or not today, with the task results. No guilt (PLAN §4); celebration stays calm.
- **Large text,** as in the Simple presentation, since many participants are older.

### Practical

- **Phones only** (owner, 16 Dec 2026): participants' own phones and the clinician's phone, Android or iPhone; no tablet. Every screen is designed for a phone first and tried on both. Many older patients have little practice with phones (her concept notes cite low digital literacy among older people in rural India), so a participant's screens follow the Simple presentation's ease: large text, one thing per screen, one tap. The clinician can set the programme up on the participant's phone ("set up for someone else", [PLAN §5](PLAN.md)).
- **English, Hindi and Kannada** (owner, 16 Dec 2026). Kannada joins the word list with package C.1; every Kannada line is reviewed by a native reader, as the Hindi lines were.
- **Offline:** wards may have weak networks; the installable app (package 1.7) works offline.

## 3. Ethics and data

- **Before the first participant:** the institutional ethics committee's approval and the study's registration (for example, CTRI), with consent wording that covers the app and its data. The committee is to see the app in about three months (owner, 16 Dec 2026).
- **Data:** each participant's records stay on the study device; only the de-identified export leaves it. India's Digital Personal Data Protection Act, 2023 applies.
- **No diagnosis:** the app records findings and shows anatomy; it never names a diagnosis ([PLAN §10](PLAN.md)).
- **OpenCap is not used with participants.** It prepares the exercises' motion with a trained person ([PLAN §10](PLAN.md)). Using it with participants would send their videos to Stanford's servers, which needs the ethics committee's approval and the participants' consent.

## 4. Open questions for the owner's sister

**Answered** (owner, 16 Dec 2026): phones only, Android or iPhone; English, Hindi and Kannada; the ethics committee sees the app in about three months.

**Still open:**

1. GMI or BFR as the final proposal; the bilateral-staged or the unilateral version.
2. The measures and their time points (not yet known, owner, 16 Dec 2026).
3. The daily dose and the content of each GMI stage; the sham task (not yet known, owner, 16 Dec 2026).
4. The allocation method.
5. Who reviews the Kannada lines.
6. Whether sessions are supervised on the ward or done at home.

Packages C.2 and C.3 cannot be finished without answers 2 and 3. On the current estimate they start in January 2027, so the answers are needed by then.

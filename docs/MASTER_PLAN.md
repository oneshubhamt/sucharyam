# Sucharyam: start here

**Two apps from one plan** (owner, 24 Dec 2026):

| App | What it is | Where |
|---|---|---|
| **Sucharyam** | The whole app, for the family: everything is built here, the study's part too until the pilot | This repository; `sucharyam.web.app` |
| **SwasthOS** | The research study's app: a part of Sucharyam, with the same design, and its own name on every screen a patient sees | Copied once, at the pilot, into the repository `swasthos`; `swasthos.web.app` ([RESEARCH §2](RESEARCH.md)) |

It is built in phases. [STATUS.md](STATUS.md) says where the building stands, and alone holds the order of work. The project began as Health Director, a gym tracker, which still works in `legacy/` until package 1.8 ([ARCHITECTURE.md](ARCHITECTURE.md), [DATA_AND_STORAGE.md](DATA_AND_STORAGE.md)); older records keep the names of their time.

**What it is:** a calm daily companion for food and movement, for each person in the family, organised around the slots of their day. Each person gets a presentation of their own:

| Presentation | For |
|---|---|
| **Gym** | The owner's friend: today's layout, in the new look |
| **Everything** | The owner |
| **Simple · सरल** | The owner's mother: Hindi, very large, one tap per thing. Also the owner's sister's patients, for the exercises she prescribes, in English, Hindi or Kannada (first for her study; [RESEARCH.md](RESEARCH.md)) |
| **Care** | Phase 5: the owner and the owner's sister, a physiotherapist, writing plans for others and assessing them; it feels like a separate app for clinicians |

## The documents

**This is the one list of them.** Each fact has one home; every other page links to it. If code and a document disagree, a session says which is wrong; when behaviour changes on the owner's word, the document changes in the same commit.

| Document | Read it for |
|---|---|
| [PLAN.md](PLAN.md) | What the app does, for whom, how it feels, and what is deliberately later |
| [DECISIONS.md](DECISIONS.md) | Every decision with its date, what was reversed, and how the plan was made |
| [DATA.md](DATA.md) | The kinds of data, the record envelope, IndexedDB and `localStorage`, the write path |
| [NUTRITION.md](NUTRITION.md) | The nutrient model, the registry, sources and licences, targets, and the permission letter to NIN |
| [CHECKS.md](CHECKS.md) | The plan checks, each with its source |
| [BUILD.md](BUILD.md) | The shape of the code, its rules, build, hosting, release, how sessions run, budgets and tests |
| [SECURITY.md](SECURITY.md) | How health data is encrypted, on the phone and in files, and what that cannot do |
| [LANGUAGE.md](LANGUAGE.md) | How every Hindi and Kannada line is written, reviewed blind and changed |
| [STATUS.md](STATUS.md) | Where the building stands now, the order of work and the work packages |
| [LEDGER.md](LEDGER.md) | What people still have to do or check, what the app has meanwhile, and what each must come before |
| [FAULTS.md](FAULTS.md) | What we know is not right, and what becomes of each: being mended, waiting, or accepted, with the reason |
| [EXERCISES.md](EXERCISES.md) | The exercises the app comes with, and the order they are built in |
| [EXERCISE_RULES.md](EXERCISE_RULES.md) | The exercise rule book: how an exercise is chosen, written and put right, what physiotherapists have said, the mistakes found and what each taught |
| [FIGURE.md](FIGURE.md) | The figure's rule book: how a body, its surroundings and an exercise are animated, the mistakes made and what each taught |
| [ANATOMY.md](ANATOMY.md) | The figure's anatomy: what is there, what is missing, and where it departs from the library and why |
| [PROVENANCE.md](PROVENANCE.md) | The record for the ethics committee and anyone who judges the work: how the figure, its anatomy and the exercises were made, decided, sourced and checked, and what no person has checked. The makers' notes and the examiners' reports are in `anatomy-record/` |
| [HISTORY.md](HISTORY.md) | How each package went, with its proof, back to the gym tracker it began as; only when a package needs it |
| [REFERENCES.md](REFERENCES.md) | What each of the owner's other repositories is, what was read, and what this app takes or leaves |
| [PREHAB_DRAFT.md](PREHAB_DRAFT.md) | A draft of the exercises before knee replacement, under the owner's sister's five components, for her to correct |
| [RESEARCH.md](RESEARCH.md) | What the owner's sister's study needs from the app, its ethics, and what is asked of her |
| [figure-trial/](figure-trial/README.md) | Everything that makes the figure's people, their clothes and glow, and the anatomy, ready to run again; until those tools are part of the app's own |
| [exercise-research/](exercise-research/evidence.md) | What was read before the exercises were chosen (22 Dec 2026): the research, and [31 hospital leaflets](exercise-research/leaflets.md), exercise by exercise; and [the owner's sister's first list](exercise-research/from-her-2026-12-29.md) (29 Dec 2026, tentative), with how it fits what is drawn and planned. Records: the exercises' own sources are in `content/exercises/` |
| [ARCHITECTURE.md](ARCHITECTURE.md), [DATA_AND_STORAGE.md](DATA_AND_STORAGE.md) | Today's gym tracker in `legacy/`, until package 1.8 retires it and them |

## In a new session

[AGENTS.md](../AGENTS.md) says how a session works, and what to read for the work at hand.

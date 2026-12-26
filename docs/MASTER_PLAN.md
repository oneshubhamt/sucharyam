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
| [EXERCISES.md](EXERCISES.md) | The exercises the app comes with, and the order they are built in |
| [EXERCISE_RULES.md](EXERCISE_RULES.md) | The exercise rule book: how an exercise is chosen, written and put right, what physiotherapists have said, the mistakes found and what each taught |
| [FIGURE.md](FIGURE.md) | The figure's rule book: how a body, its surroundings and an exercise are animated, the mistakes made and what each taught |
| [ANATOMY.md](ANATOMY.md) | The figure's anatomy: what is there, what is missing, and where it departs from the library and why |
| [HISTORY.md](HISTORY.md) | How each package went, with its proof, back to the gym tracker it began as; only when a package needs it |
| [REFERENCES.md](REFERENCES.md) | What each of the owner's other repositories is, what was read, and what this app takes or leaves |
| [PREHAB_DRAFT.md](PREHAB_DRAFT.md) | A draft of the exercises before knee replacement, under the owner's sister's five components, for her to correct |
| [RESEARCH.md](RESEARCH.md) | What the owner's sister's study needs from the app (Care and the patient's programme), its ethics and its open questions |
| [figure-trial/](figure-trial/README.md) | How the figure's bodies, clothes and glow are made, and the anatomical man; until those tools are part of the app's own |
| [ARCHITECTURE.md](ARCHITECTURE.md), [DATA_AND_STORAGE.md](DATA_AND_STORAGE.md) | Today's gym tracker in `legacy/`, until package 1.8 retires it and them |

## In a new session

1. Read [AGENTS.md](../AGENTS.md), then [STATUS.md](STATUS.md) and the [LEDGER](LEDGER.md), then the documents your package names.
2. The reference repositories are for learning only ([REFERENCES.md](REFERENCES.md) records what was read and taken). Clone them read-only, outside this project, if a package needs them:
   ```bash
   GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/oneshubhamt/Practice-Director
   ```
   ```bash
   GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/oneshubhamt/study-director
   ```
   ```bash
   GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/oneshubhamt/calendar
   ```
   Ayana (`oneshubhamt/my-ayana`, branch `funny-shannon-2`) is private and needs the owner's access.

## History of this file

Until 7 Dec 2026 this file held the whole plan; phase 0 split it into the documents above. Earlier versions are in git: commits `2dbc9d2`, `d4d1d70`, `1e15ebe` and `14ef0a4`.

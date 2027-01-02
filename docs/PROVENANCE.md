# How the figure, its anatomy and the exercises were made and checked

The owner asked for this on 27 Dec 2026: one record of the steps, decisions, sources and checks, kept so that an ethics committee, a physiotherapist or another developer can judge it. **It says what is true today; whoever changes a shape, an exercise or a source changes it in the same commit.** Its details are in the documents it names.

## 1. What a reader should know first

- **Nothing here has been checked by a physiotherapist, an anatomist or any other health professional.** The owner's sister, a physiotherapist and the study's researcher, is to check it. What is waiting is in §8.
- **It was made by an AI system** (Claude, by Anthropic), directed by the owner, who is not a health professional. The "makers", "examiners" and "judges" below are separate runs of that same system. Some of their reports say "he" or "I": no person is meant. An examiner had not made what it judged, but it can share the maker's blind spots, so **an examiner's yes is never counted as a check.**
- **It shows; it does not measure or diagnose.** The figure demonstrates an exercise and colours the muscles that the exercise names. It does not see the patient, measure their movement, or work out forces or how hard a muscle works.
- **What a patient sees** is the clothed person doing the exercise, with those muscles glowing. The bare anatomical man and woman are not for patients ([RESEARCH §2](RESEARCH.md)).

**State on 27 Dec 2026**

| Part | State |
|---|---|
| Four clothed people, 38 exercises, and a simple glow that follows the regions of the muscles | In the app; the owner has seen them; not checked by a professional |
| Glow in the true shape of each muscle | Works in a trial; not in the app |
| Anatomical man, all regions, 587 parts | Every region made, examined and put right; the whole man then examined by a stranger, whose findings are being mended; not in the app |
| Anatomical woman | A first whole version, 562 parts; not examined by anyone but its maker |

## 2. What it is made from

| Material | Used for | Terms |
|---|---|---|
| **BodyParts3D** 4.0 and 3.0 (Database Center for Life Science, Japan): one adult man, from a reference MRI scan, refined by illustrators | Bones, most muscles, some ligaments | CC BY 4.0; credited in the app's settings |
| **MakeHuman's** base body, shapes and rig (from MPFB 2.0.18) | The bodies of the four clothed people | CC0 |
| **Published papers** (§6) | Sizes, places of attachment, lever arms, proportions | Cited |
| **Shapes of our own,** made from the bones and the published or textbook attachments | What neither release has, or has wrongly | Ours |

**Not used:** Z-Anatomy. The first standing man borrowed three of its shapes; they were taken out on 23 Dec 2026, because its terms are share-alike ([ANATOMY §3 and 5](ANATOMY.md)). No point, outline or label of it is in any file. **No scan or picture of any patient or family member was used.**

**The limits of the material.** One lean adult man stands for everybody. BodyParts3D publishes no figures for its accuracy. Women's and older people's own proportions of muscle, and the ordinary differences between people, are not in it.

## 3. How it was made, step by step

**The clothed people** (22 to 26 Dec 2026)
1. One skeleton; four bodies shaped from MakeHuman's (a woman and a man, each older and younger), with arm lengths from published proportions (de Leva 1996).
2. Clothes, heads, faces, hair and hands made on those bodies.
3. The glow's places measured from the man's own muscles, carried to each person through matching cross-sections, and held against two things. *Published surface points* (SENIAM's sensor places for 11 hip and leg muscles, on all four people): 43 of 44 agree; on the older man the shin muscle's point lies on its border. *The man's own muscles* (27 muscles on four people): 47 of 108 were flagged as lying or ending somewhat elsewhere, most of them held back on purpose, some not ([`GLOW.md`](figure-trial/README.md), in `clothed.tar.gz`). For trunk and arms there is no published point beside it.

**The movements** (22 to 27 Dec 2026)
1. Each is written as a few key poses in joint angles, with what rests on what and what bears weight ([content/README](../content/README.md)).
2. A tool fits it to each of the four people so that hands, feet and seat touch what holds them; the tests fail when they don't.

**The anatomical man** (22 to 27 Dec 2026)
1. *First man, standing:* muscles chosen from the library; every departure written down ([ANATOMY](ANATOMY.md)). The owner approved his look on 23 Dec.
2. *An audit* of what a body has against what he had: 94 of 185 kinds of muscle, and nearly no ligaments.
3. *The whole body, 27 Dec:* the owner asked for every muscle, "from medical student perspective". Four makers each took a region and first listed what a textbook lists there, before looking at the library. Then they accounted for each structure: from the library, corrected, made by us, or left out with the reason. The brief all of them had: [brief](anatomy-record/brief.md).
4. *For each part:* English and Latin name, start, end, action, nerve with roots, what was changed and by how much, and how sure the maker is.
5. *Measured, not only looked at:* gap to the bones, volume, length, and on which side of a joint a muscle pulls.
6. *Examined, corrected, looked at again* (§5).

**The muscles inside the clothed people:** each of the man's muscles is thinned, carried to the person by the same matching, and drawn beneath the clothes. How much it swells or draws out comes from published lever arms ([sources](anatomy-record/muscle-pulls-sources.md)) and keeps its volume. *This is a picture of the change, not a measurement of effort.*

**The exercises:** drafted from sources that were opened; attacked by a second agent acting as a strict physiotherapist; drawn; judged from pictures alone by an agent that did not know which exercise it was; left marked as not checked ([EXERCISE_RULES §6](EXERCISE_RULES.md)).

## 4. Decisions, and why

| Date | Decision | By | Why |
|---|---|---|---|
| 22 Dec 2026 | One skeleton for all people and both looks, clothed and anatomical | Owner | What is put right once is right everywhere |
| 23 Dec | The library is a source, not the authority; every departure is written down | Owner | It has errors: tendons that would straighten a knee they should bend, a kneecap too low |
| 23 Dec | Nothing from Z-Anatomy | Owner | Its terms |
| 24 Dec | Accuracy first: nobody is to be shown a wrong exercise | Owner | "This is very important"; people copy the picture |
| 24 Dec | Any stretch must be visible as a stretch, without exaggeration | Owner | Stretches are subtle, and a patient may miss them |
| 26 Dec | An exercise that nobody has checked says so on the screen, until a physiotherapist has | Owner | Honesty to whoever tries it |
| 27 Dec | All of the body's muscles, tendons and ligaments, once and properly, for a man and a woman | Owner | Every later exercise uses the same base |
| 27 Dec | The glow in the muscles' true shapes is the usual one; a simpler glow and still pictures stand behind it for phones that need them | Owner | Fidelity, without shutting out cheap phones |
| 27 Dec | How hard each muscle works is not worked out (no OpenSim simulation) for now | Owner and session | It needs work and care of its own; the glow says *which* muscles, never *how much* |
| 27 Dec | The figure's face and chewing muscles are not among those that glow | Session | Its face does not move, so no exercise can show them |

All decisions, with the reversed ones: [DECISIONS](DECISIONS.md).

## 5. How it was checked, and what was found

**By computer, at every change:** joint angles inside normal ranges, contact and floating, limbs through things, balance, speed, seams ([FIGURE §5](FIGURE.md)). Each anatomical part must be a closed shape with its texts complete. *It cannot tell whether an exercise is right for a patient.*

**By examiners** (AI; see §1), who looked at the shapes and texts before reading the maker's own notes, and ranked what they found: **A,** a student would be taught something false; **B,** a careful reader would see it; **C,** polish.

| Region | False (A) at first | What happened | In full |
|---|---|---|---|
| Hip, thigh, knee | 2: adductor magnus did not start on the sitting bone; gluteus medius left minimus bare and held too little of the thigh bone | Both put right, and confirmed at a second look. That look found one new A (the hip's capsule began inside the joint's rim); put right, not looked at again yet | [review](anatomy-record/review-thigh-and-arm.md), [maker's notes](anatomy-record/hip-thigh-knee.md) |
| Shoulder, arm, hand | 3: trapezius divided at the wrong level; two thumb tendons over the wrist's extensors; one cord in the carpal tunnel in place of four tendons | All put right by the maker; not looked at again yet | [review](anatomy-record/review-thigh-and-arm.md), [maker's notes](anatomy-record/shoulder-arm-hand.md) |
| Lower leg, ankle, foot | 3: inner malleolus too short; two toe tendons through a muscle of the sole; two deep tendons crossing about 7.5 cm too low | Yes, by the maker's own measures | [review](anatomy-record/review-foot.md), [maker's notes](anatomy-record/leg-ankle-foot.md) |
| Trunk, neck, head | 5: two sheets of diaphragm where there is one; a spinal ligament through the sacrum; a muscle of the mouth's floor on the wrong side of another; belly muscles short of the pubis; one chewing muscle's heads in the wrong proportion | Yes, by the maker's own measures | [review](anatomy-record/review-trunk.md), [maker's notes](anatomy-record/trunk-neck-head.md) |

| Wrist and hand, second look (2 Jan 2027, by a second maker, who also mended) | 7: small muscles between the hand's bones far too small; the band over the carpal tunnel missing one of its bones; one tendon inside the tunnel that runs outside it; and others | Yes, by that maker's own measures | [findings](anatomy-record/review-wrist-and-hand.md), [notes](anatomy-record/wrist-and-hand.md) |
| Shoulder (2 Jan 2027) | His shoulder blades were drawn back; brought forward to where a CT study of 40 standing men has them | Yes | [notes](anatomy-record/shoulder-girdle.md) |
| **The whole man** (2 Jan 2027, by an examiner who made none of him) | 7: latissimus behind teres major where it lies in front; the chest muscle's lowest part behind the biceps tendon; deltoid's front part short of the bone; levator scapulae off the two top neck bones; the belly muscle's bands too low; a slip of a big-toe muscle on the wrong side; two texts out of date | Being mended, region by region ([FAULTS](FAULTS.md)) | [report](anatomy-record/review-whole.md) |

**The clothed people's new arms** (the older woman's first, not in the app yet): made from published measures of how arms and hands move ([specification](anatomy-record/how-arms-move-and-hold.md), [tests](anatomy-record/how-arms-are-checked.md)), [how](anatomy-record/clothed-arm.md), and judged by a stranger from pictures alone ([findings](anatomy-record/review-clothed-arm.md)). All of these were agents, not professionals.

The examiner of the thigh, the arm and the foot found nearly every text right, and no wrong nerve or root; the trunk's examiner found no wrong nerve, root or Latin name. **Next:** a fresh examiner of the whole man, one of the woman, then the owner's sister.

**The exercises' checks,** batch by batch, with what was turned down and why: [HISTORY](HISTORY.md); what each mistake taught: [EXERCISE_RULES §5](EXERCISE_RULES.md) and [FIGURE §4](FIGURE.md).

## 6. Facts, and where they come from

**Three kinds, and they are told apart:**
1. **From a source that was opened:** cited beside the fact. The notes say whether the whole paper, a table or only the abstract was read. **For many it was only the abstract.**
2. **General anatomy:** what standard textbooks teach, written from the AI's own knowledge and marked so. No note names a textbook that was opened. Most attachments, actions and nerves are of this kind.
3. **Ours:** a judgement where no source was found, marked with how sure we are.

| Facts about | The main sources | The whole list |
|---|---|---|
| Hip, thigh, knee | Ward 2009, Montefiori 2020 (tables read); LaPrade 2003 and 2007, Robertson 2008, Obey 2016 (abstracts) | [notes §4](anatomy-record/hip-thigh-knee.md) |
| Knee bending: kneecap, tendons | Insall-Salvati series, semimembranosus dissections | [ANATOMY §6](ANATOMY.md), [knee bending](anatomy-record/knee-bending.md) |
| Shoulder, arm, hand | Holzbaur 2007 (whole paper); Curtis 2006, Mochizuki 2008, Johnson 1994 and others (abstracts) | [notes, "Sources"](anatomy-record/shoulder-arm-hand.md) |
| Lower leg, foot | Ward 2009, Fukutani 2020, Kusagawa 2023 (tables); Fukunaga 1992 (abstract) | [notes, "Sources"](anatomy-record/leg-ankle-foot.md) |
| Trunk, neck | Tahan 2016 (belly wall), Anderson 2012 (trunk muscles), Willard 2012 (loin fascia), Beer 2009 (linea alba); the notes don't say of each whether more than the abstract was read | [notes §2](anatomy-record/trunk-neck-head.md) |
| How far muscles pull from joints | OpenSim's published models; Anderson 2012; Murray 2000 | [sources](anatomy-record/muscle-pulls-sources.md) |
| The exercises before knee replacement | 31 patient leaflets from hospitals, each opened; trials and reviews | [leaflets](exercise-research/leaflets.md), [research](exercise-research/evidence.md) |
| Each exercise in the app | At least one source, with what it gave | `content/exercises/`, and `sources.ts` there |

## 7. Known faults and limits

The list that is kept up, with what becomes of each fault: [FAULTS](FAULTS.md). The main limits:

- **Too small or too large against published sizes:** subscapularis (73 cm³ against a mean of 164), flexor pollicis longus, the nape's muscles; every measured muscle stands beside its published size in the notes.
- **Simple stand-ins:** the shoulder's capsule and its bands, the retinacula beside the kneecap, the perineal muscles, small ligaments with no published size.
- **Left out:** bursae, vessels and nerves, the tongue, throat and eye muscles, and what each region's notes list.
- **Weak numbers:** lever arms at the shoulder and neck rest mostly on general anatomy.
- **The arms' limits are published ones, held a little closer** (`content/joints.ts`, each with its source), but how far an older wrist folds back is not settled: sources differ from 5 degrees to two fifths less than the young. Until 2 Jan 2027 some exercises went past them, a hand twisted on its forearm by up to 78 degrees; now a check holds every arm, all through.
- **It has not been measured on people:** nobody has compared the figure's movement with that of a person doing the exercise, or tested whether patients understand it. Three to five people over 60 try the screens before the pilot ([RESEARCH §2](RESEARCH.md)).

## 8. What a person must still check

| What | Who | Record it in |
|---|---|---|
| Each exercise: steps, range, dose, what to avoid, and which muscles are named | The owner's sister | [EXERCISE_RULES §4](EXERCISE_RULES.md), and `checked` on the exercise |
| The anatomical man, then the woman | The owner's sister; an anatomist, if the committee wants one | Here, §5, with name and date |
| The questions each maker left for a physiotherapist | The owner's sister | The notes in [anatomy-record](anatomy-record/hip-thigh-knee.md) |
| The Hindi and Kannada words | A native reader of each | [LANGUAGE](LANGUAGE.md) |

What waits, and what it must come before: [LEDGER](LEDGER.md).

## 9. Making it again

Every script and everything it reads is in [figure-trial/](figure-trial/README.md), with addresses and checksums of the original downloads. On 27 Dec 2026 the four people were made anew from the bare body in an empty folder: the eight files came out identical to the app's. The hip-to-knee and the arm's regions were also rebuilt from their package; they came out within about 0.1 cm. The repository's history holds every earlier version, with its date.

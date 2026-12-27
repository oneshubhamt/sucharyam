# One knee bending, third round: the left knee, 0 to 120 degrees and back

Pictures: `bend3.png`, `bend3.mp4` (4.6 s, 74 KB), `adductors.png`. Rounds 1 and 2 are kept in `v1/` and `v2/`. `../` is as approved; nothing in it was changed.

**View: the misleading fault is gone. Every muscle that bends the knee now passes behind its axis at every angle.** The fault began in the atlas, so the standing man had to change again, and I found a mistake of my own in the approved man (next heading). The owner has to approve both. No physiotherapist has seen this round.

## A mistake of mine in the approved standing man
**He has no adductor muscles.** The list of things to skip in `../build.py` holds the word "duct", which also matches "ad-duct-or". Adductor longus, brevis, magnus and minimus were dropped without notice: those are the holes at the top of his inner thighs. Plantaris and abductor pollicis longus fell out the same way ("plantar", "duct").
Here the four adductors are back, straight from BodyParts3D, not moved (`extra.py`). `adductors.png`: approved, now; front, then three-quarter. The groin stays plain. **Still missing: plantaris** (a thin muscle behind the knee) **and abductor pollicis longus** (forearm); `../build.py` itself still has the fault.

## The four points
1. **Sartorius and gracilis: fixed.** Before, they straightened the knee until about 90 and 60 degrees. In the atlas, standing, both already cross the joint in front of the axis: sartorius 2.8 cm, gracilis 1.4. They are now held behind it, as fascia holds them in life, and curve forward to the shin. Semitendinosus and semimembranosus also lay too far forward near straight, and were brought back less far. Sartorius moves up to 4.2 cm just above the knee, fading out up the thigh.
2. **Kneecap: tendon now 4.45 cm** (4.43 to 4.50 as he bends), kneecap **1.7 cm** above the atlas's, not 2.0.
   Turn at 0, 30, 60, 90, 120: **7, 28, 52, 77, 101** (at 4.75 cm: 4, 25, 49, 72, 97; study: 0, 20, 40, 62, 85). A more ordinary height costs 4 to 5 degrees more turn than the study.
3. **Semimembranosus: attachment left alone.** The atlas has it on the tibia from 0.7 to 5.4 cm below the joint line, middle 3.6. So its top is just below the joint line and its lower part runs down, as you saw. I would ask the physiotherapist.
4. **Small things.** Vastus medialis's point: smoother. Slit at the outer knee from behind: a hairline is left standing, gone at 30. Dark bar between the hamstring tendons at 60: gone. A grey patch on the tract, also in the approved man: gone.

## Lever arms about the fitted axis (cm; plus bends, minus straightens)
| | 0 | 30 | 60 | 90 | 120 |
|---|---|---|---|---|---|
| Quadriceps, by the kneecap's tendon | -4.8 | -4.4 | -3.5 | -2.4 | -2.0 |
| Sartorius (before) | **0.8** (-2.8) | **1.6** (-1.9) | **2.4** (-0.9) | **3.0** (0.1) | **2.6** (1.0) |
| Gracilis (before) | **1.6** (-1.4) | **2.3** (-1.1) | **2.8** (0.1) | **3.3** (1.0) | **2.9** (2.0) |
| Semitendinosus (before) | 2.4 (1.0) | 3.0 (2.2) | 3.5 (4.1) | 3.7 (5.2) | 3.0 (5.9) |
| Semimembranosus (before) | 1.0 (0.0) | 1.6 (0.8) | 1.8 (1.7) | 2.1 (2.4) | 2.1 (2.1) |
| Biceps, long head | 1.6 | 2.3 | 3.1 | 3.8 | 4.4 |
| Biceps, short head | 1.2 | 1.5 | 2.6 | 3.3 | 3.1 |
| Calf, outer head | 2.1 | 2.1 | 2.3 | 1.9 | 2.4 |
| Calf, inner head | 2.3 | 2.4 | 2.4 | 2.4 | 2.1 |
| Popliteus | 1.4 | 1.0 | 0.6 | 0.3 | 1.2 |
| Iliotibial tract | -1.7 | -0.4 | 0.8 | 1.1 | 2.3 |

All signs are as you listed. The tract changes sign near 40 degrees. Method (`lever.py`): the muscle is cut in the plane through the axis that halves the bend; the lever is how far its middle line passes from the axis there. Kneecap tendon: the straight line from tip to tuberosity.

**Against published measurements.** I found no printed table I could open. Source 4, a review, plots them all; these ranges I read off its figures by eye (about 0.2 cm either way), leaving out its computer models:
| | near 0 | 30 | 60 | 90 | 120 |
|---|---|---|---|---|---|
| Sartorius | 1.1 to 3.5 | 1.2 to 3.2 | 1.4 to 3.2 | 3.4 to 4.2 | 4.1 |
| Gracilis | 2.3 to 4.0 | 1.9 to 3.6 | 2.1 to 3.9 | 3.6 to 4.5 | 3.3 |
| Semitendinosus | 2.7 to 3.9 | 2.9 to 4.4 | 3.6 to 5.3 | 4.7 to 5.9 | 3.0 |
| Semimembranosus | 2.1 to 4.0 | 2.2 to 4.0 | 2.4 to 4.0 | 2.1 to 3.3 | 1.3 to 1.8 |
| Biceps | 1.1 to 3.0 | 1.1 to 3.9 | 1.1 to 3.9 | 1.8 to 2.9 | 1.3 to 2.6 |
| Calf, inner head | 1.3 to 4.2 | 1.4 to 4.0 | 1.5 to 4.8 | 1.9 to 3.2 | 2.0 |
| Calf, outer head | 1.9 to 3.9 | 1.6 to 4.1 | 1.5 to 4.7 | 1.2 to 3.2 | 2.2 |

- Inside or within 0.3 cm: sartorius to 60, both calf heads, biceps to 60, semitendinosus to 60.
- **Too small:** semimembranosus from 0 to 60 (by up to 1.1), gracilis at 0 (0.7), semitendinosus at 90 (1.0), sartorius at 90 and 120 (0.4 and 1.5).
- **Too large:** long biceps at 90 and 120 (0.9 and 1.8).
- Kneecap tendon: within the published spread to 90, at its small end from there.
- Popliteus and the tract are not in that review, so nothing checks them but their signs.
- One study there (Herzog and Read) has semitendinosus at only 0.9 cm at 30; I left it out of the range.
- The four inner muscles were *aimed* at the lower edge of these ranges, so their agreement is not independent evidence.

## Measurements
| | 0 | 30 | 60 | 90 | 120 |
|---|---|---|---|---|---|
| Femur and tibia, deepest overlap, cm | 0.06 (atlas) | 0.00 | 0.00 | 0.00 | 0.00 |
| Femur and kneecap, deepest overlap, cm | 0.08 | 0.00 | 0.04 | 0.05 | 0.03 |
| Muscle into bone, deepest beyond the atlas, cm | 0.01 | 0.15 | 0.29 | 0.13 | 0.09 |
| Points more than 0.1 cm into bone beyond the atlas | 0 | 5 | 4 | 4 | 0 |
| Attachment drift, worst muscle, 95 in 100 points under, cm | 0 | 0.19 | 0.21 | 0.22 | 0.24 |
| Volume change, worst muscle, % | +2.7 | -3.0 | -3.9 | **-5.2** | **-6.0** |
| Worst stretch of an edge, times | 1.00 | 1.68 | 2.08 | 2.63 | 3.02 |
| 999 in 1000 edges under, times | 1.00 | 1.47 | 1.82 | 2.03 | 2.20 |

- **Over 5 %:** short biceps (-5.2 at 90, -6.0 at 120) and popliteus (-5.1 at 90). I tried a stronger correction; it did not help. All others stay within 3 %.
- Volumes are those of the full closed shapes in the solve; the running version is open surfaces. The stretch gathers in a narrow band just above the kneecap.
- Femur and tibia overlap by up to 0.06 cm in the first 9 degrees, coming off the atlas's own contact.
- **Size:** 134 KB gzipped, 6,930 triangles, adductors and capsule included. 3.5 ms a frame in plain JavaScript here. Not tried on a phone.

## What differs from the approved standing man (both legs)
Four adductors added. Kneecap up 1.7 cm (0.9 nearer the midline, 0.5 forward), with the ends of the quadriceps. Sartorius, gracilis, semitendinosus and semimembranosus further back at the knee (largest shifts 4.2, 3.7, 1.6 and 1.5 cm). Sartorius's tip down on the shin. The tract narrowed at its end. Flesh lines near the knee evened, vastus lateralis's raised. A plain **joint capsule, ADDED, NOT ATLAS**.

## What still looks wrong
- A small speck on the capsule, inner side.
- From the front at 90 and from behind at 120, the inner tendons stand a little away from the knee as a loop.
- At 120, close up: small ragged bits by the fibula head.
- The kneecap's surface is coarse and the tendon below it faceted. The foot is stiff.

## Method
1. **Bones** (`sdf.py`, `path.py`, `cap.py`). Axis = a cylinder fitted to the back of the atlas femur's condyles. The tibia keeps both condyles touching and follows source 1, the kneecap too; where on that path he is follows from a tendon of one length.
2. **Muscles** (`soft.py`, offline, about 7 minutes). 14 soft bodies tied to their bones, kept out of bones and neighbours. Flesh changes length and swells or thins; tendon keeps its length. Three rules I added: the calf heads stay on the soleus, the quadriceps heads stay together, the four inner tendons stay behind the axis.
3. **On a phone** (`fit.py`, `model.py`, `page.html`). Three bone weights a point and 5 prepared shapes blended by angle. No simulation. A few thin parts are drawn up to 1 cm nearer or further, to keep their right order.

Rebuild, each through `../py.sh`: `extra.py`, `sdf.py`, `path.py` (its result is kept as `path1.npz`), `cap.py` with `LT=4.45`; then `IT=36 bash all.sh capsule soft fit model measure every lever`. Look only when `done.txt` says ok.

## Sources
1. Gray and others, "A Two-Degree-of-Freedom Knee Model Predicts Full Three-Dimensional Tibiofemoral and Patellofemoral Joint Motion During Functional Activity" (from PubMed, [DOI](https://doi.org/10.1007/s10439-022-03048-2)). Full text read. The largest angle measured was not stated there, so values near 120 may be extrapolated.
2. DeFrate and others, "The biomechanical function of the patellar tendon during in-vivo weight-bearing flexion" (from PubMed, [DOI](https://doi.org/10.1016/j.jbiomech.2006.08.009)). Abstract only.
3. Akgün and Agirman, "Associations between Anterior Cruciate Ligament Injuries and Patella Alta and Trochlear Dysplasia in Adults Using Magnetic Resonance Imaging" (from PubMed, [DOI](https://doi.org/10.1055/s-0040-1702198)). Abstract only: healthy tendon 4.45 cm.
4. Chen and Franklin, "Muscle Moment Arm-Joint Angle Relations in the Hip, Knee, and Ankle: A Visualization of Datasets", 2025 ([DOI](https://doi.org/10.1007/s10439-025-03735-w), open access). Figs 5, 6 and 7 read.

Shapes: BodyParts3D, The Database Center for Life Science, CC BY 4.0. Flesh and tendon labels: Z-Anatomy, CC BY-SA 4.0, changed here at vastus lateralis; adductor magnus's is mine, on general anatomy.

## Beyond the knee (judgement, not tested)
Ankle and elbow should carry over. The hip is likely, with more work: broad gluteal sheets, the groin, and muscles crossing hip and knee together, whose prepared shapes must cover both angles. Sitting needs it. The shoulder is the real risk. **Check lever arms first at every new joint:** standing, the atlas looked right and was wrong about what these muscles do.

---
## Round 4: missing muscles, inventory, picture of the man

Added from the atlas (`extra.py`), standing exactly where the atlas has them:
- **plantaris**: solved with the calf heads, tied to the femur and to the heel tendon's height. Lever arm at 0/30/60/90/120: 1.48, 1.72, 1.95, 2.29, 2.22 cm (bends the knee throughout). Attachment drift at most 0.08 cm. It loses 7 % of its volume at 90 and 13 % at 120, hidden between the calf heads.
- **abductor pollicis longus, extensor pollicis brevis**: still; cut where our own hand begins.
- **external intercostals**: still. Not asked for: found by the inventory. The atlas gives them no side in their name, so they had been passed over; they show in the armpit, between the points of serratus, behind the collar bone and between the last ribs.
Where flesh turns to tendon on plantaris and the two thumb muscles is general anatomy, not from the atlas.

`inventory.py` -> `INVENTORY.md`: 228 shapes on the left and midline, 112 in the figure, 116 left out, each with a reason. Muscles come from the atlas's class tree, by whole name. It fails on a missing reason, on a reason for something not in the atlas or already in the figure, and on a "deep" muscle that would show. Tried: taking out piriformis's reason, misspelling supinator, and dropping plantaris from the figure each made it fail.
Two deep shapes peep through slits that the atlas leaves open, because it lacks the muscles that close them: the diaphragm (flank, between the last two ribs) and rectus capitis posterior major (nape). Left out; the slits remain.

`man-now.png` (`man-now.js`): the standing man, scale of `../standing.png`, muscle in one colour. Rectus abdominis, latissimus dorsi and the thoracolumbar fascia are still Z-Anatomy's (CC BY-SA 4.0).

Added to the man: 160 KB gzipped (134 before), 9,308 triangles. The others' figures moved little on re-solving: worst stretch 3.32 at 120 (vastus intermedius, underneath), short biceps -6.2 % and popliteus -4.7 % volume at worst, muscle into bone at most 0.22 cm. `bend3.png` and `bend3.mp4` were not made again; they show round 3, without plantaris. Round 3's files are in `v3/`.

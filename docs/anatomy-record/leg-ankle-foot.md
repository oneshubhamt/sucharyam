# Lower leg, ankle and foot: notes

102 parts, left side: 28 bones, 35 muscles, 1 tendon, 31 ligaments, 5 retinacula, 2 parts of the plantar fascia. All closed; `save` finds no faults; about 109,000 triangles. **No physiotherapist has checked any of it.** "General anatomy" below means textbook knowledge of the agent's own, not a book opened for this work.

Run: `bash ../kit/run.sh build.py` (about 2.6 minutes; `-2` … `-5` starts from a later step with what is in `steps/`). Then `sheets.py` (pictures), `measure.py` and `moved.py` (the numbers here; kept in `measure.txt`, `moved.txt`).

## How the shapes were made

- **Bellies** start from the library's own shapes on a 1 mm grid (0.7 mm in the foot). Where two claimed the same place, the border runs halfway. Empty space inside the leg's own outline was then given to the muscles that lacked flesh, until each had about its published volume or met a neighbour. The outline of the leg did not grow. Muscles before the interosseous membrane stay before it, those behind it behind.
- **Tendons** run along the library's middle lines, or stated bony points where the library was wrong or stopped short, pulled taut over bones and ligaments and kept off one another.
- **Ligaments, retinacula, fascia** are sheets between stated places on the bones, tightened over what lies beneath. None comes from Z-Anatomy or any other model; none was looked at.

## Every structure, and what became of it

| Structure | What became of it |
|---|---|
| Talus, calcaneus, navicular, cuboid, 3 cuneiforms, 5 metatarsals, 14 phalanges, 2 sesamoids | 4.0; drawn back by at most 0.19 cm where two ran into each other (lateral cuneiform and cuboid worst) |
| Gastrocnemius (2 heads), soleus, tibialis anterior and posterior, EHL, EDL, fibularis longus and brevis, FDL, FHL | 4.0, corrected (table below) |
| Plantaris, fibularis tertius | Ours, along the library's lines |
| Popliteus | The thigh agent's; used as a neighbour only |
| Calcaneal tendon | Ours, along the library's |
| Abductor hallucis, FDB, abductor digiti minimi, quadratus plantae, 4 lumbricals, FHB (2 heads), adductor hallucis (oblique), FDMB, EHB | 4.0, corrected |
| EDB | 3.0, corrected |
| Adductor hallucis (transverse), 3 plantar interossei | Ours, where the library has them |
| 4 dorsal interossei | Ours: in neither release |
| Opponens digiti minimi | Left out: an inconstant slip of FDMB; the library's is 0.4 cm³ |
| Interosseous membrane; anterior, posterior, interosseous and inferior transverse tibiofibular | Ours |
| Anterior and posterior talofibular, calcaneofibular | Ours |
| Deltoid: tibionavicular, tibiospring, tibiocalcaneal, superficial and deep posterior tibiotalar, anterior tibiotalar | Ours |
| Spring ligament, 3 parts; bifurcate; dorsal calcaneocuboid; talonavicular; cervical; interosseous talocalcaneal | Ours |
| Long and short plantar | Ours |
| Dorsal and (medial) plantar cuneonavicular, dorsal and plantar tarsometatarsal, Lisfranc; plantar plates; deep transverse metatarsal | Ours, plain |
| Extensor retinacula (superior, inferior), flexor retinaculum, fibular retinacula (superior, inferior) | Ours |
| Plantar fascia: central part with 5 slips, lateral part | Ours |
| **Left out:** collateral ligaments of the toe joints, intercuneiform and other small dorsal/plantar ties, medial/lateral/posterior talocalcaneal ligaments | Tiny; the bones there touch. Easy to add with `across()` in `liga.py` |
| **Left out:** ligaments of the *upper* tibiofibular joint | At the knee: whoever does the knee should have them |
| **Left out:** joint cartilages | The library's bones meet with no gap, so a cartilage would have to be cut out of them |
| **Left out:** fascia of the leg and its septa, medial part of the plantar fascia, tendon sheaths, heel pad, bursae, digital pulleys, vessels and nerves | Would hide, or are not in the brief |

## Departures from the library

| What | How much | Why | Sure? |
|---|---|---|---|
| Soleus | 320 to 430 cm³; flesh moved 0.7 cm or less over 95 in 100 of it, 0.8 at most | The library left up to 1.5 cm of nothing between it and the deep muscles, and it was smaller than both gastrocnemius heads together; published, soleus is 55 % of the three [2] | Fairly |
| Gastrocnemius | Medial 309 to 256, lateral 216 to 148 cm³, on the deep face; outside unchanged | As above; the library's lateral head was 1.5 times the published size | Fairly |
| Gastrocnemius, lateral head, top | Origin remade as a flat tendon | The thin library shape fell apart at the condyle | Fairly |
| Tibialis posterior | 50 to 96 cm³, 1.3 cm at most | Same empty space | Fairly |
| Fibularis brevis, EHL, FHL | 13 to 24; 7 to 16; 55 to 65 cm³ | As above | Fairly |
| Tibialis anterior, EDL, fibularis longus, FDL | 112 to 100; 39 to 38; 62 to 51; 44 to 31 cm³ | Lost what lay inside bone or a neighbour | Yes |
| Tibialis posterior's tendon | Up to about 1 cm nearer the bone | Hung in the air beside the talus | Yes |
| Fibular tendons at the outer ankle | About 1 cm outwards | Ran behind the talus, not in the groove behind the lateral malleolus | Yes |
| FHL | Round the talus, under the sustentaculum | Cut through the talus | Yes |
| EHL | 0.9 cm longer | Stopped short of the distal phalanx | Yes |
| Fibularis tertius | Slip to the fourth metatarsal added | Found in every one of the muscles in 82 legs [5] | Fairly |
| Plantaris | 33 to 5 cm³ | Several times too big (general anatomy) | Fairly |
| Small muscles of the foot | Abductor hallucis 9 to 20, abductor digiti minimi 4 to 10, quadratus plantae 4 to 9, adductor hallucis oblique 5 to 11 cm³ | MRI of 26 young men [4] | Sizes fairly; borders no |
| Long plantar ligament | Remade | A large slip ran to the first metatarsal; textbooks have 2 to 4 (at times 5) | Fairly |

## Measured against published numbers

**Volumes, cm³.** Ward's are masses of 21 old donors' legs (mean age 83) [1], here divided by 1.056; Fukunaga's are MRI of 12 healthy adults [3]. **Handsfield 2014 was opened only as an abstract; its table of volumes was not reachable, and none of its numbers is used.**

| Muscle | Ours | Ward 2009, old | Fukunaga 1992, healthy |
|---|---|---|---|
| Soleus | 430 | 261 | 489 |
| Gastrocnemius medial / lateral | 256 / 148 | 107 / 59 | 245 / 140 |
| Tibialis anterior | 100 | 76 | 143 |
| Tibialis posterior | 96 | 55 | |
| FHL / FDL | 65 / 31 | 37 / 19 | |
| Fibularis longus / brevis | 51 / 24 | 55 / 23 | |
| EDL / EHL | 38 / 16 | 39 / 20 | |

The front and outer groups came out **small for a young man** (the leg's outline allows no more): about old-age size beside a young man's calf. The volumes aimed at for the deep muscles are Ward's, raised by the ratio seen in the calf: our estimate.

| Foot | Ours | Kusagawa 2023 (mean ± SD) [4] |
|---|---|---|
| Abductor hallucis | 19.6 | 20.9 ± 4.4 |
| FDB | 13.4 | 16.7 ± 3.3 |
| Abductor digiti minimi | 10.1 | 15.5 ± 2.9 |
| Quadratus plantae | 9.3 | 11.0 ± 2.6 |
| FHB, both heads | 8.3 | 12.7 ± 2.4 |
| Adductor hallucis, oblique / transverse | 11.1 / 1.4 | 13.0 ± 2.2 / 1.3 ± 0.5 |

**Belly lengths, cm** (ours; Ward in brackets): gastrocnemius medial 27.1 (26.9), lateral 25.0 (22.4), soleus 29.8 (40.5, measured differently), tibialis anterior 22.0 (26.0), posterior 20.9 (31.0), EDL 26.6 (29.0), EHL 14.3 (24.3), FHL 20.3 (26.9), FDL 17.1 (27.3), fibularis longus 21.1 (27.1), brevis 16.2 (23.8). Ours stop where flesh is coloured as tendon, so they are shorter; **EHL, FDL, tibialis posterior and fibularis brevis are probably too short at their upper ends**, as in the library.

**Lever arms, cm, standing.** Every sign is right.

| | Ankle (plus: foot down) | Subtalar (minus: sole inwards) | Published subtalar, mean [6] |
|---|---|---|---|
| Calcaneal tendon | +4.2 | −0.7 | −0.53 |
| FHL / FDL | +2.5 / +2.3 | −2.0 / −2.5 | |
| Tibialis posterior | +1.6 | −2.3 | −1.91 |
| Fibularis longus / brevis | +1.1 / +1.0 | +2.1 / +2.1 | +2.18 / +2.05 |
| Tibialis anterior | −2.7 | −0.3 | −0.38 |
| EHL / EDL / fibularis tertius | −3.4 / −3.9 / −2.8 | +0.7 / +2.5 / +2.3 | |

The ankle hinge is taken through the malleoli's tips; the subtalar one rises 42° and points 16° inwards of the foot (general anatomy). At the knee the gastrocnemius heads and plantaris pass 2.7, 2.6 and 2.3 cm behind the hinge: they bend it.

**Ligaments, cm** (whole shape, its ends on the bone included): anterior talofibular 1.8 × 0.8; posterior talofibular 2.6 × 0.5; calcaneofibular 3.1 × 0.6. Studies found by search (summaries, not the papers) give 1.4 to 1.9, 2.1 to 2.5 and 1.8 to 2.8: ours are at the long end. Bifurcate, long limb 1.7 (2.1 [7]). Spring, superomedial part 3.3 × 1.4 (3.3 to 4.3 long [8]), 0.33 thick (0.32 [9]). Retinacula 0.1 thick, the inferior extensor 0.15 (0.1 [10]). Plantar fascia at the heel 1.5 wide, 0.3 thick (1.5 and 0.28, from a search summary of Chen 2014).

## Still wrong or doubtful

1. **Front and outer muscles small, some bellies starting low** (above).
2. **Borders between the third-layer muscles of the sole** (FHB, adductor hallucis) are lumpy and partly guessed; so is quadratus plantae's lateral head.
3. **Extensor expansions of the toes** are one broad band; the central and side slips are not split.
4. **Tibialis posterior's slips:** three to five bones are shown; the lateral ones are the least sure. **Tibionavicular ligament** ends 1.6 cm from the navicular's tuberosity; published 1.0 [11].
5. **Inferior extensor retinaculum:** a plain Y; its loops round the tendons are not made. Its surface is a little rough where the limbs meet.
6. **Long plantar ligament** runs straight, clear of the hollow under the calcaneus; quadratus plantae overlaps it by 0.3 cm.
7. **Medial malleolus looks short** beside the lateral one (tip 1.9 cm higher; about 1 cm is usual, general anatomy). The tibia is the thigh agent's: not touched.
8. **Overlaps over 0.2 cm** remain in 13 places, at most 0.47 (a slip of the plantar fascia in adductor hallucis); **into bone** over 0.2 cm: gastrocnemius' lateral origin 0.34, EDB 0.33, adductor hallucis 0.24, calcaneal tendon's end 0.24, FHL 0.22, tibiocalcaneal and Lisfranc 0.23. List: `measure.txt`.
9. Upper ends of the flexor and extensor tendons on the smallest toes are drawn at least 0.12 cm thick, a little thicker than life.
10. **Flesh and tendon** follow the standing man's lines where they exist; those of the foot are ours, from general anatomy. The sole's adductors are all flesh.
11. **Nerve roots** differ between textbooks by a segment; one common set is given, from general anatomy.

**`group`:** plantaris fits none (left empty; it bends knee and ankle with gastrocnemius). Fibularis tertius is under *peroneals*, though it lies in front and helps lift the foot. EDB and EHB are under *foot-muscles*, though they straighten toes.

## Questions for a physiotherapist

1. Do the inferior extensor retinaculum's limbs, and the superior fibular retinaculum, run as you know them?
2. Does the third layer of the sole read rightly from below?
3. Is one band for the anterior talofibular ligament enough, or should its two be shown?
4. Should exercises that lift the foot light fibularis tertius too?

## Sources

1. [Ward 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2650051/): table read through a web reader. 2. [Fukutani 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7547585): shares of soleus and gastrocnemius in 126 people; same. 3. [Fukunaga 1992](https://doi.org/10.1002/jor.1100100623): abstract. 4. [Kusagawa 2023](https://doi.org/10.1186/s13047-023-00676-2): abstract, and table through a web reader. 5. [Rourke 2007](https://doi.org/10.1002/ca.20500): abstract. 6. [Klein 1996](https://doi.org/10.1016/0021-9290(95)00025-9): abstract. 7. [Edama 2019](https://doi.org/10.1007/s00276-018-2089-y) and [Kafka 2019](https://doi.org/10.7759/cureus.3847): abstracts. 8. [Patil 2007](https://doi.org/10.3113/FAI.2007.0927): abstract. 9. [Mengiardi 2005](https://doi.org/10.1148/radiol.2371041065): abstract. 10. [Stecco 2010](https://doi.org/10.1159/000290225): abstract. 11. [Campbell 2014](https://doi.org/10.2106/JBJS.M.00870): abstract. Also [Handsfield 2014](https://doi.org/10.1016/j.jbiomech.2013.12.002), abstract only. Found through PubMed, except 1 and 2.

Shapes: BodyParts3D 4.0 and 3.0, CC BY 4.0.

# Lower leg, ankle and foot: notes

105 parts, left side: 29 bones (the **tibia** among them: when the regions are joined, this one is used), 35 muscles, 1 tendon, 32 ligaments, 5 retinacula, 3 parts of the plantar fascia. All closed; `save` finds no faults; about 120,000 triangles. **No physiotherapist has checked any of it.** "General anatomy" below means textbook knowledge of the agent's own, not a book opened for this work.

Run: `bash ../kit/run.sh build.py` (2.5 to 3.5 minutes, as the machine is busy or not; `-2` … `-5` starts from a later step with what is in `steps/`). Then `sheets.py` (pictures), `measure.py` and `moved.py` (the numbers here; kept in `measure.txt`, `moved.txt`).

## The examiner's findings, and what was done

Each was checked on the shapes first. None was found wrong. Heights are cm above the ankle joint; the numbers are in `measure.txt`, under "the examiner's places".

| Finding | Done? | How checked |
|---|---|---|
| A1 Inner malleolus short, back half missing | Yes. Front colliculus down to −1.4 (was −0.6), a back one to −1.0, groove between to −0.8, groove behind for tibialis posterior. The tibia is untouched above +4, closed, 0.05 clear of the talus | Tips now 1.1 apart; views from four sides |
| Deltoid, flexor retinaculum, tendons fitted to it | Yes. Tibiotalar parts from the groove and back colliculus, the others from the front one | Sheet 3; tibialis posterior within 0.1 of bone from +2 to −0.4 |
| A2 Abductor hallucis swallowed two tendons | Yes. It lies inside and below both; 18 cm³ | Cuts every 0.5 to 1 cm; the tendons meet it on 3 of 6 sides at most |
| A3 Tibialis posterior and flexor digitorum longus crossed at the malleolus | Yes. They cross 7.4 above its lower end (published 7.5 ± 2.1 [12]) | Centres of both tendons, height by height |
| B1 Fibular tendons off the lateral malleolus | Yes | Brevis 0.05 to 0.1 from bone, longus 0.2 or less from brevis |
| B2 Quadratus plantae on both sides of the ligaments | Yes: all on the sole side | Cut at z 8.4 |
| B3 Flexor hallucis brevis, adductor hallucis lumpy | Yes, but small. Two even heads (3.1 and 2.9 cm³), the long flexor's tendon between them | Cuts; sheet 2 |
| B4 Empty wedge before the membrane | Yes, but for a thin gap high up | Cuts at 32 to 12 |
| B5 Fibularis tertius lit by heel raises | Yes: now `toe-extensors` | |
| B6 Bones without texts | Yes, all 29 | Read through; none empty |
| C Flat border of flesh and tendon | Yes: slanting or pointed | Sheet 1 |
| C Two nerves; Latin of the tibiospring part; square end of tibialis posterior; slip from hallucis to digitorum | Yes; the slip by a sentence [13] | |
| Soleus thin from behind | Yes: the calcaneal tendon's sheet is 0.6 to 0.9 narrower above | Sheet 1 |
| "Worth making" | Medial plantar fascia and dorsal intercuneiform ties made. **Ankle cartilage not:** no room between the bones | |

Found on the way and put right: flexor hallucis longus swallowed the tendon of tibialis posterior at 6 to 8; flexor digitorum brevis' tendons ran deep to those of longus along the metatarsals; the first lumbrical lay in its tendon.

## How the shapes were made

- **Bellies** start from the library's own shapes on a 1 mm grid (0.7 mm in the foot). Where two claimed the same place, the border runs halfway. Empty space inside the leg's own outline was then given to the muscles that lacked flesh, until each had about its published volume or met a neighbour. The outline of the leg did not grow. Muscles before the interosseous membrane stay before it, those behind it behind.
- **Tendons** run along the library's middle lines, or stated bony points where the library was wrong or stopped short, pulled taut over bones and ligaments and kept off one another.
- **Ligaments, retinacula, fascia** are sheets between stated places on the bones, tightened over what lies beneath. None comes from Z-Anatomy or any other model; none was looked at.

## Every structure, and what became of it

| Structure | What became of it |
|---|---|
| Tibia | The thigh region's, with the inner malleolus made whole (`tibia.py`) |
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
| Dorsal and (medial) plantar cuneonavicular, dorsal intercuneiform and cuneocuboid, dorsal and plantar tarsometatarsal, Lisfranc; plantar plates; deep transverse metatarsal | Ours, plain |
| Extensor retinacula (superior, inferior), flexor retinaculum, fibular retinacula (superior, inferior) | Ours |
| Plantar fascia: central part with 5 slips, medial and lateral parts | Ours |
| **Left out:** collateral ligaments of the toe joints, the small plantar ties between cuneiforms, medial/lateral/posterior talocalcaneal ligaments | Tiny; the bones there touch. Easy to add with `across()` in `liga.py` |
| **Left out:** ligaments of the *upper* tibiofibular joint | At the knee: the thigh region's, by the coordinator's word |
| **Left out:** joint cartilages | The library's bones meet with no gap, so a cartilage would have to be cut out of them |
| **Left out:** fascia of the leg and its septa, tendon sheaths, heel pad, bursae, digital pulleys, vessels and nerves | Would hide, or are not in the brief |

## Departures from the library

| What | How much | Why | Sure? |
|---|---|---|---|
| Soleus | 320 to 418 cm³; flesh moved 0.7 cm or less over 95 in 100 of it, 0.8 at most | The library left up to 1.5 cm of nothing between it and the deep muscles, and it was smaller than both gastrocnemius heads together; published, soleus is 55 % of the three [2] | Fairly |
| Gastrocnemius | Medial 309 to 254, lateral 216 to 146 cm³, on the deep face; outside unchanged | As above; the library's lateral head was 1.5 times the published size | Fairly |
| Gastrocnemius, lateral head, top | Origin remade as a flat tendon | The thin library shape fell apart at the condyle | Fairly |
| Tibialis posterior | 50 to 89 cm³, 1.3 cm at most | Same empty space | Fairly |
| Fibularis brevis, EHL, FHL | 13 to 21; 7 to 15; 55 to 55 cm³. Brevis and EHL also reach about 4 cm further up the fibula, FDL and tibialis posterior 2 to 3 cm further up | As above; the library's stop short of their textbook origins | Fairly; upper ends less |
| Tibialis anterior, EDL, fibularis longus, FDL | 112 to 115; 39 to 46; 62 to 59; 44 to 36 cm³ | Lost what lay inside bone or a neighbour, filled in to the membrane | Yes |
| Tibialis posterior's tendon | Up to about 1 cm nearer the bone, crossing before FDL well above the ankle | Hung in the air beside the talus; crossed too low | Yes |
| Fibular tendons at the outer ankle | About 1 cm outwards | Ran behind the talus, not in the groove behind the lateral malleolus | Yes |
| FHL | Round the talus, under the sustentaculum | Cut through the talus | Yes |
| EHL | 0.9 cm longer | Stopped short of the distal phalanx | Yes |
| Fibularis tertius | Slip to the fourth metatarsal added | Found in every one of the muscles in 82 legs [5] | Fairly |
| Plantaris | 33 to 5 cm³ | Several times too big (general anatomy) | Fairly |
| Small muscles of the foot | Abductor hallucis 9 to 18, abductor digiti minimi 4 to 10, quadratus plantae 4 to 7, adductor hallucis oblique 5 to 11 cm³ | MRI of 26 young men [4] | Sizes fairly; borders no |
| Long plantar ligament | Remade | A large slip ran to the first metatarsal; textbooks have 2 to 4 (at times 5) | Fairly |

## Measured against published numbers

**Volumes, cm³.** Ward's are masses of 21 old donors' legs (mean age 83) [1], here divided by 1.056; Fukunaga's are MRI of 12 healthy adults [3]. **Handsfield 2014 was opened only as an abstract; its table of volumes was not reachable, and none of its numbers is used.**

| Muscle | Ours | Ward 2009, old | Fukunaga 1992, healthy |
|---|---|---|---|
| Soleus | 418 | 261 | 489 |
| Gastrocnemius medial / lateral | 254 / 146 | 107 / 59 | 245 / 140 |
| Tibialis anterior | 115 | 76 | 143 |
| Tibialis posterior | 89 | 55 | |
| FHL / FDL | 55 / 36 | 37 / 19 | |
| Fibularis longus / brevis | 59 / 21 | 55 / 23 | |
| EDL / EHL | 46 / 15 | 39 / 20 | |

The front and outer groups fill all the room the leg's outline allows. **Tibialis anterior is still a fifth smaller** than a young man's. The volumes aimed at for the deep muscles are Ward's, raised by the ratio seen in the calf: our estimate.

| Foot | Ours | Kusagawa 2023 (mean ± SD) [4] |
|---|---|---|
| Abductor hallucis | 18.4 | 20.9 ± 4.4 |
| FDB | 12.0 | 16.7 ± 3.3 |
| Abductor digiti minimi | 10.0 | 15.5 ± 2.9 |
| Quadratus plantae | 7.4 | 11.0 ± 2.6 |
| FHB, both heads | 6.0 | 12.7 ± 2.4 |
| Adductor hallucis, oblique / transverse | 11.0 / 1.6 | 13.0 ± 2.2 / 1.3 ± 0.5 |

**Belly lengths, cm** (ours; Ward in brackets): gastrocnemius medial 27.0 (26.9), lateral 24.9 (22.4), soleus 30.1 (40.5, measured differently), tibialis anterior 24.9 (26.0), posterior 24.8 (31.0), EDL 28.9 (29.0), EHL 21.6 (24.3), FHL 22.9 (26.9), FDL 21.7 (27.3), fibularis longus 23.4 (27.1), brevis 21.2 (23.8). Ours stop where flesh is coloured as tendon, so they are a little shorter.

**Lever arms, cm, standing.** Every sign is right.

| | Ankle (plus: foot down) | Subtalar (minus: sole inwards) | Published subtalar, mean [6] |
|---|---|---|---|
| Calcaneal tendon | +4.3 | −0.7 | −0.53 |
| FHL / FDL | +2.6 / +2.2 | −2.0 / −2.9 | |
| Tibialis posterior | +1.8 | −2.3 | −1.91 |
| Fibularis longus / brevis | +0.9 / +0.9 | +2.1 / +2.1 | +2.18 / +2.05 |
| Tibialis anterior | −3.0 | −0.3 | −0.38 |
| EHL / EDL / fibularis tertius | −3.8 / −4.2 / −3.1 | +0.7 / +2.5 / +2.3 | |

The ankle hinge is taken through the malleoli's tips; the subtalar one rises 42° and points 16° inwards of the foot (general anatomy). At the knee the gastrocnemius heads and plantaris pass 2.5, 2.6 and 2.3 cm behind the hinge: they bend it.

**Ligaments, cm** (whole shape, its ends on the bone included): anterior talofibular 1.8 × 0.8; posterior talofibular 2.6 × 0.5; calcaneofibular 3.1 × 0.6. Studies found by search (summaries, not the papers) give 1.4 to 1.9, 2.1 to 2.5 and 1.8 to 2.8: ours are at the long end. Bifurcate, long limb 1.7 (2.1 [7]). Spring, superomedial part 3.3 × 1.4 (3.3 to 4.3 long [8]), 0.33 thick (0.32 [9]). Retinacula 0.1 thick, the inferior extensor 0.15 (0.1 [10]). Plantar fascia at the heel 1.5 wide, 0.3 thick (1.5 and 0.28, from a search summary of Chen 2014).

## Still wrong or doubtful

1. **Tibialis anterior, EHL, and flexor hallucis brevis, quadratus plantae and FDB in the foot are small**; there is no room for more without a fuller outline. Fibularis longus has a thin edge behind at 20 to 28.
2. **Third-layer muscles of the sole** are smooth now, but plain; where their borders run is partly guessed. Abductor hallucis goes over to its tendon rather bluntly.
3. **Extensor expansions of the toes** are one broad band; the central and side slips are not split.
4. **Tibialis posterior's slips:** three to five bones are shown; the lateral ones are the least sure. **Tibionavicular ligament** ends 1.6 cm from the navicular's tuberosity; published 1.0 [11].
5. **Inferior extensor retinaculum:** a plain Y; its loops round the tendons are not made. Its surface is a little rough where the limbs meet.
6. **Long plantar ligament** runs straight, clear of the hollow under the calcaneus; quadratus plantae overlaps it by 0.2 cm.
7. **Inner malleolus:** its form is general anatomy, not a measured bone; the two colliculi are perhaps a little too distinct.
8. **Overlaps of 0.2 cm or more** remain in 10 places, at most 0.29 (tarsometatarsal ligaments in EDB); **into bone** over 0.2 cm: gastrocnemius' lateral origin 0.34, EDB 0.32, medial plantar fascia 0.29, adductor hallucis 0.28, calcaneal tendon's end 0.25, deep posterior tibiotalar 0.24, tibiocalcaneal 0.23, Lisfranc 0.22. List: `measure.txt`.
9. Upper ends of the flexor and extensor tendons on the smallest toes are drawn at least 0.12 cm thick, a little thicker than life.
10. **Flesh and tendon** follow the standing man's lines where they exist; those of the foot are ours, from general anatomy. The sole's adductors are all flesh.
11. **Nerve roots** differ between textbooks by a segment; one common set is given, from general anatomy.

**`group`:** plantaris fits none (left empty, by the coordinator's word). Fibularis tertius is under *toe-extensors*, whose belly it shares: under *peroneals* it would light falsely in heel raises. It still helps to turn the sole out. EDB and EHB are under *foot-muscles*, though they straighten toes.

## Questions for a physiotherapist

1. Do the inferior extensor retinaculum's limbs, and the superior fibular retinaculum, run as you know them?
2. Does the third layer of the sole read rightly from below?
3. Is one band for the anterior talofibular ligament enough, or should its two be shown?
4. Does the inner malleolus, with its two ends, read rightly?

## Sources

1. [Ward 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2650051/): table read through a web reader. 2. [Fukutani 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7547585): shares of soleus and gastrocnemius in 126 people; same. 3. [Fukunaga 1992](https://doi.org/10.1002/jor.1100100623): abstract. 4. [Kusagawa 2023](https://doi.org/10.1186/s13047-023-00676-2): abstract, and table through a web reader. 5. [Rourke 2007](https://doi.org/10.1002/ca.20500): abstract. 6. [Klein 1996](https://doi.org/10.1016/0021-9290(95)00025-9): abstract. 7. [Edama 2019](https://doi.org/10.1007/s00276-018-2089-y) and [Kafka 2019](https://doi.org/10.7759/cureus.3847): abstracts. 8. [Patil 2007](https://doi.org/10.3113/FAI.2007.0927): abstract. 9. [Mengiardi 2005](https://doi.org/10.1148/radiol.2371041065): abstract. 10. [Stecco 2010](https://doi.org/10.1159/000290225): abstract. 11. [Campbell 2014](https://doi.org/10.2106/JBJS.M.00870): abstract. 12. [Demir 2023](https://consensus.app/papers/details/w:0cb05136-59e2-47ef-8d7e-32d66d01ba36/), 13. [Beğer 2018](https://consensus.app/papers/details/w:dcebd038-3095-4980-8df3-75b22c774e61/), and Fojtík 2025 for the deltoid's ends on the malleolus: as the examiner's report gives them, not opened by this maker. Also [Handsfield 2014](https://doi.org/10.1016/j.jbiomech.2013.12.002), abstract only. Found through PubMed, except 1 and 2.

Shapes: BodyParts3D 4.0 and 3.0, CC BY 4.0.

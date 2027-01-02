# The wrist and hand, left side: notes

2 January 2027. The wrist and hand from the lower quarter of the forearm down. `parts.npz` and `parts.json` hold only what is new or changed; everything else stays as in `master/arm`, with the same ids. Space: the man's own (cm; x to his left = thumb side, y up, z to the palm). What was wrong: `FINDINGS.md`. **No physiotherapist or hand therapist has checked any of this.**

## To run

`bash make.sh` makes everything from `master/arm/parts.npz`, in steps (about 15 to 25 minutes on this shared machine; each step under 4, its result kept in `w/`, so a pause loses nothing). Then `build.py` gathers, `checks.py` measures (`checks.txt`), `pictures.py` draws the three sheets.

| File | What |
|---|---|
| `joints.py` → `joints.json` | middles and axes of all joints, hand to shoulder; lengths |
| `field.py` | shapes as distance fields: a part is said as a rule, cut free of its neighbours, then given a skin. This is why parts lie side by side and not through each other |
| `frames.py` | says a place on a bone: which bone, how far along, which way round |
| `tendons.py` | the long tendons, as lines along the bones |
| `bands.py` | cartilage, plates, ligaments, pulleys, hoods, retinacula |
| `muscles.py` | the hand's own muscles, the palm's sheet |
| `hand_words.py` | the words |

**To change something,** change the numbers that say where it runs (for instance `TUN` for the tendons in the tunnel), run its step and what comes after it, and `build.py`. Nothing was moved by hand. Ids: none removed; new ones are listed below.

## For the whole: three things to know

1. **The bones are not moved.** The library's hand bones touch each other, so they already hold the thickness of their cartilage. The cartilage here is their outermost 0.7 mm, lifted by 0.15 mm so that it shows. It is *inside* the bone's outline by design.
2. **The long muscles are one part each, belly and tendons together,** as before. Above about y 84 they are the library's own flesh, given a finer skin; below it they are ours.
3. **The old `annular` and sheath part is split.** `fibrous-sheaths-of-fingers` is now A2 and A4 alone; A1, A3 with A5, and the crossed slips are parts of their own, so that A1 (trigger finger) can be shown by itself.

## New parts

Cartilage (5): wrist joint, carpal joints, thumb's base, knuckles, finger joints. Pulleys (3): `annular-pulleys-a1-of-fingers`, `annular-pulleys-a3-and-a5-of-fingers`, `cruciform-pulleys-of-fingers`. Hood: `extensor-hood-thumb`. Bones (2): the thumb's sesamoids. Ligaments: anterior oblique, dorsoradial, posterior oblique and intermetacarpal of the thumb; short radiolunate; triquetrocapitate; palmar and dorsal radioulnar; pisohamate; pisometacarpal; palmar carpal (roof of Guyon's canal); short bands at the metacarpals' bases, palm and back; superficial transverse metacarpal. Tendon: `intertendinous-connections-of-extensor-digitorum`.

## The joints (`joints.json`)

- **How found.** Knuckles: a ball fitted to the metacarpal head. Middle and end joints and the thumb's: a cylinder fitted to the round end. The thumb's base: a saddle fitted to the trapezium; its two axes lie where the measured ones do, bending axis in the trapezium, the other in the metacarpal, not square to each other nor meeting (Hollister 1992, abstract). Wrist: a ball on the head of the capitate. Each entry says how, and how well the surface fits (0.2 to 0.5 mm).
- **Least sure:** the give at the base of ring and little finger (an estimate), the wrist's side-tilt axis (taken square to the other; in life oblique), and the elbow's middle from side to side (by perhaps 3 mm).
- **Signs.** A right-hand turn about `axis` is the movement named in `plus`. `now` is how far the bones stand from 0.
- **The wrist's 0, checked at the clothed arm's maker's word.** Against the *shaft of the radius* the old 0 was right: the middle metacarpal stands 1.7 degrees to the little finger's side of it (2.0 to -0.8 by other ways of taking the shaft). But the radius slants in the forearm. Against the line from the elbow's middle to the wrist's, which is the forearm for a goniometer and for the figure's skeleton, it stands **5.1 degrees to the little finger's side.** The file now counts from that line, and gives the angle to the radius beside it (`now_to_radius`). I get 5.1 in all, where the clothed arm's maker put 5.3 *on top of* the old 1.7: with his own script, turning by 3.3 more brought the bone in line to 0.3 degrees and 5.3 overshot by 2.3. `hands/form` works from its own, older copy of `joints.json`: there `HAND_LEANS` should be 3.3, or 0 once the new file is copied in. **The bones themselves need not move:** 5 degrees to the little finger's side is where a relaxed hand hangs. In bending the two ways differ by 0.3 only.

## Lengths, beside published ones (mm)

| | Metacarpal: he | men, two groups [1] | 66 adults [2] | First phalanx: he, [2] | Middle: he, [2] | End: he, [2] |
|---|---|---|---|---|---|---|
| Thumb | 47.7 | 46.8, 48.8 | 46.2 | 31.0, 31.6 | | 24.8, 21.7 |
| Index | 71.1 | 69.5, 73.2 | 68.1 | 40.0, 39.8 | 25.3, 22.4 | 19.1, 15.8 |
| Middle | 68.3 | 67.8, 72.4 | 64.6 | 44.8, 44.6 | 30.3, 26.3 | 18.4, 17.4 |
| Ring | 60.9 | 58.3, 62.2 | 58.0 | 41.9, 41.4 | 29.6, 25.7 | 15.7, 17.3 |
| Little | 56.5 | 54.6, 57.4 | 53.7 | 34.3, 32.7 | 22.3, 18.1 | 16.2, 16.0 |

[1] table 1 of [PMC2649659](https://pmc.ncbi.nlm.nih.gov/articles/PMC2649659), left hands, European-American and African-American men. [2] Buryanov and Kotiuk 2010, read by `hands/spec`, men and women together; I could not open it.
**With the specification I agree:** an ordinary man's hand, middle phalanges 3 to 4 mm long, thumb's and index finger's end phalanx 3 mm long. Its bone lengths and mine differ by 0.6 mm at most (ours are taken along the bone's own middle line). The metacarpals, set against men alone, are not long.

## The pose: is it a natural hand?

Yes in kind, not quite at rest.

| | The man's bones | Relaxed, hanging (`hands/spec` §2) | |
|---|---|---|---|
| Wrist | 6 forward, 5 to the little finger | 5 to 15 *back*, 5 to the little finger | the one real difference |
| Index: knuckle, middle, end | 13, 21, 8 | 25, 25, 9 | |
| Middle | 12, 9, 18 | 29, 28, 10 | |
| Ring | 12, 15, 23 | 28, 32, 10 | |
| Little | 10, 10, 10 | 30, 35, 12 | |
| Roll of the thumb's hinges to the index finger's | 62 at the base, 50 at its knuckle, 55 at the end joint | the nail about square to the fingers' at rest | fine for a flat hand |
| Arch across the knuckles | middle 2.8 mm, ring 3.5 mm behind the line from index to little | a bowl 5 to 8 mm deep | shallow |

The fingers are bent in all by 30 to 50 degrees, where a hanging hand has 59 to 77, and not in a cascade: the little finger is the straightest. It is a hand lying on a table in the scanner, palm up. **What it takes:** turn the joints by the differences in the table (wrist 11 to 21 back, knuckles 12 to 20, middle joints 4 to 25 more) and bring ring and little metacarpal 2 to 4 degrees forward. With `joints.json` and weights along the long parts that is a pose, not new modelling. I have not done it: the whole arm, the skin and the woman stand on the present bones.

## Sizes of the hand's muscles

| cm3 | Now | Before | | Now | Before |
|---|---|---|---|---|---|
| Dorsal interossei 1 to 4 | 4.3, 2.4, 1.9, 1.8 | 4.2, 0.65, 0.64, 0.62 | Abductor pollicis brevis | 2.5 | 1.8 |
| Palmar interossei 1 to 3 | 1.3, 1.1, 1.0 | 0.30, 0.33, 0.24 | Opponens pollicis | 3.2 | 2.0 |
| Lumbricals 1 to 4 | 0.43, 0.38, 0.34, 0.23 | 0.50, 0.65, 0.70, 0.41 | Flexor pollicis brevis, both heads | 2.5 | 1.9 |
| Adductor pollicis, across and slanting | 3.7, 2.4 | 2.4, 1.2 | Little finger: abductor, flexor, opponens | 3.1, 1.4, 1.7 | 1.8, 0.65, 0.98 |

The long muscles are in `checks.txt`. **What I aimed at** is the size I remember from the one full study of these muscles in dead hands (Jacobson 1992; I could open its abstract only, which gives no figures but says that first dorsal interosseous and adductor pollicis are by far the strongest). So the figures need looking up before anyone quotes them. Only the first dorsal interosseous has a second witness: about 4 ml by ultrasound and water displacement in 22 dead hands ([record](https://pure.psu.edu/en/publications/estimating-the-volume-of-the-first-dorsal-interossoeus-using-ultr/), seen only as a search extract). The room decides too: what is drawn fills the gaps between the bones and no more.

## Still wrong, or doubtful, worst first

1. **No nerves or arteries.** The median nerve is the tenth thing in the carpal tunnel, and the ulnar nerve and artery are what Guyon's canal is for. The kit has no kind for them. Room is left: along (26.2, 82, 13.5), (26.5, 79.2, 13.7) for the median nerve, (24.6, 81.6, 13.6), (24.8, 79.2, 14.1) for the ulnar ones. This is what a student will miss first.
2. **The lunate stands 0.34 cm below the radius while the scaphoid touches it** (0.07 cm inside). About half the lunate lies under the radius, which is ordinary. Evening the gap would mean moving single carpal bones by 1 to 2 mm or tilting the hand by 7 degrees; not done.
3. **Muscle sizes** rest on figures from memory (above).
4. **Widths and thicknesses of the small ligaments are ours.** Their ends are in the right place by general anatomy.
5. **The flexor tendons stand about 1.5 mm off the first phalanx,** and the ring around them (A2) is arched over that room. In life they lie closer. The split superficial tendon needs the room behind the deep one further down.
6. **The crossed pulleys** are drawn whole and alike in all fingers; in life they vary and are often incomplete.
7. **The hood** is one sleeve with two side bands. The slanting small fibres, the retinacular ligaments and the exact joining of each small muscle's tendon to it are not shown. Its upper corners, beside the knuckle, run out in small points; so does the lowest corner of the adductor on the third hand bone.
8. **Left out,** and why: slippery sheaths and vincula, ligaments of Cleland and Grayson, thin parts of the joint capsules, further sesamoids, nails and fat pads (specialist, or no kind in the kit); the ulnar half of the wrist's "meniscus"; sheath of extensor carpi ulnaris apart from the strap.
9. **Brachioradialis, pronator quadratus and the forearm's flesh** were not touched; flexor digitorum profundus is still low (see `master/arm`).
10. **Nothing made here lies deeper than 0.14 cm in a neighbour or 0.12 cm in bone** (`checks.txt`): the two heads of extensor carpi ulnaris, flexor carpi ulnaris with the untouched pronator quadratus, and the thumb's saddle cartilage.
11. **Weight.** 182,000 triangles for 85 parts, finer than the brief's measure because the pulleys, bands and tendons are thin. For the app they should be made coarser with the rest.

## Questions for a physiotherapist or hand therapist

1. From the palm and the back: does the first layer read at once as *your* hand?
2. Are the balls of the thumb and little finger full enough, and the web between thumb and index finger?
3. Is the order in the tunnel as you teach it (middle and ring in front of index and little; thumb's flexor on the thumb side)?
4. Does the thumb's base show the ligaments that matter to you, and is the anterior oblique one where you would put your finger?
5. Should the nerves be shown before students see this?
6. Is a flat, slightly bent hand good enough for the anatomical man, or should he hang his hand as people do (wrist back, fingers in a gentle cascade)?

## Sources

General anatomy unless a link stands here. According to PubMed, abstract read unless said otherwise:

| What for | Source |
|---|---|
| Five ring and three crossed pulleys; A2 and A4 largest and most constant | Doyle 1988, [DOI](https://doi.org/10.1016/s0363-5023(88)80082-0); Doyle 1989, [DOI](https://doi.org/10.1016/0363-5023(89)90110-x) |
| The thumb's two rings and one oblique pulley | Doyle 1977, [DOI](https://doi.org/10.1016/s0363-5023(77)80101-9) |
| Axes of the thumb's base | Hollister 1992, [DOI](https://doi.org/10.1002/jor.1100100319); Hollister 1995, [DOI](https://doi.org/10.1016/s0894-1130(12)80307-3) |
| Dorsoradial ligament shorter, thicker and stiffer than the anterior oblique, which is thin and ill-defined | D'Agostino 2014, [DOI](https://doi.org/10.1016/j.jhsa.2014.02.025) |
| Interossei: to bone, hood and palmar plate; more than one head is common, in palmar ones too | Eladoumikdachi 2002, part I, [DOI](https://doi.org/10.1097/01.PRS.0000024442.72140.56) |
| Lumbricals: origin varies; ends in hood, bone or plate | the same, part II, [DOI](https://doi.org/10.1097/00006534-200210000-00002) |
| Links between the extensor tendons: always in the third and fourth space, thick slips in 80% of the fourth; none to extensor indicis | von Schroeder 1990, [DOI](https://doi.org/10.1016/s0363-5023(09)90021-1) |
| Hand muscles' design | Jacobson 1992, [DOI](https://doi.org/10.1016/0363-5023(92)90446-v) |
| Metacarpals of men and women | [PMC10837299](https://pmc.ncbi.nlm.nih.gov/articles/PMC10837299) (table 2, through a reading tool) and [1] above |
| Extensor strap's width and thickness, kept near 1.4 and 0.17 cm | Massaki 2013, from `master/arm` |

Looked for and not opened: Mirakhorlo 2016 (one woman's hand, all muscles measured; open access, but its servers refused us), which would settle the muscle sizes. Nothing was taken from Z-Anatomy or any other model. The bones are BodyParts3D (CC BY 4.0).

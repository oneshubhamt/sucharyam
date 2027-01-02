# The man's shoulder girdle, brought forward: notes

2 January 2027. He stood with his shoulder blades drawn back. Clavicle, blade and arm now stand as people stand, and what is fastened to them has been carried along and mended. `parts.npz` and `parts.json` hold **106 parts, already in the new place**: what moved or changed, left side and midline. In `parts.json`, `replaces` names the region whose part of the same id each one replaces (`arm`, `trunk`, or `hands/anatomy` for the two radial wrist extensors), and `how` says how it came here. **No anatomist or physiotherapist has checked any of this.**

## To put him together

`together.py` does it: trunk, then `hands/anatomy` with the movement below, then this folder over both. Its `man()` gives every part. Ids are as they were; none is missing; where a part is both here and in `hands/anatomy`, the one here counts. The right side is the mirror image, except what crosses the midline (interclavicular ligament, linea alba).

## The exact movement (`move.json`; new = R · old + t, cm)

**The free arm, from the head of the humerus to the fingertips, one piece.** In words: turn 7 degrees about the line through the middle of the humeral head (16.19, 131.57, 7.59) parallel to x, the hand going **back**; then carry that middle to (16.827, 129.588, 11.974).

    R = [[1, 0, 0], [0, 0.99254615, -0.12186934], [0, 0.12186934, 0.99254615]]
    t = (0.637276, -0.076797, -11.593797)

Apply it to all 85 parts of `hands/anatomy` and to the joints' middles; turn the joints' axes by R alone. Blade and clavicle: in `move.json`.

## After the examiner (`critic-3/REPORT.md`): `mend.py`

I cut him at y 126 to 118 and z 4 to 11 before changing anything. Every finding was right; one went further than he said.

| Finding | Done |
|---|---|
| Latissimus behind teres major | Its last 6 cm laid anew: under teres major's lower border, up in front of it, into the floor of the groove just inside the long tendon of biceps. Coracobrachialis and the long head of triceps eased aside |
| Lowest slip of pectoralis major behind the tendon of biceps | Carried in front of it to the outer lip. **The sternocostal part had the same fault:** it ended on the tendon itself. Its last 3 cm are anew too, over the lowest slip |
| Levator misses C1 and C2 | Two slips more; it now touches C1 to C4 (gaps 0 to 0.12) |
| Front of deltoid short and ragged | Reaches the front of the tuberosity |
| Subscapularis' text, and its lumps | Text rewritten. Grooves filled, edge along the border of the blade, lower end thin and round above the lower angle. 135 cm³ now |
| Rear deltoid 54 in 100 | 23 front, 43 middle, 34 rear (72, 134, 105 cm³). The sum is hardly changed. The borders are two planes through the tuberosity and the middle of the ball |
| The two radial wrist extensors share 0.65 cm | Parted half way: 0.02 left. Brevis touches extensor digitorum by 0.16 at six points |

**Deltoid's shares are an estimate.** I found no readable paper with all three. [Peterson 2011](https://doi.org/10.1016/j.jhsa.2011.01.008) and [Langenderfer 2004](https://doi.org/10.1016/j.clinbiomech.2004.04.009) measured the parts, but only their abstracts are open to me and give no weights. [Werthel 2024](https://doi.org/10.1016/j.jse.2023.11.027) (abstract, PubMed) gives front to rear 0.48 ± 0.15 in worn shoulders of the plainest type; ours was 0.32 and is 0.69, a little above that range. Which middle fibres they counted to front or rear the abstract does not say.

## Where I departed from the proposal

1. **The blade is turned in 29 degrees, not 32.** 29 is the mean of the paper the proposal rests on. At 32 the blade lay as close to the ribs as before: 159 cm³ of room for subscapularis once serratus had its share, against a published 164. At 29 there are 186. The turn is about the joint with the clavicle, so that stays closed.
2. **The arm hangs 7 degrees further back.** Otherwise the hand hung in front of the thigh. At the height of the knuckles the thigh runs from z 2.8 to 14.3 and the hand from 9.9 to 13.8. Ear, shoulder, hip and ankle now lie near one upright line, and the hand beside the front half of the thigh. Seven is judged by eye from that line, not taken from a paper. The palm still faces forward: it is the anatomical position, not a person at ease, whose hand turns in.

## What was done

| Part | How |
|---|---|
| The trunk's own muscles (iliocostalis, serratus posterior superior, splenius and the rest) | **Not moved.** They are fastened to spine and ribs, which did not move. Of the trunk only sternocleidomastoid, omohyoid and platysma changed, and the front sheath of rectus (the slit) |
| Subscapularis | Belly made anew on the whole front of the blade, tendon carried |
| Serratus anterior | Laid again along the ribs: origins fixed, its end with the blade |
| Rhomboids | Made anew from the spine to the blade's inner edge |
| Pectoralis major, lowest slip | Made anew: a flat band on the sheath of rectus, its end behind the tendon of the sternocostal part |
| All other girdle muscles | Carried, eased out of bone and neighbours, brought back to their sizes, their ragged borders drawn smooth |
| Sleeve of the shoulder joint, its bands, labrum, cartilage, the ligaments of both ends of the clavicle | Made anew from the bones where they now stand. The sleeve hangs slack below; the two lower bands are wider and run into that fold |
| Inner end of the clavicle | Stood 0.3 cm in the breastbone before, 0.5 after the move. Its facet is set back by up to 0.7 cm, and a disc fills the gap. The only bone whose shape changed |

Every girdle muscle goes once through a fine grid (0.05 to 0.1 cm), which takes out folds and lets no two share room. Where two met, the deeper kept its place.

## The known faults (`docs/FAULTS.md` §2)

| Fault | Now |
|---|---|
| Subscapularis 73 cm³, a rib in it | 135.1 cm³ against 164.5 ± 63.9; no rib in it |
| Lowest slip of pectoralis major like a fin | Mended |
| Slit beside the midline under the breastbone | Mended: the sheath now meets the linea alba |
| Ragged ends of the cuff's tendons | Mended |
| Simple sleeve and bands | Better, still simple: no opening under the coracoid, no bursae |
| Serratus against the ribs | Mended: lies on them, not in them |

Sizes, lever arms before and after, and where he stands: `measures.txt`. Overlaps, turned triangles, and how far each end is from its bone: `w/checks.txt`.

## Still wrong, or not sure

1. **Lever arms of pectoralis major in turning the arm inward are smaller** than before (sternocostal 1.4 against 2.0), because the arm now lies further round the chest. The signs are right. The app's movement should use the new ones.
2. Latissimus lies up to 0.3 cm in external oblique at three points, and has one pinhole at its upper edge.
3. The uppermost fibres of trapezius end about 0.6 cm short of their old places on the skull; serratus' slips at ribs 5 and 6 end further back than they did.
4. Latissimus no longer reaches over the lower angle of the blade: a bare patch about 1.5 cm wide shows there. Common in life, but atlases often draw it covered.
5. Pectoralis major is large for the published mean (one spread above it), as it was.
6. How pale the tendons are drawn is carried over from the old shapes by place, not judged anew.
7. The middle part of deltoid now pulls the hanging arm slightly back (2.8 cm) and no longer forward (0.4): it holds the fibres from the back of the acromion, and his acromion stands behind the ball. The twist of latissimus' fibres, the uppermost ending lowest, is not shown. Subscapularis keeps a hollow where serratus' front edge and the third rib press on it.
8. His shoulders are still narrow for his height (`measures.txt`, 3). That is his build, not his posture.

9. A few small triangles at thin edges still look the wrong way: none to 20 in a part of some thousand (`w/checks.txt`); they don't show. The cause is ends drawn thin on to bone.
10. Two slivers of splenius show beside the spines at the origin of rhomboid minor. Splenius is the trunk's and was not touched.

## Sources

Posture: [Matsumura 2020](https://doi.org/10.1186/s13018-020-01934-w) and ANSUR II, **as quoted in `woman/shoulders/PROPOSAL.md`; I did not open them.** Volumes: [Holzbaur 2007](https://doi.org/10.1016/j.jbiomech.2006.11.011), opened for the arm region. Order of layers, attachments and the shape of the sleeve: general anatomy.

## To run

`python3 build.py`: all steps, about 13 minutes; `python3 build.py 8` starts at step 8. Order: move, carry, deep, deep2, outer, ends, joint, over, fuse (four parts), finish, mend, gather, checks, measures, pictures. Each keeps its result in `w/`.

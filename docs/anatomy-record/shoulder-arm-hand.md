# Shoulder girdle and arm, left side: notes

159 parts: 32 bones, 73 muscles or heads, 37 ligaments, 7 fasciae, 4 retinacula, 4 cartilages, 2 discs. About 204,000 triangles. The kit's `save` found no faults.
Space: the man's own, in cm; x to his left, y up, z forward; arm hanging, palm forward.

**To run:** in this folder, `bash ../kit/run.sh build.py` (about 55 to 90 s: makes `parts.npz` and `parts.json`), then `measures.py` (writes `measures.txt`), then `pictures.py` (the four sheets). `lib.py` holds the tools, `muscles.py` the bones and muscles, `more.py` the repairs after the first examiner's report, `ligs.py` what we made, `tendons.py` where flesh turns to tendon, `words.py` the words, `checks.py` the overlap test. `chest.npz` is a copy of the chest wall taken from the trunk's `parts.npz` on 27 December 2026 at 11:57 (UTC); pectoralis major and minor are laid on it. If the trunk's ribs, cartilages, intercostals or rectus change, copy it again (`w/a6.py`) and rebuild.

**Mirroring:** everything may be mirrored for the right side except the interclavicular ligament, which already spans the midline.

**In the pictures:** a label stands over the middle of its part, also when another part hides it there. Muscles are red to orange, tendon is pale, ligaments and bands are in cool colours or yellow.

## Repair round after the first examiner's report

I checked every finding on the shapes before acting, and found all of them right.

| Finding | Done | How checked |
|---|---|---|
| A3 trapezius cut in the wrong place | Yes. The lower part starts at T4 (y 129.6 at the midline) and holds the spine of the scapula only from its inner end out to x 10.1; everything above went to the middle part | Contact with the scapula measured: lower x 8.3 to 10.1, middle x 10.4 to 16.3. Volumes 104 and 71 cm3 (were 140 and 36) |
| B10 brachioradialis in the wrong group | Yes: new group `brachioradialis` | `parts.json` |
| A4 first compartment on top of the second | Yes. Abductor longus crosses the radial wrist extensors about 4.5 to 5 cm above the dorsal tubercle, extensor brevis about 3 to 3.5 cm above it; both then lie on the outer face of the styloid | Middles of the tendons at ten heights; at y 82 to 81 both lie 0.1 cm or less from the radius |
| A5 one cord in the carpal tunnel | Yes: four tendons from above the wrist to the palm, middle and ring in front of index and little | Cut at y 79.5: four separate rings, two in front of two |
| B7 radial wrist extensor behind the hinge | Yes: brought forward by up to 1.0 cm, brachioradialis by up to 0.6 | Lever at the elbow now +0.3 cm (was -0.6); brachioradialis +1.8 |
| B8 thumb flexor thin | Yes: 11.6 cm3 (was 7.7; published mean 17, SD 6), tendon 0.33 cm (was 0.18) | Volume and cut at y 82 |
| B9 subscapularis small | Not enlarged: no room found. Its text now says it is shown at about half its size | Volume; ribs 5 and 6 already touch it |
| B11 palmaris longus tendon stout | Yes: 0.26 by 0.22 cm at the wrist (was 0.59 by 0.35) | Cut at y 81.6 |
| B12 clefts in pectoralis major | Yes: the three parts meet | Picture, sheet 2 |
| Trunk's maker: pectoralis major runs through cartilages 3 to 6 | Yes, and it was true (up to 0.8 cm by my measure). Its deep face now lies on cartilages, intercostals and rectus; a stray hollow inside the muscle is gone; pectoralis minor was lifted too | Tested both ways against the trunk's shapes: nothing deeper than 0.1 cm |
| C texts (interossei 2 and 3, extensor carpi radialis brevis, supraspinatus) | Yes | `words.py` |
| C lower glenohumeral bands | Yes: both now run down and outward to form a hammock | Picture, sheet 2 (front band) |
| C palmar aponeurosis too thick | Yes: about half | Cut at y 79.5 |
| C sheaths: say that only some rings are shown | Yes, in `sure`; the thumb's sheath is now made | `words.py` |
| C toothed edges of cuff and teres major | Not done: a further smoothing would lift them off the bone | |
| C deltoid's spinal part larger than its acromial part | Left; a question for a physiotherapist | |
| Extras: disc of the sternoclavicular joint, elbow cartilage, scapholunate and lunotriquetral ligaments, palmar plates, thumb sheath | All made, in simple forms | Pictures, sheets 2 to 4 |

**What the first notes said wrongly:** that the tendon order at the wrist was right (the first compartment was not), and that nine tendons pass under the flexor retinaculum (superficialis was one cord). **What they missed:** the cut of trapezius, and pectoralis major inside the costal cartilages. The overlap test looked only at the muscle's own points, which on a coarse net can all lie outside a bone that runs through it. It now tests both ways.

### For the trunk: what changed since the first hand-back

| Muscle | Change |
|---|---|
| Trapezius, middle | 36 to 71 cm3: took over the upper part of the lower one. Its deep surface follows the old surfaces of the two (seam smoothed, under 0.5 cm) |
| Trapezius, lower | 140 to 104 cm3: cut only; what remains has not moved (0.03 cm at most) |
| Trapezius, upper | not moved, except 0.2 cm at the seam with the middle part |
| Rhomboid major and minor, latissimus, levator, serratus | unchanged (0.03 cm at most) |
| Pectoralis major | sternocostal 401 to about 374 cm3, abdominal 25 to about 21; deep face forward by up to 1.2 cm |
| Pectoralis minor | deep face forward by up to 0.5 cm |

## What is still wrong or doubtful, worst first

1. **Subscapularis is too small:** 73 cm3 against a published mean of 164 (SD 64). The library had 46. This man's shoulder blade lies too near his ribs, so there is no more room without moving the blade or thinning serratus further. The outer lobe we added in front of the joint swells a little abruptly.
2. **The deep finger flexor is low** (52 cm3 against 92, SD 39), as is extensor indicis (2.7 against 4.2, SD 1.6). Flexor pollicis longus is now 11.6 against 17 (SD 6); its lower end stops rather squarely above pronator quadratus.
3. **The wrist's radial extensors and the skin:** brachioradialis and extensor carpi radialis longus now lie up to 0.6 and 1.0 cm further forward at the elbow, and the tendons on the outer face of the styloid stand a little further out. I did not check them against the standing man's skin.
4. **Where flesh ends and tendon begins** follows the standing man's rules. The flesh so marked is shorter than the published muscle lengths in several muscles, most of all biceps (17 against 27 cm), then flexor carpi radialis, flexor digitorum profundus, flexor carpi ulnaris, brachialis and deltoid. The paper measured along the muscle's curved middle path on MRI and we measured in a straight line, which explains a part, not all. Shapes and ends are not affected, only the colouring.
5. **The hand was moved 0.5 cm towards the thumb.** In the library, only about a seventh of the lunate stood over the radius. The tendons glide to follow between y 79 and 87. The standing man's own skin and hand have not been moved to match.
6. **The rhomboids' origins at the spine** were brought down one vertebra, up to 3.4 cm along the spine at most, so the library's shape is much changed there. The levels are textbook ones, not measured on this man.
7. **Shoulder joint space:** the gap between head and socket is 0.06 to 0.47 cm. The cartilage we made had to fit in it and is thinner than life.
8. **Sleeve and bands of the shoulder** (capsule, three glenohumeral ligaments, coracohumeral) are simple forms. The three glenohumeral bands vary much between people. The capsule has no opening for the subscapular bursa. The disc of the sternoclavicular joint, the elbow's cartilage and the palmar plates are simple too: the disc lies up to 0.18 cm in the clavicle because the library's bones nearly touch there; the rim of the radial head has no cartilage.
9. **Small blemishes:** the thin edges of the cuff tendons on the tubercles are ragged; the outline of infraspinatus, subscapularis and teres major along the blade is slightly toothed; coracohumeral touches the biceps tendon in small patches; a lumbrical and its hood overlap slightly.
10. **Overlaps left.** At broad origins the bone reaches 0.2 to 0.4 cm into the muscle where a coarse net spans a curve: deltoid, infraspinatus, both teres, trapezius and pectoralis on the clavicle, triceps on the ulna. More doubtful: subscapularis and serratus with rib 5 inside them by up to 0.35 cm, and latissimus with external oblique inside it by up to 0.38. Between parts: coracoacromial ligament 0.29 cm into front deltoid; lateral ulnar collateral 0.39 into supinator, which arises from it; shoulder bands and labrum up to 0.27 into the socket's rim. The full list is under Measurements.
11. **The two heads of biceps** end side by side on the radial tuberosity, long head above, short head below. The short head's tendon below the elbow is ours: its path and thickness are a sensible form, not a measurement.
12. **The library's man is one person.** Pectoralis major is large (446 against 290 cm3, SD 169).

### The standing man's corrections

Latissimus and the lower trapezius' filled pocket come in through the corrected library keys, and both hold. The short head of biceps' loose tip is drawn out to the radius here.

## Departures from the library

"Surface moved": cm for 95 points in 100 / cm at most, measured to the nearest place on the old surface. A slide along the muscle's own length shows as less than it is. The whole hand's 0.5 cm is not counted in it.

| Part | What and why | Surface moved | How sure |
|---|---|---|---|
| Pectoralis major, abdominal part | deep face brought forward by up to 1 cm, off the rectus sheath; edge brought to the sternocostal part, cleft closed | 0.5 / 0.7 | fairly |
| Pectoralis major, clavicular part | edge brought to the sternocostal part, cleft closed | 0.2 / 0.4 | yes |
| Pectoralis major, sternocostal part | deep face brought forward by up to 1.2 cm, off the costal cartilages 3 to 6, the muscles between them and rectus abdominis; edges brought to the other two parts, clefts closed | 0.5 / 0.8 | yes |
| Pectoralis minor | lifted off the ribs and the muscles between them | 0.2 / 0.6 | yes |
| Serratus anterior | thinned a little over subscapularis | 0.1 / 0.5 | yes |
| Extensor carpi ulnaris, humeral head | origin brought from the back of the humerus on to the lateral epicondyle, 1 to 2 cm at its tip, fading out by the middle of the forearm | 0.6 / 0.9 | yes |
| Pronator teres, humeral head | filled out from 12 to 22 cm3 | 0.5 / 0.6 | yes |
| Flexor digitorum superficialis, humeroulnar head, with the four tendons | its tendons made anew as four from above the wrist to the palm; the library has one cord there | 0.5 / 0.5 | yes |
| Flexor digitorum superficialis, radial head | cut short where it joins the tendons; moved forward over flexor pollicis longus | 0.2 / 0.4 | yes |
| Biceps brachii, short head | its loose lower tip drawn out into the tendon the library lacks, to the lower part of the radial tuberosity | 5.6 / 7.9 | fairly |
| Anconeus | origin brought 0.6 cm outward on the back of the lateral epicondyle | 0.4 / 0.6 | yes |
| Brachialis | filled out from 77 to 113 cm3 (published mean 144) | 0.7 / 0.8 | yes |
| Brachioradialis | drawn forward by up to 0.6 cm at the elbow, to make room for extensor carpi radialis longus; its lower end narrowed at the back, to leave the first compartment its place | 0.5 / 0.8 | yes; an elbow flexor though its nerve and its compartment are those of the extensors |
| Extensor carpi radialis brevis | origin brought from the back of the humerus on to the lateral epicondyle, 1 to 2 cm at its tip, fading out by the middle of the forearm; tendon laid beside the dorsal tubercle, 0.5 cm | 1.0 / 1.6 | yes |
| Extensor carpi radialis longus | brought forward by up to 1.0 cm at the elbow, in front of the hinge; its tendon laid beside the dorsal tubercle, 0.4 cm | 0.8 / 1.0 | yes |
| Extensor digiti minimi | origin brought from the back of the humerus on to the lateral epicondyle, 1 to 2 cm at its tip, fading out by the middle of the forearm | 0.8 / 1.3 | yes |
| Extensor digitorum | origin brought from the back of the humerus on to the lateral epicondyle, 1 to 2 cm at its tip, fading out by the middle of the forearm | 0.9 / 1.6 | yes; the cross links between its tendons are not shown |
| Extensor indicis | cut where it joins the hood of the index finger; the library runs it on to the tip | 0.5 / 0.5 | yes |
| Extensor pollicis brevis | tendon laid across the radial wrist extensors above the wrist and on to the outer face of the styloid, up to 1.2 cm | 0.9 / 1.0 | yes |
| Abductor pollicis longus | tendon laid across the radial wrist extensors above the wrist and on to the outer face of the styloid, up to 0.9 cm | 0.6 / 0.7 | yes |
| Flexor pollicis longus | flesh made anew over the front of the radius, from 5.5 to 12 cm3 (published mean 17); tendon 0.34 cm thick instead of 0.18 | 0.5 / 0.7 | fairly; the breadth of its flesh is ours |
| Infraspinatus | end brought forward on the greater tubercle by up to 0.9 cm, to meet supraspinatus | 0.2 / 0.3 | yes |
| Palmaris longus | cut from the palmar aponeurosis, which is its own part; tendon made two thirds as wide and as thick | 0.3 / 0.5 | yes; absent in about one person in five to seven, more or less often by people |
| Subscapularis | thickened forward and at the side from 46 to 73 cm3 (published mean 164), as far as ribs and serratus let it | 0.9 / 1.5 | for a physiotherapist to check: about half the published volume; the shoulder blade of this man lies too near his ribs for more |
| Supinator | filled out from 11 to 16 cm3 (published mean 20) | 0.3 / 0.4 | yes |
| Supraspinatus | filled out in its fossa from 34 to 44 cm3 (published mean 50) | 0.4 / 0.5 | yes |
| Trapezius, lower part | cut anew: starts at T4 instead of T2 and ends on the inner end of the spine of the scapula; the rest given to the middle part | 0.0 / 0.2 | yes |
| Trapezius, middle part | cut anew: all above a line from between the spines of T3 and T4 to the inner end of the spine of the scapula, which the library gives to the lower part, is its own now | 0.1 / 0.4 | yes |
| Rhomboid major | origin at the spine brought down one vertebra, from C7-T4 to T2-T5 | 1.4 / 2.0 | fairly |
| Rhomboid minor | origin at the spine brought down one vertebra, from C6-C7 to C7-T1 | 1.0 / 1.2 | fairly |
| Flexor retinaculum of the wrist (transverse carpal ligament) | lifted off the four tendons | 0.1 / 0.1 | yes |
| Abductor pollicis brevis | end carried from the head of the metacarpal to the first phalanx | 0.6 / 0.8 | yes |
| Flexor pollicis brevis, superficial head | end carried from the head of the metacarpal to the first phalanx | 0.4 / 0.6 | yes |
| Flexor pollicis brevis, deep head | end carried from the head of the metacarpal to the first phalanx | 0.4 / 0.6 | fairly |
| Palmar aponeurosis | cut from palmaris longus; half as thick | 0.1 / 0.2 | yes; it is there even where palmaris longus is not |
| First dorsal interosseous of the hand | its head from the first metacarpal added; the library has only the other | 0.7 / 0.9 | fairly |

- **Whole hand** (8 carpals, 5 metacarpals, 14 phalanges and everything in the hand): moved 0.5 cm towards the thumb. Why: item 5 above. How sure: fairly.
- **Scapula:** thinned in its number of triangles only. The kit could not find some carpal and hand bones by name; all 27 are here.
- **Lumbricals and interossei:** the library's single shapes were split, one for each finger.
- **26 more muscles** were only eased out of bone and neighbours. Those moved by more than 0.35 cm somewhere (cm at most): Triceps brachii, lateral head 0.7, Latissimus dorsi 0.7, Extensor carpi ulnaris, ulnar head 0.5, Flexor carpi ulnaris, humeral head 0.5, Triceps brachii, medial head 0.5, Extensor pollicis longus 0.5, Flexor carpi radialis 0.5, Flexor digitorum profundus 0.5, Trapezius, upper part 0.5, Teres minor 0.4.

The reasons in short: the common extensor origin lay on the back of the humerus and belongs on the lateral epicondyle; the short thumb muscles stopped at the metacarpal's head and belong on the first phalanx; supraspinatus and infraspinatus lie side by side on the greater tubercle ([Curtis 2006](https://doi.org/10.1016/j.arthro.2006.04.001), [Mochizuki 2008](https://doi.org/10.2106/JBJS.G.00427)); volumes were filled towards [Holzbaur 2007](https://doi.org/10.1016/j.jbiomech.2006.11.011) only where the shape had free room beside it.

## What we made, against published sizes

| Made | Ours | Published |
|---|---|---|
| Coracoacromial ligament | 2.9 cm long | 3.4 to 3.5 cm ([Demir 2019](https://doi.org/10.1155/2019/3024769)) |
| Conoid, trapezoid ligaments | 1.3, 1.2 cm long; placed on the clavicle by the paper | 3.6 and 2.2 cm from the clavicle's outer end ([Xue 2013](https://doi.org/10.1007/s12565-013-0179-9)) |
| Ulnar collateral, front bundle | 1.9 cm long | 2.18 cm ([Ikezu 2020](https://doi.org/10.1177/2325967120952415)) |
| Ulnar collateral, back bundle | 1.6 cm long | 1.26 cm (same) |
| Biceps on the radius | begins 2.3 cm below the margin of the radial head | begins 2.3 cm below ([Athwal 2007](https://doi.org/10.1016/j.jhsa.2007.05.027)) |
| Bicipital aponeurosis | 4.4 cm long, 2.2 to 2.7 wide | 4.5 to 6.2 long, 0.5 to 2.6 wide ([Caetano 2018](https://doi.org/10.1016/j.rboe.2017.11.014)) |
| Extensor retinaculum | 1.36 cm wide, 0.15 thick | 1.36 wide, 0.17 thick ([Massaki 2013](https://doi.org/10.1007/s00256-013-1739-8)) |
| Central band of the interosseous membrane | from the radius down to the ulna, by the paper's levels | 53 to 64 % of the radius, 29 to 44 % of the ulna ([Noda 2009](https://doi.org/10.1016/j.jhsa.2008.10.025)) |

Demir 2019 found the coracoacromial ligament broader at the acromion. The textbooks say broader at the coracoid, and we followed them: a contradiction for someone to settle.

## Measurements

- **Volumes:** all 32 muscles of the paper lie within 1.5 SD of its mean, though its SDs are wide (men and women together); subscapularis, at -1.4, lies at the edge. The total is 2420 cm3 against 2554.
- **Lever arms** are straight-line estimates in this one position. Signs are as expected at shoulder, elbow and wrist. Extensor carpi radialis brevis shows -0.6 at the elbow, the common extensors about the same. Latissimus and teres major show about 0 for turning the arm (they turn it inward) because a straight line does not see them wrap round the humerus. Biceps shows about 0 for turning the palm up, as expected with the palm already fully up. The shoulder's signs were compared with [Ackland 2008](https://doi.org/10.1111/j.1469-7580.2008.00965.x).
- **Tendon order at the wrist** is right. Back, thumb side to little-finger side: abductor pollicis longus and extensor pollicis brevis; extensor carpi radialis longus and brevis; extensor pollicis longus; extensor digitorum with indicis beneath; extensor digiti minimi; extensor carpi ulnaris. Front: flexor carpi radialis, palmaris longus, superficial over deep finger flexors, flexor carpi ulnaris, with flexor pollicis longus deep on the thumb side. The nine finger and thumb flexor tendons pass under the flexor retinaculum; palmaris longus passes over it.
- **Hand muscles' volumes were not compared:** no table of them was opened.

```
volume cm3: ours | published mean (SD) | distance in SDs
LAT       298.2 | 262.3 (147.2) | +0.2
PEC       445.7 | 290 (169) | +0.9
DELT      317.4 | 380.5 (157.7) | -0.4
SUPRA      43.5 | 50 (20.4) | -0.3
INFRA     104.2 | 118.6 (46.7) | -0.3
SUBSCAP    72.7 | 164.5 (63.9) | -1.4
TMIN       32.0 | 28 (13.9) | +0.3
TMAJ       36.4 | 32.7 (16.3) | +0.2
CORACO     20.4 | 25.2 (16.6) | -0.3
TRI       318.3 | 372.1 (177.3) | -0.3
BIC       170.1 | 143.7 (68.7) | +0.4
BRA       112.4 | 143.7 (63.7) | -0.5
BRD        68.1 | 65.1 (36) | +0.1
ANC         7.0 | 10.8 (5.2) | -0.7
SUP        16.0 | 19.7 (8.4) | -0.4
PT         26.3 | 38.4 (17.2) | -0.7
PQ          6.5 | 11.2 (5.8) | -0.8
ECRB       20.1 | 21.6 (9.1) | -0.2
ECRL       24.8 | 37.5 (19) | -0.7
ECU        16.4 | 17 (7.4) | -0.1
FCR        21.9 | 34.8 (17.1) | -0.8
FCU        44.8 | 37.1 (13.6) | +0.6
PL         11.4 | 10 (3.9) | +0.4
EDC        28.2 | 28.6 (12.7) | -0.0
EDM         6.5 | 7 (3.4) | -0.2
EIP         2.7 | 4.2 (1.6) | -1.0
EPL         5.0 | 6.6 (3.4) | -0.5
EPB         3.8 | 4.4 (2.2) | -0.3
FDS        60.1 | 74.2 (27.4) | -0.5
FDP        52.4 | 91.6 (39.3) | -1.0
FPL        11.6 | 17.1 (6.3) | -0.9
APL        15.1 | 11.9 (5.7) | +0.6
all      2420 | 2554 (1167)

length of the flesh, end to end along its longest way, cm: ours | published mean (SD), young adults of both sexes
DELT      14.8 | 18.1 (1.8)
SUPRA     11.6 | 12.7 (1.2)
INFRA     15.9 | 14.0 (1.0)
SUBSCAP   15.5 | 12.6 (1.4)
TMIN      11.9 | 11.5 (1.7)
TMAJ      12.0 | 10.9 (1.9)
CORACO    12.3 | 13.8 (2.7)
TRI       27.1 | 27.0 (3.2)
BIC       17.0 | 27.0 (2.6)
BRA       17.1 | 22.3 (2.1)
BRD       22.9 | 23.5 (2.5)
ANC        8.9 | 8.3 (1.7)
SUP       10.5 | 8.8 (2.3)
PT        12.7 | 16.1 (2.3)
PQ         5.0 | 4.2 (0.5)
ECRL      18.1 | 22.2 (1.8)
ECRB      16.1 | 17.6 (2.4)
FCR       15.9 | 22.6 (2.9)
FCU       19.2 | 24.9 (2.0)
FDS       19.9 | 24.5 (1.7)
FDP       16.9 | 23.4 (1.6)
FPL       13.3 | 13.8 (1.7)
EDC       18.6 | 19.6 (3.2)
APL       10.9 | 15.5 (2.1)
EPL        9.7 | 13.0 (2.9)
EIP        6.6 | 9.5 (2.2)

shoulder, arm hanging: lever arm cm = (end on the arm, and the pull there) about the middle of the ball
supra     end [ 18.5 132.9   8. ] flexion +0.4 abduction +2.2 outward turn +0.0
infra     end [ 18.5 132.3   6.9] flexion +0.6 abduction +0.2 outward turn +2.1
tmin      end [ 18.3 130.6   6.7] flexion -0.4 abduction -1.3 outward turn +2.1
subsc     end [ 15.8 131.2   9.6] flexion -0.6 abduction -0.3 outward turn -1.8
tmaj      end [ 16.6 127.3   7.5] flexion -2.6 abduction -2.3 outward turn +0.3
lat       end [ 17.1 125.9   7.8] flexion -2.6 abduction -2.3 outward turn +0.3
pmaj_c    end [ 18.9 125.1   8.6] flexion +3.7 abduction -2.0 outward turn -1.9
pmaj_s    end [ 18.1 126.1   8.6] flexion +3.7 abduction -4.0 outward turn -2.0
pmaj_a    end [ 17.5 126.7   8.6] flexion +2.5 abduction -3.8 outward turn -1.4
delt_a    end [ 19.9 121.8   8.3] flexion +5.3 abduction +1.2 outward turn -1.9
delt_m    end [ 20.1 122.1   7.9] flexion +0.4 abduction +7.8 outward turn +0.1
delt_p    end [ 20.1 122.2   7.2] flexion -6.5 abduction +3.7 outward turn +2.6
cobr      end [ 18.6 118.4   7.1] flexion +0.4 abduction -2.8 outward turn +0.0
bic_s     end [ 16.8 126.5   8.8] flexion +1.9 abduction -0.6 outward turn -0.4
tri_long  end [ 15.7 126.    5.1] flexion -1.4 abduction -2.2 outward turn +0.9

elbow (hinge through 21, 104.3, 7.0): bending arm cm, plus bends
bic_l     +1.5
bic_s     +1.6
brach     +1.1
br        +1.8
pt1       +1.2
fcr       +0.9
pl        +0.8
fcu1 does not cross
fds1      +0.3
ecrl      +0.3
ecrb      -0.6
ed        -0.8
anc       -2.0
tri_lat   -2.1
tri_long  -2.3
tri_med   -1.9

turning the forearm (axis from the head of the radius to the head of the ulna): plus turns the palm up
bic_l -0.08
supin 0.21
pt1 -0.21
pt2 -0.15
pq -0.28

wrist (middle: head of the capitate 26.06, 79.8, 12.0): bending / tilt to the thumb side, cm
fcr   +1.4 / +0.6
pl    +1.8 / -0.3
fcu1  +1.2 / -1.6
fds1  +1.3 / -0.4
fdp   +0.9 / -0.4
fpl   +1.0 / +0.8
ecrl  -0.6 / +1.6
ecrb  -0.8 / +1.0
ed    -1.2 / -0.2
edm   -1.0 / -1.5
ei    -1.0 / +0.5
epl   -0.4 / +1.2
epb   +0.0 / +1.9
apl   +0.3 / +1.9
ecu1  -0.8 / -1.9
ecu2  -0.7 / -1.9

order at the wrist, thumb side to little-finger side, at y = 81.6 (x, z of each cut)
back apl(28.0,11.7) epb(27.8,11.3) ecrl(27.4,10.9) ecrb(27.1,10.6) epl(26.6,10.2) ed(25.7,10.2) ei(25.6,10.5) edm(24.6,10.4) ecu2(23.7,10.7) ecu1(23.6,10.4)
front fpl(26.5,12.7) fcr(26.1,13.3) pl(25.4,13.6) fdp(25.3,12.8) fds1(25.2,13.2) fcu1(23.7,12.4)

depth in one another (share of points deeper than 0.1 / 0.15 cm; deepest)
trap_u | (clav inside it: 11 points, -0.41)
lat | (external-oblique inside it: 21 points, -0.38)
serr | [subsc] 0% -0.26, (rib-5 inside it: 16 points, -0.35), (intercostales-externi inside it: 11 points, -0.25)
pmaj_c | (clav inside it: 14 points, -0.38)
delt_a | (scap inside it: 65 points, -0.37)
delt_m | (scap inside it: 45 points, -0.31)
delt_p | (scap inside it: 34 points, -0.26)
supra | (scap inside it: 10 points, -0.21)
infra | (scap inside it: 113 points, -0.40)
tmin | (scap inside it: 16 points, -0.28)
subsc | (rib-5 inside it: 38 points, -0.34), (rib-6 inside it: 19 points, -0.25), (intercostales-externi inside it: 51 points, -0.34)
tmaj | (scap inside it: 5 points, -0.33)
tri_med | (uln inside it: 6 points, -0.33)
coracoacromial | [delt_a] 5% -0.29
conoid | clav 1% -0.12
transverse_humeral | hum 2% -0.13
labrum | scap 8% -0.26
capsule | scap 3% -0.24
sghl | scap 5% -0.27
ighl_back | scap 11% -0.23
sternoclavicular_back | clav 1% -0.17
costoclavicular | clav 2% -0.12
lucl | [supin] 42% -0.39
tfcc | uln 4% -0.16
scapholunate | lun 2% -0.18
lunotriquetral | lun 3% -0.14
sc_disc | clav 29% -0.18
```

## Variation between people

- **Palmaris longus** is often absent: roughly one person in five to seven, and it differs between peoples. The figure is from `docs/ANATOMY.md` §2 and [its source](https://pubmed.ncbi.nlm.nih.gov/28917934/), which I did not open myself. The palmar aponeurosis is there without it, so it is a separate part.
- Coracobrachialis, the ligaments at the coracoid and the glenohumeral bands vary too ([Alraddadi 2017](https://doi.org/10.1007/s00276-017-1900-5) for the coracoid's).

## Left out, and why

- **Bursae**, the one under the acromion among them: the kit has no kind for them. It matters to physiotherapy and is worth adding later.
- **Small or hidden ligaments and discs:** elbow capsule, quadrate ligament, disc of the acromioclavicular joint, inferior transverse scapular ligament, finger pulleys other than A2 and A4, the thumb's two ring pulleys, clavipectoral fascia.
- **Sheaths and coverings:** synovial sheaths, vincula, intermuscular septa, deep fascia, the cross links between the extensor tendons.
- **Cartilage** of the wrist and hand, and of the upper joint between radius and ulna.
- The pisiform's ligaments are part of flexor carpi ulnaris' shape. Subclavius belongs to no exercise group.

## Questions for a physiotherapist

1. Is subscapularis acceptable at half the published size, or should the shoulder blade be moved off the ribs to make room?
2. Are the rhomboids' levels right for teaching (minor C7 to T1, major T2 to T5), and the lower end of levator scapulae?
3. Do the cuff's ends on the tubercles look right from the side: supraspinatus on top, infraspinatus behind, teres minor below, subscapularis in front?
4. Is the coracoacromial ligament broader at the coracoid or at the acromion?
5. Is the short head of biceps right as the lower of the two on the radial tuberosity, with the flat tendon leaving from it?
6. Is the flesh of biceps, flexor carpi radialis and the deep finger flexors long enough?
7. Should the bursa under the acromion be shown?
8. Is the spinal part of the deltoid (about 170 cm3) too large beside the acromial part (about 94)? The library's cut between them may be wrong.

## Sources

I opened the whole paper for Holzbaur 2007 ([copy read](https://mobl.wordpress.ncsu.edu/files/2018/06/Holzbaur2007b.pdf)) and the article's page for Ikezu 2020. For all others linked here I read the abstract only, through PubMed. Also read (abstract): [Holzbaur 2005](https://doi.org/10.1007/s10439-005-3320-7), [Harris 2001](https://doi.org/10.1067/mse.2001.118480), [Salzmann 2008](https://doi.org/10.1177/0363546508322887), [Moore 2017](https://doi.org/10.1111/joa.12675), [Jacobson 1992](https://doi.org/10.1016/0363-5023(92)90446-v). What carries no link is general anatomy. The library is BodyParts3D 4.0, or 3.0 where 4.0 lacks the part. Nothing was taken from Z-Anatomy or any other model.

## Every part, and what became of it

| Part | Kind | What became of it | Library file | Volume, cm3 | How sure |
|---|---|---|---|---|---|
| Clavicle | bone | library | 4.0 (FJ3237) | 27.16 | yes |
| Humerus | bone | library | 4.0 (FJ3262) | 155.55 | yes |
| Radius | bone | library | 4.0 (FJ3277) | 39.96 | yes |
| Scapula | bone | library | 4.0 (FJ3279) | 73.16 | yes |
| Ulna | bone | library | 4.0 (FJ3286) | 37.77 | yes |
| Trapezoid | bone | library, moved with the hand | 4.0 (FJ3284) | 0.79 | yes |
| Capitate | bone | library, moved with the hand | 4.0 (FJ3257) | 2.31 | yes |
| Hamate | bone | library, moved with the hand | 4.0 (FJ3261) | 1.85 | yes |
| Lunate | bone | library, moved with the hand | 4.0 (FJ3268) | 1.24 | yes |
| Pisiform | bone | library, moved with the hand | 4.0 (FJ3276) | 0.46 | yes |
| Scaphoid | bone | library, moved with the hand | 4.0 (FJ3278) | 1.64 | yes |
| Trapezium | bone | library, moved with the hand | 4.0 (FJ3283) | 1.51 | yes |
| Triquetral | bone | library, moved with the hand | 4.0 (FJ3285) | 1.02 | yes |
| First metacarpal | bone | library, moved with the hand | 4.0 (FJ3240) | 4.27 | yes |
| Second metacarpal | bone | library, moved with the hand | 4.0 (FJ3243) | 5.85 | yes |
| Third metacarpal | bone | library, moved with the hand | 4.0 (FJ3246) | 5.64 | yes |
| Fourth metacarpal | bone | library, moved with the hand | 4.0 (FJ3249) | 3.67 | yes |
| Fifth metacarpal | bone | library, moved with the hand | 4.0 (FJ3252) | 3.44 | yes |
| First (proximal) phalanx of the thumb | bone | library, moved with the hand | 4.0 (FJ3318) | 1.82 | yes |
| First (proximal) phalanx of the index finger | bone | library, moved with the hand | 4.0 (FJ3313) | 2.53 | yes |
| First (proximal) phalanx of the middle finger | bone | library, moved with the hand | 4.0 (FJ3316) | 3.11 | yes |
| First (proximal) phalanx of the ring finger | bone | library, moved with the hand | 4.0 (FJ3317) | 2.33 | yes |
| First (proximal) phalanx of the little finger | bone | library, moved with the hand | 4.0 (FJ3314) | 1.53 | yes |
| Middle phalanx of the index finger | bone | library, moved with the hand | 4.0 (FJ3296) | 0.84 | yes |
| Middle phalanx of the middle finger | bone | library, moved with the hand | 4.0 (FJ3299) | 1.15 | yes |
| Middle phalanx of the ring finger | bone | library, moved with the hand | 4.0 (FJ3291) | 0.99 | yes |
| Middle phalanx of the little finger | bone | library, moved with the hand | 4.0 (FJ3297) | 0.58 | yes |
| End (distal) phalanx of the thumb | bone | library, moved with the hand | 4.0 (FJ3188) | 0.73 | yes |
| End (distal) phalanx of the index finger | bone | library, moved with the hand | 4.0 (FJ3183) | 0.37 | yes |
| End (distal) phalanx of the middle finger | bone | library, moved with the hand | 4.0 (FJ3186) | 0.36 | yes |
| End (distal) phalanx of the ring finger | bone | library, moved with the hand | 4.0 (FJ3187) | 0.22 | yes |
| End (distal) phalanx of the little finger | bone | library, moved with the hand | 4.0 (FJ3184) | 0.22 | yes |
| Pectoralis major, abdominal part | muscle | library, corrected | 4.0 (FJ1446M) | 21.34 | fairly |
| Pectoralis major, clavicular part | muscle | library, corrected | 4.0 (FJ1447M) | 48.56 | yes |
| Pectoralis major, sternocostal part | muscle | library, corrected | 4.0 (FJ1464M) | 375.81 | yes |
| Pectoralis minor | muscle | library, corrected | 4.0 (FJ1456M) | 34.03 | yes |
| Serratus anterior | muscle | library, corrected | 4.0 (FJ1459M) | 140.81 | yes |
| Subclavius | muscle | library, eased clear of its neighbours | 4.0 (FJ1460M) | 2.63 | yes |
| Deltoid, acromial (middle) part | muscle | library, eased clear of its neighbours | 4.0 (FJ1467M) | 93.73 | yes |
| Deltoid, clavicular (front) part | muscle | library, eased clear of its neighbours | 4.0 (FJ1468M) | 53.87 | yes |
| Deltoid, spinal (rear) part | muscle | library, eased clear of its neighbours | 4.0 (FJ1513M) | 169.79 | yes |
| Extensor carpi ulnaris, humeral head | muscle | library, corrected | 4.0 (FJ1472M) | 10.05 | yes |
| Extensor carpi ulnaris, ulnar head | muscle | library, eased clear of its neighbours | 4.0 (FJ1517M) | 6.33 | yes |
| Flexor carpi ulnaris, humeral head | muscle | library, eased clear of its neighbours | 4.0 (FJ1473M) | 25.88 | yes |
| Flexor carpi ulnaris, ulnar head | muscle | library, eased clear of its neighbours | 4.0 (FJ1518M) | 18.92 | yes |
| Pronator teres, humeral head | muscle | library, corrected | 4.0 (FJ1474M) | 21.77 | yes |
| Pronator teres, ulnar head | muscle | library, eased clear of its neighbours | 4.0 (FJ1516M) | 4.52 | yes |
| Flexor digitorum superficialis, humeroulnar head, with the four tendons | muscle | library, corrected | 4.0 (FJ1475M) | 47.08 | yes |
| Flexor digitorum superficialis, radial head | muscle | library, corrected | 4.0 (FJ1499M) | 13.01 | yes |
| Triceps brachii, lateral head | muscle | library, eased clear of its neighbours | 4.0 (FJ1477M) | 122.88 | yes |
| Triceps brachii, long head | muscle | library, eased clear of its neighbours | 4.0 (FJ1479M) | 132.02 | yes |
| Triceps brachii, medial head | muscle | library, eased clear of its neighbours | 4.0 (FJ1480M) | 63.45 | yes |
| Biceps brachii, long head | muscle | library, eased clear of its neighbours | 4.0 (FJ1478M) | 95.64 | yes |
| Biceps brachii, short head | muscle | library, corrected | 4.0 (FJ1512M) | 74.44 | fairly |
| Anconeus | muscle | library, corrected | 4.0 (FJ1485M) | 6.97 | yes |
| Brachialis | muscle | library, corrected | 4.0 (FJ1486M) | 112.44 | yes |
| Brachioradialis | muscle | library, corrected | 4.0 (FJ1487M) | 68.07 | yes; an elbow flexor though its nerve and its compartment are those of the extensors |
| Coracobrachialis | muscle | library, eased clear of its neighbours | 4.0 (FJ1488M) | 20.43 | yes |
| Extensor carpi radialis brevis | muscle | library, corrected | 4.0 (FJ1489M) | 20.08 | yes |
| Extensor carpi radialis longus | muscle | library, corrected | 4.0 (FJ1490M) | 24.76 | yes |
| Extensor digiti minimi | muscle | library, corrected | 4.0 (FJ1491M) | 6.46 | yes |
| Extensor digitorum | muscle | library, corrected | 4.0 (FJ1492M) | 28.2 | yes; the cross links between its tendons are not shown |
| Extensor indicis | muscle | library, corrected | 4.0 (FJ1493M) | 2.67 | yes |
| Extensor pollicis longus | muscle | library, eased clear of its neighbours | 4.0 (FJ1495M) | 5.0 | yes |
| Extensor pollicis brevis | muscle | library, corrected | 4.0 (FJ1494M) | 3.8 | yes |
| Abductor pollicis longus | muscle | library, corrected | 4.0 (FJ1484M) | 15.07 | yes |
| Flexor carpi radialis | muscle | library, eased clear of its neighbours | 4.0 (FJ1496M) | 21.94 | yes |
| Flexor digitorum profundus | muscle | library, eased clear of its neighbours | 4.0 (FJ1497M) | 52.38 | yes |
| Flexor pollicis longus | muscle | library, corrected | 4.0 (FJ1498M) | 11.58 | fairly; the breadth of its flesh is ours |
| Infraspinatus | muscle | library, corrected | 4.0 (FJ1500M) | 104.18 | yes |
| Palmaris longus | muscle | library, corrected | 4.0 (FJ1502M) | 11.37 | yes; absent in about one person in five to seven, more or less often by people |
| Pronator quadratus | muscle | library, eased clear of its neighbours | 4.0 (FJ1503M) | 6.46 | yes |
| Subscapularis | muscle | library, corrected | 4.0 (FJ1504M) | 72.74 | for a physiotherapist to check: about half the published volume; the shoulder blade of this man lies too near his ribs for more |
| Supinator | muscle | library, corrected | 4.0 (FJ1505M) | 15.96 | yes |
| Supraspinatus | muscle | library, corrected | 4.0 (FJ1506M) | 43.51 | yes |
| Teres major | muscle | library, eased clear of its neighbours | 4.0 (FJ1507M) | 36.42 | yes |
| Teres minor | muscle | library, eased clear of its neighbours | 4.0 (FJ1508M) | 32.04 | yes |
| Trapezius, lower part | muscle | library, corrected | 4.0 (FJ1520M) | 103.59 | yes |
| Trapezius, upper part | muscle | library, eased clear of its neighbours | 4.0 (FJ1521M) | 77.84 | yes |
| Trapezius, middle part | muscle | library, corrected | 4.0 (FJ1554M) | 70.74 | yes |
| Levator scapulae | muscle | library, eased clear of its neighbours | 4.0 (FJ1532M) | 12.96 | yes |
| Rhomboid major | muscle | library, corrected | 4.0 (FJ1536M) | 19.14 | fairly |
| Rhomboid minor | muscle | library, corrected | 4.0 (FJ1537M) | 5.12 | fairly |
| Latissimus dorsi | muscle | library, eased clear of its neighbours | 3.0 (Blatissimus dorsi) | 298.17 | fairly |
| Abductor digiti minimi of the hand | muscle | library, moved with the hand | 4.0 (FJ1466M) | 1.78 | yes |
| Flexor digiti minimi brevis of the hand | muscle | library, moved with the hand | 4.0 (FJ1470M) | 0.65 | yes |
| Flexor retinaculum of the wrist (transverse carpal ligament) | retinaculum | library, corrected, and moved with the hand | 4.0 (FJ1471M) | 1.04 | yes |
| Adductor pollicis, oblique head | muscle | library, moved with the hand | 4.0 (FJ1481M) | 1.19 | yes |
| Opponens digiti minimi of the hand | muscle | library, moved with the hand | 4.0 (FJ1482M) | 0.98 | yes |
| Abductor pollicis brevis | muscle | library, corrected, and moved with the hand | 4.0 (FJ1483M) | 1.84 | yes |
| Opponens pollicis | muscle | library, eased clear of its neighbours, moved with the hand | 4.0 (FJ1501M) | 1.97 | yes |
| Flexor pollicis brevis, superficial head | muscle | library, corrected, and moved with the hand | 4.0 (FJ1514M) | 1.0 | yes |
| Adductor pollicis, transverse head | muscle | library, eased clear of its neighbours, moved with the hand | 4.0 (FJ1515M) | 2.38 | yes |
| Flexor pollicis brevis, deep head | muscle | library, corrected, and moved with the hand | 3.0 (deep head of left flexor pollicis brevis) | 0.91 | fairly |
| Interosseous membrane of the forearm | fascia | library, eased clear of its neighbours | 3.0 (interosseous membrane of left forearm) | 3.69 | fairly |
| Palmar aponeurosis | fascia | library, corrected, and moved with the hand | 4.0 (FJ1502M) | 1.93 | yes; it is there even where palmaris longus is not |
| First dorsal interosseous of the hand | muscle | library, corrected, and moved with the hand | 4.0 (FJ1509M), one of its pieces | 4.24 | fairly |
| Second dorsal interosseous of the hand | muscle | library, moved with the hand | 4.0 (FJ1509M), one of its pieces | 0.65 | yes |
| Third dorsal interosseous of the hand | muscle | library, moved with the hand | 4.0 (FJ1509M), one of its pieces | 0.64 | yes |
| Fourth dorsal interosseous of the hand | muscle | library, moved with the hand | 4.0 (FJ1509M), one of its pieces | 0.62 | yes |
| First lumbrical of the hand | muscle | library, eased clear of its neighbours, moved with the hand | 4.0 (FJ1510M), one of its pieces | 0.5 | yes |
| Second lumbrical of the hand | muscle | library, moved with the hand | 4.0 (FJ1510M), one of its pieces | 0.65 | yes |
| Third lumbrical of the hand | muscle | library, moved with the hand | 4.0 (FJ1510M), one of its pieces | 0.7 | yes |
| Fourth lumbrical of the hand | muscle | library, moved with the hand | 4.0 (FJ1510M), one of its pieces | 0.41 | yes |
| First palmar interosseous of the hand | muscle | library, moved with the hand | 4.0 (FJ1511M), one of its pieces | 0.3 | yes |
| Second palmar interosseous of the hand | muscle | library, moved with the hand | 4.0 (FJ1511M), one of its pieces | 0.33 | yes |
| Third palmar interosseous of the hand | muscle | library, moved with the hand | 4.0 (FJ1511M), one of its pieces | 0.24 | yes |
| Coracoacromial ligament | ligament | made by us |  | 0.46 | fairly |
| Conoid ligament (coracoclavicular) | ligament | made by us |  | 0.44 | fairly |
| Trapezoid ligament (coracoclavicular) | ligament | made by us |  | 0.31 | fairly |
| Acromioclavicular ligament | ligament | made by us |  | 0.29 | fairly |
| Superior transverse scapular ligament | ligament | made by us |  | 0.03 | fairly |
| Coracohumeral ligament | ligament | made by us |  | 0.88 | fairly |
| Transverse humeral ligament | ligament | made by us |  | 0.19 | fairly |
| Anterior sternoclavicular ligament | ligament | made by us |  | 0.17 | fairly |
| Posterior sternoclavicular ligament | ligament | made by us |  | 0.21 | fairly |
| Interclavicular ligament | ligament | made by us |  | 0.17 | fairly |
| Costoclavicular ligament | ligament | made by us |  | 0.3 | fairly |
| Glenoid labrum | cartilage | made by us |  | 0.65 | fairly |
| Capsule of the shoulder joint | ligament | made by us |  | 2.9 | fairly |
| Superior glenohumeral ligament | ligament | made by us |  | 0.51 | for a physiotherapist to check: the three bands vary much; course as in textbooks, widths ours |
| Middle glenohumeral ligament | ligament | made by us |  | 0.58 | for a physiotherapist to check: widths ours |
| Inferior glenohumeral ligament, front band | ligament | made by us |  | 0.28 | for a physiotherapist to check: widths ours |
| Inferior glenohumeral ligament, back band | ligament | made by us |  | 0.16 | for a physiotherapist to check: widths ours |
| Joint cartilage of the head of the humerus | cartilage | made by us |  | 2.92 | fairly; thinner than life, for want of room in the library's joint |
| Joint cartilage of the glenoid cavity | cartilage | made by us |  | 0.54 | fairly; thinner than life, for want of room in the library's joint |
| Ulnar collateral ligament of the elbow, front bundle | ligament | made by us |  | 0.11 | yes |
| Ulnar collateral ligament of the elbow, back bundle | ligament | made by us |  | 0.04 | fairly |
| Ulnar collateral ligament of the elbow, transverse bundle | ligament | made by us |  | 0.03 | fairly |
| Annular ligament of the radius | ligament | made by us |  | 0.57 | yes |
| Radial collateral ligament of the elbow | ligament | made by us |  | 0.2 | fairly |
| Lateral ulnar collateral ligament | ligament | made by us |  | 0.09 | fairly |
| Oblique cord | ligament | made by us |  | 0.09 | fairly |
| Bicipital aponeurosis (flat tendon of biceps) | fascia | made by us |  | 0.36 | fairly |
| Interosseous membrane, central band | ligament | made by us |  | 0.3 | fairly |
| Palmar radiocarpal ligament, outer band (radioscaphocapitate) | ligament | made by us |  | 0.11 | fairly |
| Palmar radiocarpal ligament, inner band (radiolunotriquetral) | ligament | made by us |  | 0.12 | for a physiotherapist to check: today often described as two, long radiolunate and lunotriquetral |
| Palmar ulnocarpal ligament | ligament | made by us |  | 0.05 | fairly |
| Dorsal radiocarpal ligament | ligament | made by us |  | 0.16 | fairly |
| Dorsal intercarpal ligament | ligament | made by us |  | 0.12 | fairly |
| Radial collateral ligament of the wrist | ligament | made by us |  | 0.02 | fairly |
| Ulnar collateral ligament of the wrist | ligament | made by us |  | 0.04 | fairly |
| Articular disc of the distal radioulnar joint (of the triangular fibrocartilage) | disc | made by us |  | 0.18 | fairly |
| Extensor retinaculum of the wrist | retinaculum | made by us |  | 1.36 | fairly |
| Palmaris brevis | muscle | made by us |  | 0.85 | for a physiotherapist to check: its size is ours |
| Extensor hood of the index finger | fascia | made by us |  | 0.47 | fairly; a simple form |
| Extensor hood of the middle finger | fascia | made by us |  | 0.52 | fairly; a simple form |
| Extensor hood of the ring finger | fascia | made by us |  | 0.48 | fairly; a simple form |
| Extensor hood of the little finger | fascia | made by us |  | 0.36 | fairly; a simple form |
| Collateral ligaments of the knuckles | ligament | made by us |  | 0.33 | fairly; a simple form |
| Collateral ligaments of the finger joints | ligament | made by us |  | 0.23 | fairly; a simple form |
| Deep transverse metacarpal ligament | ligament | made by us |  | 0.4 | fairly; a simple form |
| Fibrous sheath of the thumb (its middle, oblique part) | retinaculum | made by us |  | 0.15 | fairly; the rings at the two joints are not shown |
| Fibrous sheaths of the fingers (A2 and A4 pulleys) | retinaculum | made by us |  | 0.86 | fairly; only the two chief rings of each finger, a simple form |
| Palmar plates of the finger joints and the thumb | ligament | made by us |  | 0.99 | fairly; a simple form |
| Scapholunate interosseous ligament | ligament | made by us |  | 0.08 | fairly; a simple form |
| Lunotriquetral interosseous ligament | ligament | made by us |  | 0.1 | fairly; a simple form |
| Articular disc of the sternoclavicular joint | disc | made by us |  | 0.21 | fairly; its thickness is set by the room between the bones |
| Cartilage of the elbow joint | cartilage | made by us |  | 2.64 | fairly; the rim of the radial head and the small notch of the ulna beside it are not covered; thinner than life |

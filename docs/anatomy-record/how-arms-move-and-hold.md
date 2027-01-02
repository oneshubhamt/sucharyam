# The hand and arm: what the shape, the rig and the poses are built on

2 Jan 2027. Degrees and millimetres. **Made from published studies and general anatomy; no hand therapist or physiotherapist has checked it.** Marks: a number in brackets [1] is a source, listed in §6 with how much of it was read; **(g)** is general anatomy, not looked up; **(ours)** is our choice. With it: `poses.json` (made by `make_poses.py`) and `check.md`.

**If you read only this**
1. At rest the fingers are *nearly alike*, each bent a little more than the one before: 58, 67, 70, 77 degrees in all, index to little. The wrist is bent *back* by 5 to 15, even in a hanging arm.
2. A hand flat on a table has its knuckles bent *back* about 10, or the fingertips would go through the table.
3. A flat palm needs the forearm to lie low: **the wrist's angle is the forearm's slope to the surface, less about 7.** No steeper than about 45 in comfort, 57 at most. An arm that pushes straight down goes on an edge or a rail, not on a flat palm.
4. End joint and middle joint go together when a finger closes in the air; they come apart when the finger presses on something.
5. All the turning of the palm happens between elbow and wrist.

## 1. Ranges

### 1.1 Fingers (bending plus, straightening back minus)

| Joint | Published, active | Older | **Hold a drawn hand to** |
|---|---|---|---|
| `.knuckle` (MCP) | index to little 80, 85, 87, 86 (seven studies) [1]; 84 to 87, back 22 to 26 (390 Indian hands) [2] | 76, 76, 64, 85; back 22, 14, 11, 20 (8 people of 47 to 68) [3] | **-20 to 85** |
| `.middle` (PIP) | 104, 107, 107, 104 [1]; 92 to 97 [2] | 94, 89, 92, 86 (spread 15 to 20) [3] | **0 to 95; to 105 only in a closed fist** |
| `.end` (DIP) | 68, 70, 66, 69 [1]; 82 to 85 [2] | 54, 57, 47, 76 [3] | **-10 to 55; to 65 only in a closed fist** |
| `.spread` | widest gaps between neighbours about 20, 17, 28 (index-middle, middle-ring, ring-little) [4] | not found; take four fifths (ours) | **from the middle finger's line: index 20, ring 17, little 45 at most** |
| `ring.base`, `little.base` | whole travel 20 and 27 in dead hands; the 2nd and 3rd only 11 and 7 [5] | no figure | **0 to 10 and 0 to 15** |

- Passive is a little more than active, mostly backward at the knuckles: to -30 or more, and the end joint to -10 when its pad is pressed (g). Women's knuckles go further back than men's [6].
- **Spread dies as the knuckle bends:** whole at 0, half at 45, under 5 at 80 (g: the side ligaments tighten). `.spread` is 0 when a finger is parallel to the middle one.
- Older fingers often don't quite straighten: in older people let the middle joint stop at 3 to 5 and the end joint at 5 (ours).

### 1.2 Thumb

Zero: its metacarpal lies in the plane of the palm beside the index finger's, with the joints beyond straight. `thumb.across`: plus is over the palm, minus is stretched away sideways. `thumb.out`: forward, out of the palm's plane.

| Joint | Published | **Hold to** |
|---|---|---|
| `thumb.across` | 45 in all (spread 15) in CT of 44 people to age 75; the same at any age and in both sexes [7]. 20 over, 17 away [3] | **-20 to 25** |
| `thumb.out` | 42 in all (spread 10) [7] | **0 to 42** |
| `thumb.knuckle` | 48 bent, 28 back at 47 to 68 years [3]; the young 61 [1]. Varies very much | **-10 to 50** |
| `thumb.end` | 70 bent, 29 back (spread 25) [3]; 81 [1] | **-15 to 65** |

### 1.3 Wrist

| | Published | Older | **Comfort** | **Never past** |
|---|---|---|---|---|
| Bent back (`wrist.flex` minus) | 60 covers every daily task, 40 most of them [8] | 55 [3]; men of 60 to 69 lose about 41% against the young [9], another study finds 5 degrees less [10] | **35 to rest or steady, 50 to bear weight** | **60** |
| Bent forward (plus) | 54 for daily tasks [8] | 80 [3]; 10 less than the young [10] | 30 | 60 |
| To the thumb (`wrist.side` plus) | 17 [8] | about 28 [3]* | 8 | 15 |
| To the little finger (minus) | 40 [8] | about 44 [3]* | 15 | 25 |

- *The table in [3] calls these two "pronation" and "supination" of the wrist; we read them as the side bends, from their size.
- **The sources disagree on how much older wrists lose:** 5 degrees or 41%. We hold to the careful side. `FIGURE.md` allows 70; **we advise 60, and 50 wherever a person over 60 bears weight.** Reason: an older wrist may have only 45 to 55 of its own, and pressure in the carpal tunnel climbs past about 33 back, 49 forward, 15 to 22 sideways (the angles that spare three people in four) [11]. A push-up on the floor measured about 60 [12].
- The side bend shrinks as the wrist bends back (g): past 40 back, hold it within 10.

### 1.4 Elbow, forearm

| | Published | **Hold to** | At ease |
|---|---|---|---|
| `elbow.flex` | 45 to 69 years: 148 women, 144 men; straight past zero by 4 in women, short of it by 1 in men [13] | 0 to 140 | 10 to 110 |
| `forearm.turn`, palm down (minus) | 81 women, 78 men passive [13]; 75 active [3] | -75 | -60 to +30 |
| palm up (plus) | 87 and 82 passive [13]; 75 active [3] | 75 | |

- **Carrying angle** (arm straight, palm forward: forearm slants away from the body): **11 in men, 14 in women** [14]. An X-ray study of 422 found no true difference between the sexes [15]. It goes as the elbow bends, to nothing at about 90 (g), and is hardly seen with the palm down.
- **Where the turn happens (ours, from g):** the ulna stays; the radius crosses over it. Share of `forearm.turn` the surface has taken, from the elbow's crease to the wrist's: **0 at the crease, 0.15 at a quarter, 0.45 at half, 0.8 at three quarters, 1 from 95% on.** None in the wrist, none above the elbow. Palm up, the forearm is a flat oval with its widest part near the elbow; palm down, rounder in the middle. At the wrist it is always a flat oval, about 1.4 wide to 1 deep. The bump of the ulna shows on the back, little-finger side, with the palm down, and sinks away with the palm up.

### 1.5 Shoulder and blade

| | Published | Older | **Hold to** | At ease |
|---|---|---|---|---|
| `shoulder.flex` forward | 169 to 172 passive, 20 to 44 [13] | 164 to 168 at 45 to 69 [13]; active flexion falls by about 40 from the young to the very old [16] | 140 | -20 to 70 |
| backward | about 50 to 60 (g) | less | -40 | |
| `.abduct` | | falls by 37 to 40 [16] | -30 (across the chest) to 120; past 90 only turned outward | 5 to 35 |
| `.rotate`, arm at the side | in about 70, out about 60 (g) | out 10 less [17] | -70 to 60 | -50 to 10 |

**The blade's share** (pins in the bones of 12 people) [18]: for 1 degree of the blade, 2.1 to 2.4 at the shoulder joint. For a drawn figure, with E the arm's angle to the trunk:

- blade turned up = 5 at rest + **0.15 E up to E = 30, then 0.35 for each degree more** (first part ours): 9.5 at 30, 30 at 90, 41 at 120. The shoulder joint does the rest.
- collar bone: outer end lifts from 6 to 17, draws back from 19 to 39, rolls back by 31, over the whole lift; take each in proportion to E up to 130.
- blade tips back from 13 forward to 8 back.
- Pushing down on arm rests the shoulder girdle *sinks*: never draw the shoulders up at the ears. Reaching forward, the blade slides round the ribs by 2 to 4 cm (ours).

## 2. What moves together

1. **End joint with middle joint, closing in the air:** end = 0.35 x middle up to 30, then 10.5 + 0.7 x (middle - 30); so 25 at 50, 38 at 70, 60 at 100. (ours, fitted: rest gives 0.3 to 0.4 [19]; fists give slopes of 0.41 to 0.80, differing between studies and fingers [20].) **Allowed either side: 15.** In contact the rule is off: the slope falls and the error grows to 9 to 13 [20], and a pressed fingertip may bend back while the middle joint is bent.
2. **Neighbours follow each other.** When the index finger bent alone, the middle one came along by 26% in the young and 47% at 68 to 84 years [21]. So older hands move more as one. Neighbours differ at most by 15 at the knuckle, 20 at the middle, 15 at the end; ring and little by 12 (ours).
3. **The cascade at rest.** Measured standing, arms hanging, 40 young people [19]:

| | knuckle | middle | end | sum | **we draw** |
|---|---|---|---|---|---|
| index | 27 | 26 | 10 | 63 | 25, 25, 9 |
| middle | 32 | 27 | 10 | 69 | 29, 28, 10 |
| ring | 24 | 32 | 8 | 64 | 28, 32, 10 |
| little | 29 | 34 | 12 | 74 | 30, 35, 12 |
| wrist | 16 back, 6 to the little finger | | | | 5 to 15 back, 5 |

   Spread between people: about 5 at the knuckles, 8 to 11 at the middle, 5 at the ends. Men and women alike. The ring finger's knuckle was measured straighter than its neighbours'; we smooth it, inside the spread. **The cascade is gentle.** The fan of a textbook drawing is too strong, and looks like a claw. For `FIGURE.md` §3: "bend a little, *nearly* alike, each slightly more toward the little finger".
4. **Fingers come together as they close,** and each one bent by itself points roughly at the scaphoid, at the thumb side of the palm's heel [22]. So: fan at 0, side by side at 60, tips touching side by side in a fist. Bent one by one the lines meet; in a fist the fingers press each other parallel [22]. Hinges: each finger's own, square to *that* finger; the little finger's leans most.
5. **The thumb's path.** From beside the index finger it goes *out* first, then *across*, and rolls as it goes, so that its pad comes to face the fingers' pads. **Roll = 0.36 x (across + 20) + 0.42 x out** (from the axes measured in [7]: 34 in all; another method gives a middle value of 31 in women of 62 to 76 [23]). The roll peaks later than the swing out [23]. At rest the thumbnail stands about square to the fingernails; on a flat hand it is tilted some 30 to 45; facing the little finger it looks away from the palm (g).
6. **Wrist and fingers (tenodesis).** Wrist back, the fingers bend; wrist forward, they open (g). For each 10 further back than the resting 10: knuckle +3, middle +4, end +1.5; the other way, the same less (ours, about 60% of what the tendons' travel would give; **no source with degrees was found**). Only for a loose hand.
7. **Arches.** *Across the wrist:* fixed. *Across the knuckles:* they move: index and middle stand still, ring and little come forward (`ring.base`, `little.base`). At rest the palm is a shallow bowl, its middle 5 to 8 mm deep; in a fist 10 to 15; pressed flat 1 to 4, never quite gone. *Along:* the closing finger. (g; millimetres ours)

## 3. Lengths and thicknesses

Bones, 66 adults of 19 to 78, X-ray, men and women together [24]; beside them our anatomical man, and the distance between his joints' middles, which is what the rig needs.

| mm | Metacarpal | First phalanx | Middle | End | Flesh at the tip |
|---|---|---|---|---|---|
| Thumb | 46.2 · he 47.9 | 31.6 · 31.4 (**32.2**) | | 21.7 · 25.0 | 5.7 |
| Index | 68.1 · 71.1 | 39.8 · 39.8 (**43.7**) | 22.4 · 25.4 (**23.9**) | 15.8 · 19.0 | 3.8 |
| Middle | 64.6 · 68.2 | 44.6 · 44.8 (**48.5**) | 26.3 · 30.5 (**29.1**) | 17.4 · 18.2 | 4.0 |
| Ring | 58.0 · 61.0 | 41.4 · 42.0 (**46.1**) | 25.7 · 29.5 (**29.0**) | 17.3 · 15.7 | 4.0 |
| Little | 53.7 · 56.4 | 32.7 · 34.1 (**37.3**) | 18.1 · 22.2 (**21.5**) | 16.0 · 16.3 | 3.7 |

In bold: middle of joint to middle of joint, from `anatomy/w/j1.json` as it stood on 27 Dec. He is an ordinary man; his middle phalanges are 2 to 4 long. Spread between people: 4 to 12 in a hundred.

- **The web** lies 11, 12, 14 and 14 mm beyond the knuckle joint (worked out from [24]), so a finger looks much shorter from the palm than from the back. From web to tip, men and women together: 71, 81, 75, 58.
- **Order of the tips:** middle longest, ring and index close, the little finger's tip at about the ring finger's end joint (g).
- **Women:** metacarpals 0.92 to 0.93 of men's [25]; hand length 0.93, breadth 0.88 to 0.93 [26, 27, 28]; finger width at the end joint 0.90 [26]. **Take 0.93 in length, 0.90 across.** A woman's hand is narrower, not just smaller.

| mm, men / women | Young Japanese [26] | Chinese adults, middle value of 1988, and worked out for 2016 [27] | US workers [28] | **Use** |
|---|---|---|---|---|
| Hand length | 181 / 169 | 183 / 171; 188 / 177 | 190 / 174 | **183 / 170** |
| Breadth at the knuckles | 87 / 76 | 82 / 76; 86 / 80 | 90 / 79 | **85 / 77** |
| Width at the end joint: thumb, index, middle | 19.7, 15.4, 15.6 / 17.5, 13.8, 14.0 | | | as [26] |

- **Round the finger** (where along it is not said; taken as the middle joint, the widest): thumb, index, middle, ring, little 72, 69, 71, 67, 59 in men and 62, 60, 61, 58, 51 in women [28]: women 0.87. Those hands were broad (90 and 79). For ours that is about 20, 20.5, 19.5 and 17 wide at the middle joint in men, and 18, 18, 17 and 15 in women, a little less in depth; ring and little at the end joint 14.5 and 13, and 13 and 11.5; palm at the knuckles 28 deep and 25, the heel and the thumb's ball deeper (ours from there).
- The same people's finger lengths, 74, 81, 76, 61 in men and 67, 74, 69, 54 in women [28], agree with the web-to-tip figures above; women 0.90 to 0.91.
- Nail: as long as half the end section, three quarters as wide as the finger; on the fingers it faces the back, not the side (g).
- **Creases to draw, if any:** one at the wrist, one in the palm below the knuckles, two at the middle joint's palm side; on the back only a hint at the middle joints.
- No figures for older Indian women and men were found. Older *length* does not change (bone); take the younger people's.

**Age in the look.** Skin and fat thin, the small muscles between the bones shrink, veins, tendons and joints stand out [29: search extracts only]. For this flat style (ours): older hands get *joints* 5 to 8% wider, sections between them 3 to 5% slimmer, slight hollows between the metacarpals and beside the thumb, fingers that don't quite straighten, a squarer base of the thumb, nails a little flatter. **No drawn veins, no spots, no knobbly end joints:** those are disease or caricature, and a patient sees herself in it. Climbers near 56 often had bony lips at these joints, and bent the middle joint less under load (65 against 85) [30].

## 4. Forces, and what is safe to show

1. **Flat palm.** In push-ups the heel, in its middle and on the little finger's side, carries the most [31]. Draw contact: heel first, then the pads under the knuckles, then the fingertips. Daylight under the hollow and the middle joints.
2. **The rule of the slope** (ours, geometry): wrist back = slope of the forearm to the surface - 7. The 7 is the palm's own slope, its heel being thicker than its front. So: hands *in front of* the elbows on a counter; on a wall, the elbow lower than the hand, the forearm rising 35 or more.
3. **Pushing up from a chair.** At a table, people of 65 to 98 put about 14% of their weight on both hands together; single hands of 20 to 30% are reported elsewhere (told by [32], not opened). The hand goes on the *front end* of the arm rest with the fingers over it. Where the end is rounded down, let the palm slope with it: each degree of slope is one less for the wrist. Hands there before the weight comes. Elbows end at 15 to 30, never locked back.
4. **A rail.** Comfort is best at a thickness of 20% of the hand's length (34 to 37 mm) [33], grip strongest at 18% [34]; for catching one's balance, 38 mm round did best with older people too [35]. **An arm rest of 5 to 6 cm is for pushing down on, not for clinging to:** the fingertips don't come round to the palm, and the picture should show that gap. The thumb goes round the other side, for a rail that must hold one; lying along it is fine for an arm rest.
5. **Fitting round a thing** (ours, geometry): for a round thing of radius R with flesh of 7 under the bone, middle joint = atan(a / 2(R+7)) + atan(b / 2(R+7)), with a and b the two sections' lengths; the end joint likewise. For 60 mm it gives 52 and 36 where CT found 48 and 35; for 120 mm, 30 and 20 against 25 and 19 [36]. The knuckle bends much less than it says, since the palm doesn't lie on the thing whole: CT 40 at 60 mm.
6. **A strap.** Across the palm, out between thumb and index finger and at the little finger's side. Four fingers closed, thumb *over* them while pulling. Knuckles in line with the forearm, wrist straight to 25 back, **never pulled forward.** Not wound round the fingers, nor tight round the hand; one turn round the palm is enough, and it must fall off when the hand opens. Weak hands: a loop at the strap's end, over the palm (ours).
7. **A ball of 20 cm.** Ready: fingers open and slightly bent, thumbs up or up and in, palms 24 to 30 cm apart. The *pads* meet it first, then the arms give toward the chest. Holding: hands at its sides, a little under the middle. Never fingertips pointing at the ball: that is how a finger is jammed (ours). For balance with busy arms: soft, light, slow, within reach.

## 5. The arm in each pose

`poses.json` gives shoulder, elbow, forearm and wrist for each pose, as a start and a comfortable range, for an **upright trunk** (or one lying straight). Starts were worked out with the app's own way of turning, for an arm of 30 and 25 cm, so that the palm looks where it should; they are starts, and the solver moves them to the real furniture. What to look for:

| Pose | The arm |
|---|---|
| Hanging | Slightly in front of the seam, elbow bent 10 to 20, palm to the thigh and a little back |
| Counter, steadying | Upper arm nearly hanging, elbow about 60, hands 30 to 35 cm in front of the shoulder, a shoulder's width apart; fingers ahead or a little inward |
| Counter, weight | The same with the forearm up to 50 steep; beyond that the heel of the hand on the edge |
| Push from arm rests | Hands beside or ahead of the hips, elbows back and below the shoulders, shoulders low |
| Wall | Hand at about shoulder height, elbow lower and bent at first, never out to the side more than 25 |
| Strap | As in rowing: elbow near the ribs, forearm in line with the strap, wrist straight |
| Side-lying, top hand | In front of the chest, elbow bent about 90, forearm sloping down to the bed, shoulder not rolled forward on to the face |
| Belly, chest | Elbow low and supported; the palm finds the body with the forearm in its middle turn, thumb toward the head |
| Ball | Elbows beside the ribs, bent 90 to 105, forearms a little up, shoulders low |

## 6. Sources

Read: **W** whole, **T** the tables or asked-for parts of the whole page, **A** abstract, **X** only what a web search quoted. Found partly through PubMed.

| | | Read |
|---|---|---|
| 1 | Lee and Jung 2014, Safety and Health at Work, [PMC4372184](https://pmc.ncbi.nlm.nih.gov/articles/PMC4372184/), its table of seven studies | T |
| 2 | Ibrahim 2024, 390 Indian hands, [Consensus record](https://consensus.app/papers/details/w:4570a1ec-df2c-4830-80db-1ff87d2129a1/). Found no change with age | A |
| 3 | Srivanitchapoom 2016, healthy group of 8, [doi](https://doi.org/10.1016/j.jht.2016.02.001) | T |
| 4 | Fingers spread on a table, photographs, [record](https://katalog.lib.cas.cz/KNAV/EdsRecord/edb,163353548) | X |
| 5 | El-Shennawy 2001, [doi](https://doi.org/10.1053/jhsu.2001.28761) | A |
| 6 | Mallon 1991, [doi](https://doi.org/10.1016/s0363-5023(10)80155-8) | A |
| 7 | Crisco 2015, [doi](https://doi.org/10.1016/j.jhsa.2014.10.062) | W |
| 8 | Ryu 1991, [doi](https://doi.org/10.1016/0363-5023(91)90006-w) | A |
| 9 | Chaparro 2000, 147 people over 60, [record](https://soar.wichita.edu/handle/10057/4617) | X |
| 10 | Chen 2025, 60 young and 60 old in Taiwan, [Consensus record](https://consensus.app/papers/details/w:4a70ad04-efd4-400e-85a3-4c0d259de953/) | A |
| 11 | Keir 2007, [Consensus record](https://consensus.app/papers/details/w:d4f79b62-896e-4997-87c5-02b1bd6e1b16/) | A |
| 12 | Kaminsky 2026, one person's push-ups, not peer-reviewed, [Consensus record](https://consensus.app/papers/details/w:d3898967-54ac-4cf1-83ed-733e242cdc19/) | A |
| 13 | Soucie 2011, 674 people, [CDC's table](https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html), [doi](https://doi.org/10.1111/j.1365-2516.2010.02399.x) | T |
| 14 | Amis and Miller 1982, [PubMed](https://pubmed.ncbi.nlm.nih.gov/7184689/) | A |
| 15 | Beals 1976, [PubMed](https://pubmed.ncbi.nlm.nih.gov/954311/) | A |
| 16 | Gill 2020, [doi](https://doi.org/10.1186/s12891-020-03665-9) (the page would not open) | X |
| 17 | 6,635 people's shoulders, 2023, [PMC9937824](https://pmc.ncbi.nlm.nih.gov/articles/PMC9937824/); over 60 against under 20 | X |
| 18 | Ludewig 2009, [doi](https://doi.org/10.2106/JBJS.G.01483) | T |
| 19 | Lee and Jung 2010, resting hand and wrist, in Korean, [doi](https://doi.org/10.5143/JESK.2010.29.5.727) | W (method and tables) |
| 20 | Roda-Sales 2022, with its table of earlier studies, [doi](https://doi.org/10.7717/peerj.14051) | T |
| 21 | van Beek 2019, [Consensus record](https://consensus.app/papers/details/w:cf220714-d7d9-4167-91b8-7bd2ca172852/) | A |
| 22 | Yale's hand surgeons' handbook, [page](https://handipedia.yale.edu/evaluate-for-malrotation) | T |
| 23 | Kuroiwa 2018, [doi](https://doi.org/10.1186/s13018-018-0999-3) | W |
| 24 | Buryanov and Kotiuk 2010, [paper](https://scielo.conicyt.cl/pdf/ijmorphol/v28n3/art15.pdf) | W |
| 25 | Lichtig 2024, [doi](https://doi.org/10.1016/j.jhsg.2023.09.006) | T |
| 26 | Shirato 2017, 38 people of about 21, [doi](https://doi.org/10.1589/jpts.29.1914) | T |
| 27 | Chinese standard GB 10000-1988, told in [doi](https://doi.org/10.1155/2022/9688441) | W |
| 28 | US meat workers, 147 men and 103 women, [CDC](https://stacks.cdc.gov/view/cdc/187718) | T |
| 29 | Reviews of the ageing hand, [PMC10063163](https://pmc.ncbi.nlm.nih.gov/articles/PMC10063163/) and others | X |
| 30 | Leipner 2026, [Consensus record](https://consensus.app/papers/details/w:f58deba9-447a-471a-869a-740df6bbb9bb/) | A |
| 31 | Chuckpaiwong 2009, ten people, [PubMed](https://pubmed.ncbi.nlm.nih.gov/19644626/) | A |
| 32 | Nomura 2026, 56 people of 65 to 98, [doi](https://doi.org/10.3390/bioengineering13111378) | T |
| 33 | Kong and Lowe 2005, [Consensus record](https://consensus.app/papers/details/w:76532486-e258-4985-a35b-4055e6d1a21e/) | A |
| 34 | Rossi 2012, [Consensus record](https://consensus.app/papers/details/w:258bd540-16e5-43c7-9c43-398fd8b5ed7a/) | A |
| 35 | Gosine 2021, 16 older and 16 younger, [doi](https://doi.org/10.1016/j.jbiomech.2021.110788) | A |
| 36 | Shimawaki 2019, [doi](https://doi.org/10.1155/2019/2839648) | T |

**What no source settled:** degrees for wrist-and-finger tenodesis; finger ranges over 70; how the forearm's skin shares the turn; hands of older Indians; the palm's thickness; how people of this age really place the wrist when they push up from a chair. **Least sure:** the thumb's resting angles (its knuckle was measured at about 40 with another zero; we draw 20), and the older wrist's limit.

# The older woman's left arm, shoulder to fingertips: how it is made, what it measures, what is wrong, what comes next

State of 2 Jan 2027, third round. One arm of one person; the owner looks at it before the other three are made. No physiotherapist has checked any of it. Nothing in the repository was changed.

**Look at:** `before-after.png` (round 2 above round 3, for the shoulder, the holds and the bony form), `closed-hand.png` (fist, strap, rail's end, arm rest, each from four sides, large), `first-hand.png` (the hand in poses, near, at phone size, day and night, the app's present hand beside it), `whole-arm.png` (the whole arm, bare, in her shirt, and the app today), `bones-inside.png` (the anatomical man's bones in it, straight and bent).

## How it is made

`bash make.sh` does everything in about three minutes (`make.sh female-older net` stops before the sheets). Each script says at its head what it does. In order:

| Step | What it does |
|---|---|
| `straight.py` | Takes MakeHuman's own body (CC0) as the app's figure has it, left half, and straightens the hand on real joints: the middles and axes measured on the anatomical man's bones (`joints.json`, `bones.py`), made her size |
| `sculpt.py` | Makes the net finer (one smooth division), then puts the form right: wrist, palm edges, mounds of thumb and little finger and the hollow, webs, knuckles, finger pads, breadths |
| `rig.py` | 66 bones and the shares, at most four a point |
| `tries.mts`, `thin.py` | Takes points away where no pose misses them: 26,945 to about 4,160 points, never more than 0.035 cm from the fine skin. Kept points are never moved |
| `lines.py` | Nails and creases |
| `pack.py` | The file as the app would fetch it, and its weight |
| `bones-inside.*`, `first-hand.mts`, `whole-arm.mts`, `check.mts` | The sheets and the therapist's tests |

Every number a person might want to change is in `size.py`, with its meaning. `poses.ts` has the poses (the therapist's nineteen, and the limits); `scenes.ts` lays the hand on things with `lay.ts`; `pose.ts` and `arm.ts` pose; `paint.ts` draws as the app does; `whole.ts` puts the arms on the app's figure. `trials/` is for the eye only.

It leans on files outside this folder, which must be kept with it: MakeHuman's data and the body's recipe (`arch/v2/people`, `mpfb`), the man's bones (`master/arm/parts.npz`), `hands/spec/poses.json`, Blender's Python (`bpvenv`), and the app's `core/motion`.

**The rig.** Six bones come from the app's own skeleton (chest, collar bone, upper arm twice, forearm twice); two more, the shoulder blade and the flesh behind the shoulder (`cap`), are worked out from them in `arm.ts`. Seventeen turn about real joints. Forty-one stand between two others, take a part of the turn, and move a little as the joint bends: these keep the inside of a bend full and share the forearm's turn so that the wrist never wrings. Four of them are corrections for the closed hand: one lets the middle of the palm give way by 6 mm as the fingers close on it, three let the skin sink between the knuckles, so that four knuckles read. Five more came in round 3: the ulna's end, which stands out as the elbow bends, and the flesh inside each finger's bent middle joint.

**The drawing.** Nails are small plates a fifth of a millimetre over the skin, with their own two tones. Creases are ribbons with no width of their own, lying on the skin and moved by the same bones; the shader spreads them to an even width on the screen and fades them out between 23 and 7 pixels a centimetre. So they are sharp at any size, cost about 910 points, and are gone at phone size (3.8 pixels a centimetre), where only the nails' tone is left. A picture like the face's would blur near and crawl far off; lines worked out in the shader would cost every pixel.

## The closed hand: what was wrong

The first fist was a slanted wedge. Four causes, in order of weight:

1. **The wrist's 0 (axes).** With `wrist.side` at the 0 of `hands/anatomy/joints.json`, the man's middle metacarpal still leans 5.3 degrees to the little finger's side. On people 0 is that bone in line with the forearm. So the whole hand hung over to the little finger's side, its index knuckle furthest down. Put right: the anatomical hand's maker has since checked it and counts the wrist from the line elbow to wrist; `joints.json` here is a copy of that final file, and no correction of ours is left. His index knuckle also stands furthest of the four; hers is drawn back 4 mm, so that the middle one leads (`shorter`). The row now falls 14 degrees from index to little finger, measured at the joints (21 before).
2. **The pose.** All four knuckles bent to 80 and more made the little finger's side climb. Now 85, 83, 79, 69: the first sections go straight away from the eye and the row stays near level. The thumb was laid by the middles of its pads; now skin is measured against skin (`apart` in `scenes.ts`), and it folds over the middle sections of index and middle finger, nail in view.
3. **The thumb's roll.** Roll at its base alone left the nail looking sideways. It now also turns in half a degree for each degree its knuckle bends (`thumb_turns_in`: that it does is general anatomy, the size is ours), and a little more at its base: the base alone stays within 5 degrees of SPEC 2.5 (8 allowed), but with the knuckle's turn the nail of a closed fist has rolled some 20 to 25 degrees more than SPEC's 34. **The therapist should say whether that is right;** without it the pad can't lie on the fingers.
4. **The shape.** The palm did not give way and no dips stood between the knuckles: the four bones above. The metacarpal heads stand out a little more, the middle one most.

**Hinges put right by eye.** The man's small round bone ends gave the middle and ring fingers hinges tilted 15 degrees across the hand, and the closing fingers leaned to the little finger's side. Ring and little finger's hinges now lean so that closing fingers come together toward the thumb's side (`meet`, `tilt` in `size.py`; SPEC 2.4).

## Against the specification (`hands/spec/SPEC.md`, women)

| | Ours | Wanted |
|---|---|---|
| Hand, wrist's middle to middle tip | 16.7 cm straight in the skin | 17.0 from the crease |
| Breadth at the knuckles | 7.5 | 7.7 |
| Middle joints, index to little | 1.79 1.78 1.67 1.47 | 1.8 1.8 1.7 1.5 |
| End joints, thumb to little | 1.63 1.43 1.44 1.40 1.24 | 1.75 1.38 1.40 1.3 1.15 |
| Wrist, 1 cm above the joint | 5.4 wide, 3.4 deep | an oval, wider than deep |
| Bones standing out of the skin | none | none |
| Weight of both arms | 99 KB gzip, 85 brotli, and 2 for the rig (77 in round 2: the finer net round knuckles, elbow and wrist costs 22) | 80 and 40 |

The therapist's tests that a still hand can take (`node.sh check.mts`):

- **Pass:** every joint in range (but for the fist's ring finger 105.6 of 105 at its middle joint); no end joint bent on a straight finger; neighbours near each other (thumb to little finger: ring and little 15.6 of 15 apart at the end joint); the cascade at rest (59 67 70 77); thumbnail against the fingernails at rest (79) and on a table (46); order and length of the tips; the rail (palm and web 1.5 mm pressed in, every finger on it within 0.4 mm); fingers clear of each other at rest, on a table, with weight, on a thigh, on the rail.
- **Fail:** see the next section. Tests 5, 7, 21, 23 and 26 hold by the way the rig is made and were not run as tests; 32 to 34 need movement; 20, 28 and 30 were not run.

## What is still wrong

Each has why it waits and what it takes. None shows at phone size unless said.

1. **Fist and strap, inside.** The four fingers' ends now touch the palm (0 to 2 mm pressed in; on the strap, 1 mm in to 2 mm off it). What is left is hidden: first sections and palm overlap by 5 to 6 mm at the fold of the index knuckle, and index and middle finger by 3 mm side by side (limit 2). Real flesh flattens there; ours can't. Takes: soft skin, or nothing, since no side shows it.
2. **Arm rest.** Heel and palm now lie on top (2 mm pressed in); the pad under the index knuckle stands 5 mm off, index and middle finger overlap 2 mm at their roots. Takes: the same as 3.
3. **Flat hand.** The pad under the index knuckle stays 6 mm off the table (1), 1 to 2 mm more than in round 2. Takes: a flatter palm under weight, one more small bone.
4. **Thumb to little finger.** They touch (1 mm), but with the side of the thumb's pad, not its middle (7 mm apart): every joint is at its limit there. Takes: the thumb turning further on its own length at the base than SPEC 2.5 allows; the therapist should say.
5. **Fingers bent alone** should point at the scaphoid within 12 mm: middle 1, index 11, ring 14, little finger 33. More lean would push the closed fingers through each other. Takes: a lean that grows only when a finger bends alone.
6. **Little finger on the arm rest and rail** was given no spread to speak of; in `poses.json` the flat hands' spreads (12 and 15) look too wide on this hand, because its fingers fan a little at 0 already. The sheets use 3 on a table and start from 10 with weight.
7. **Thickness at a bent joint** grows 24 to 38 per cent, the little finger's middle joint 56 (20 allowed). Most of that is plain geometry: a tube cut across a right-angled bend is 36 to 41 per cent thicker there. Nothing thins. **I think the test's number is wrong, not the hand;** the therapist should say.
8. **No carrying angle** in the app: see the next section.
9. **Shoulder overhead.** The ball is gone; a slight corner is left at the back of the shoulder's outline, seen from the front and a little to the side. Takes: one more bone there, or the blade's edge as a form of its own. In the shirt a few thin fold lines show in the armpit.
10. **Thumb's zero** was set by eye to SPEC's words (metacarpal beside the index finger's, in the palm's plane).
11. **Narrow shoulders:** the skeleton's, known already.
12. **The therapist's hanging pose** holds the arm 4 degrees out, which puts it into this bare hip; the sheet uses 12.
13. **The fold of the fist,** from the thumb's and the little finger's side: most of the ladder of lines is gone; a small three-cornered gap with a line or two is left, where a real hand's flesh closes. About 3 px on a phone. Takes: an outline that the app fades there as the hand closes (one number to the shader).
14. **Dips between the knuckles** show from behind as the scalloped edge and its shade, and as short lines. The thumb's own edge can't be seen straight from behind, only from a little to its side: there it lies behind the index finger, as on a real fist.
15. **Hand on the hip** bends the wrist back 32. With the palm flat on the crest and the elbow out it can't be straighter: the forearm meets the pelvis at that angle.
16. **Weight on a flat hand** keeps 40 back at the wrist, the arm rest 46 (the app's limit for a loaded wrist is now 50).
17. **The dark spot in the bare armpit** with the arm hanging or the elbow bent is smaller, not gone: the skin folds on itself there. Under the shirt it can't be seen. Takes: the same bone as 9.
18. **On the sheets themselves:** the "before" hands on table, rail, strap and thigh were laid by this harness with the app's own grip, not by the app, and the face has no features because this painter doesn't draw the face's picture.

## The straight elbow's outward slant: what the skeleton needs

Shown in `whole-arm.png`, last row but one: palm forward without it and with it, and hanging. The angle fades as SPEC 1.4 says; how it fades is ours:

    slant = whole x cos(elbow.flex), never below 0, x (1 + sin(forearm.turn)) / 2        whole: 14 in women, 11 in men
    forearm = upperArm . aboutZ(slant x outward(side)) . aboutX(-elbow.flex) . aboutY(forearm.turn x outward(side))

So 14 with the palm forward and the arm straight, 7 hanging at rest, 0 with the palm down or the elbow at 90. In the repository (read, not changed):

1. `source/domain/figure.ts`, `Body`: one more number, `carry`; `content/bodies.ts`: 14 and 11.
2. `tools/figure/pose.ts`, `turnsOf`: the forearm's line as above (it must be given the body). Its opposite, `armAngles` in the newer `wt/arms` copy, must take the slant out before it reads bend and turn, or they come out wrong by a few degrees.
3. `tools/figure/limbs.ts`: `armTo` and `armThrough` think the elbow a plain hinge. With the slant, the angle between the two bones is acos(cos(bend) x cos(slant)): solve bend and slant together (two or three rounds, as the slant depends on the bend and the turn), and turn the forearm by the slant before the bend. `elbowSwung` stays as it is.
4. `skeleton.ts` and `person.ts` need nothing: they take the turns as given. The mesh needs nothing.
5. Every showing is made again: a hand that hangs or reaches free moves outward by up to 5 cm; one that holds something stays, and its elbow moves instead. Hands that hang must be looked at for the hip.

## The other three people, and the right hands

- **Right hands:** mirror the left: points, directions, and the bones' rows (`whole.ts`, `otherSide`). One arm is stored. So that the two never look like copies, give each side its own angles in the movements.
- **Each other person:** one entry in `size.py`'s `SIZE`, beginning from hers, with the breadths for men (SPEC 3), his index metacarpal's `shorter` and less joint fullness for the young; then `bash make.sh <who>`. Two places name her: `armOf` in `arm.ts` takes only `female-older` and `BODIES.female`, and `who` at the head of `scenes.ts`. The body's recipe (`people_base.py`) has all four. I have not run it for the others; expect a round of looking and mending each, chiefly webs, nails and palm breadth.

## What the app would have to change

1. **File** (`content/figure/<who>-arm.bin`, or more columns in the person's file): skin, nails, creases, as `pack.py` writes them: 16-bit places, 8-bit directions and shares, a second set of directions for the light, triangles and places as steps. Creases also have the way they run and a signed half width. Leave the present arms out of the skin.
2. **Rig as data:** bones with their carriers, turns and places, and the between-bones (`out/female-older-rig.json`, 7.2 KB, 1.9 squeezed). `pose.ts` is written for `core/motion` and pure.
3. **Bones to the shader:** the arm is a part of its own with its own bones: 66 x 3 = 198 vectors, and the camera's few, within the 256 that WebGL2 promises. Three drawings with three sets of bones: body, left arm, right arm. The arm begins 9 cm down the upper arm, inside the sleeve, so there is no seam to hide anywhere.
4. **Posing:** the grip (one number) becomes the hand's angles: 17 joints and the two palm angles; a movement names a pose from `poses.json` and how far into it the hand is. Old movements can keep their number: -1, 0 and 1 become flat, rest and fist.
5. **Laying on things:** `lay.ts` takes under a second for most things but is a maker's tool: run it when a movement is made and store the angles. Never in the app.
6. **Shader:** one more input (`ribbon`), and the few lines marked HAND in `paint.ts`. Nails are an ordinary part without an outline.
7. **The sleeve** must be carried by the arm's bones, or the shoulder comes through it when the arm goes up. `whole.ts` shows a way that works on the sheet: each point of the shirt takes the shares of the skin beneath it, evened out twelve times; the "her shirt on" pictures are drawn so. The shirt's lower half must keep its own hip and waist bones, which the sheet leaves out (so its hem hangs a little wide there). Shirt points that need both sets must be handled: cut the shirt at the armhole's ring, or give its bones to the arm's set as well. The cloth itself needs no new shape.

8. **The shoulder girdle** (`core/motion/person.ts`): in place of `SHOULDER_RISES` 5.5 with .35 of it inward, `girdle` in `arm.ts`. The joint rises 4.6 cm, stays as wide as it was (the old rule drew it in by 1.9, which put the arms beside the neck), and slides 2 cm forward when she reaches. The collar bone is aimed at it; the blade turns 5 and .15 a degree to 30, then .35 a degree (SPEC 1.5). `blade` and `cap` are two more bones worked out from these.
9. **Her shirt** (`whole.ts`): round the neck the cloth goes with the chest alone; what the cloth hides is left out of the skin, or the old shoulder comes through; and the cloth has an inner side in its dark tone (`lining`), or the outline fills sleeves and collar with black.
10. **Where a hand touches something:** one soft shadow under it, and the outline whole all round it. A strap should bend where it goes into the fist and comes out; here it runs straight.
11. **Views never to use:** thumb to little finger from the back; reaching forward from behind. Both hide what they should show.
12. **Poses to store** are those the sheets print as they are made; the rail, the arm rest, the thigh and the table come from `scenes.ts`, both arms on a chair's rests from `pushing` in `whole.ts`, the hand on the hip from `trials/hip.mts`.

Sources: MakeHuman (CC0); the man's bones, BodyParts3D, (c) The Database Center for Life Science, CC BY 4.0. They are used for measuring and for `bones-inside.png`; nothing of theirs is in the arm's file but the joints' places, so credit stays due. Numbers: `hands/spec/SPEC.md`, read there, not opened again by me.


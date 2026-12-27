# The anatomical woman

Made from the anatomical man, all four regions, by one smooth change of space and by published numbers. Same form as his `parts`: left side and midline, centimetres, same floor (both soles at y = -7.8), standing, arms hanging, palms forward. Her stature with the scalp is 160.9 cm, that of the app's younger woman. **No physiotherapist has checked her.** The measures of muscles that stand in the man's own notes hold for him only.

**Left out on purpose:** breasts (they are gland and fat, not muscle; the pectoral muscles are shown as an atlas shows them), fat, skin, and the outer genitals. In the pelvic floor the muscles, the perineal body and membrane and the vaginal opening are there.

## How she is made

1. `space.py`: his bones are first reshaped one by one, joint to joint, to the numbers in the table; the pelvis from 41 named points and the rim of the socket. About 3,100 points of these bones steer a thin-plate spline that carries all of space. It folds nowhere (space nowhere shrinks below 0.42 of his or grows above 1.64, checked at points of all parts; the least is under the shoulder blade). Because it is one change of space, whatever touched in him touches in her.
2. `flesh.py`: everything that is not bone, cartilage or disc is then drawn towards the nearest bone, or the inner wall of the belly, by a share that runs smoothly from place to place. It is fitted so that every muscle's volume comes to the published share of a man's. Near knee, ankle, elbow and wrist it is held back, so that tendons keep their distance from the joint. Muscles still too full were thinned round their own middle line, away from bone.
3. `floor.py`: the pelvic floor's own female parts, made new. `words.py`: her texts. `checks.py`: what the change could spoil. `woman.py`: `woman(points, part)`, for any point or part not seen yet.

Run: `bash ../kit/run.sh build.py` (90 seconds), then `sheets.py` and `notes.py`. If a region of the man changes, run them again.

## What differs, how much, and from where

Ours = hers divided by his (or the difference, for angles).

| Measure (cm) | Published woman | man | ratio or difference | Hers | His | Ours | Source | Remark |
|---|---|---|---|---|---|---|---|---|
| top of the skull to the sole | 162.8 | 175.6 | .927 | 160.4 | 171.4 | 0.936 | 1 | chosen: 160.9 with the scalp, the app's woman; his 172 |
| hip joint height | 84.5 (trochanter) | 90.1 | .938 | 76.3 | 81.1 | 0.941 | 1 | from the plane y=0; both soles lie at y=-7.8 |
| pelvic inlet, across | 13.50 | 12.68 | 1.065 | 13.4 | 12.6 | 1.064 | 2 |  |
| pelvic inlet, front to back | 12.46 | 11.92 | 1.045 | 10.5 | 10.1 | 1.035 | 2 | 3 gives 1.12 |
| inlet slope (deg) | 64 | 62 | +2 | 63.7 | 63.7 | +0.1 | 2 |  |
| between ischial spines | 11.22 | 9.36 | 1.199 | 10.9 | 9.06 | 1.201 | 2 |  |
| between tuberosities (inner) | 12.39 | 10.35 | 1.197 | 11.3 | 8.38 | 1.353 | 2 | his is narrow; hers was brought most of the way to the published woman, so the ratio is above it |
| subpubic angle, seen from the front (deg) | 132 | 94 | +38 | 132.0 | 107.7 | +24.3 | 2 | 3 gives 128 and 100. His is wide for a man; hers stands at the published woman, not 38 more than his |
| pubic arch in its own plane (deg) | over 80 to 90 | under 70 |  | 78.9 | 66.1 | +12.8 | textbooks | general anatomy |
| pelvic outlet, front to back | 9.99 | 9.60 | 1.041 | 9.70 | 9.10 | 1.066 | 2 |  |
| hip joints apart |  |  | 1.02 to 1.07 | 18.1 | 17.5 | 1.034 | 2, 9 | 2: between the sockets inside the pelvis, 12.21 and 11.38 |
| iliac crests apart | 27.3 | 27.5 | .99 | 29.0 | 29.0 | 1.001 | 1 | over the skin |
| hip bone height | 17.9 | 19.7 | .91 | 19.4 | 21.5 | 0.902 | 3 |  |
| iliac breadth (ASIS to PSIS) | 11.3 | 11.7 | .96 | 15.3 | 16.2 | 0.948 | 3 | their points differ from ours |
| greater notch width (PIIS to spine) | 4.72 to 4.78 | 4.28 to 4.39 | 1.09 to 1.10 | 4.67 | 4.33 | 1.079 | 3 |  |
| sacrum width | 9.20 | 9.59 | .96 | 11.6 | 11.8 | 0.981 | 3 | a little too wide still |
| sacrum length | 10.0 | 10.3 | .975 | 12.6 | 13.2 | 0.958 | 3 |  |
| sacral slope (deg) | 39 | 39 | 0 | 33.7 | 29.5 | +4.1 | 2 | his is low; her pelvis tips 4 degrees further forward than his, which keeps the inlet slope |
| femoral head diameter | 4.34 | 4.88 | .889 | 4.14 | 4.62 | 0.896 | 4 |  |
| neck-shaft angle (deg) | 126.1 | 124.9 | +1 (not significant) | 125.8 | 126.1 | -0.4 | 4 |  |
| femoral offset | 6.74 (their own way) | 7.33 | .92 | 3.52 | 3.48 | 1.011 | 9 | too long for her by about 0.3 cm |
| bicondylar angle (deg) | 7.75 | 6.13 | +1.6 | 6.8 | 5.7 | +1.1 | 6 | varies between peoples; in some no difference between the sexes (7) |
| hip to knee line, inward (deg) |  |  |  | 3.0 | 2.2 | +0.8 |  |  |
| Q angle (deg) | 15.9 | 13.5 | +2.4 | 14.9 | 14.7 | +0.2 | 8 | 16 gives +2.3 |
| femur length | 42.07 | 43.04 | .957 to .977 | 43.9 | 46.8 | 0.940 | 9 | tall women; .937 from stature |
| condyle width | 7.48 | 8.41 | .889 | 7.35 | 8.14 | 0.904 | 4 |  |
| condyle depth | 6.12 | 6.65 | .92 | 5.63 | 6.26 | 0.900 | 4 |  |
| tibia length |  |  | .935 (height of the tibia) | 36.5 | 38.0 | 0.960 | 1 | hers is .96: see departures |
| foot (bones) length | 24.6 | 27.1 | .908 | 20.3 | 22.2 | 0.916 | 1 | over the skin |
| clavicle length | 13.84 | 15.61 | .887 | 13.7 | 15.3 | 0.894 | 12 |  |
| acromia apart | 36.5 | 41.6 | .879 | 29.7 | 33.3 | 0.893 | 1 | his shoulders are narrow (33 cm): hers keep the ratio, not the centimetres |
| breadth over the deltoids | 45.0 | 51.0 | .882 | 38.9 | 45.4 | 0.857 | 1 | over the skin |
| scapula height |  |  | smaller; number not seen | 13.9 | 15.5 | 0.896 |  | taken as .895, as the clavicle |
| humeral head diameter |  |  | cut-off between the sexes 4.20 | 3.86 | 4.32 | 0.893 | 13 | ratio .895 is ours, by analogy with the femoral head |
| humerus length | 31.1 (acromion to radius) | 33.5 | .928 | 29.3 | 31.0 | 0.944 | 1 |  |
| radius length | 24.1 | 26.8 | .901 | 21.0 | 23.9 | 0.882 | 1 | the forearm's bend takes 0.4 cm from this side |
| ulna length |  |  | .901 | 23.6 | 25.5 | 0.924 | 1 |  |
| carrying angle (deg) | 13.3 | 9.6 | +3.7 | 12.4 | -3.6 | +16.0 | 11 | his arm bends the other way (-3.6); hers follows the published woman |
| hand (bones) length | 18.1 | 19.3 | .937 | 16.5 | 17.6 | 0.938 | 1 | over the skin |
| rib cage width | 27.5 | 30.3 | .910 | 24.9 | 27.2 | 0.917 | 10 |  |
| rib cage depth | 17.8 | 19.5 | .910 | 19.1 | 21.0 | 0.913 | 10 |  |
| rib cage height | 33.4 | 36.6 | .914 | 32.8 | 36.2 | 0.904 | 10 |  |
| rib cage width, low |  |  | men wider, lower down above all | 24.0 | 26.3 | 0.914 | 15 |  |
| body of sternum length |  |  | shorter, also against the manubrium | 9.97 | 11.3 | 0.880 | 14 | numbers not seen; .88 is ours |
| manubrium length |  |  | shorter | 5.39 | 5.98 | 0.902 | 14 | .90 is ours |
| L3 body height | 2.31 (L1, middle) | 2.51 | .91 | 2.72 | 2.98 | 0.914 | 5 | T11 to L2: .90 to .92 |
| L3 body width |  |  | smaller; number not seen | 3.69 | 4.05 | 0.911 |  | .91 is ours |
| lumbar lordosis L1 to S1 (deg) |  |  | no clear difference | 48.7 | 44.4 | +4.3 | 17 | rises with her pelvis; more often described as greater in women |
| skull length | 19.0 | 20.0 | .951 | 19.7 | 20.7 | 0.952 | 1 | head over the skin |
| skull width | 14.8 | 15.4 | .957 | 14.5 | 15.0 | 0.966 | 1 | head over the skin |


**Not from numbers, but from general anatomy** (small on purpose): brow ridge 1 to 1.6 mm flatter, forehead 1 mm steeper, mastoid process 2.5 mm shorter, outer occipital bump 1.4 mm flatter, angle of the jaw 3 mm less flared; face 3 per cent smaller than the vault; larynx 18 per cent smaller. The neck of the femur is turned 4 degrees further forward (16.0 and 10.6 degrees in [5b]) and the socket 3 degrees (20.1 and 17.3 in [13b]). Women's ribs are not made steeper: one CT study says so [15], a larger one found no difference [10].

### Muscle volumes, hers as a share of his

| Group | Published share | From | Hers |
|---|---|---|---|
| gluteus-maximus | 0.75 | 18, 9 | 0.74 |
| gluteus-medius | 0.76 | 18 | 0.77 |
| gluteus-minimus | 0.76 | 18 | 0.74 |
| tensor-fasciae-latae | 0.79 | 18 | 0.77 |
| hip-flexors | 0.68 | region, 21 | 0.69 |
| hip-rotators | 0.84 to 0.90 | 18 | 0.82 |
| adductors | 0.64 to 0.85 | 18 | 0.69 |
| sartorius | 0.78 | 18 | 0.73 |
| rectus-femoris | 0.69 | 18, 9 | 0.69 |
| vastus-lateralis | 0.68 | 18 | 0.71 |
| vastus-medialis | 0.71 | 18 | 0.71 |
| vastus-intermedius | 0.68 | 18 | 0.69 |
| hamstrings-lateral | 0.70 | 18 | 0.69 |
| hamstrings-medial | 0.71 | 18 | 0.71 |
| popliteus | 0.77 | region, 22 | 0.76 |
| pelvic-floor |  | left as her skeleton brings it | 0.90 |
| pectoralis-major | 0.56 | region, 21 | 0.56 |
| pectoralis-minor | 0.60 | region, 21 | 0.59 |
| serratus-anterior | 0.62 | region, 21 | 0.58 |
| deltoid-side | 0.58 | region, 21 | 0.60 |
| deltoid-front | 0.58 | region, 21 | 0.58 |
| deltoid-rear | 0.58 | region, 21 | 0.58 |
| forearm-extensors | 0.60 | region, 21 | 0.60 |
| forearm-flexors | 0.60 | region, 21 | 0.60 |
| forearm-rotators | 0.60 | region, 21 | 0.60 |
| triceps | 0.56 | region, 21 | 0.55 |
| biceps | 0.52 | 19 (area), for length .94 | 0.52 |
| brachialis | 0.58 | 19 (area), for length .94 | 0.58 |
| brachioradialis | 0.58 | region, 21 | 0.56 |
| coracobrachialis | 0.58 | region, 21 | 0.53 |
| infraspinatus | 0.62 | region, 21 | 0.62 |
| subscapularis | 0.62 | region, 21 | 0.59 |
| supraspinatus | 0.62 | region, 21 | 0.63 |
| teres-major | 0.60 | region, 21 | 0.59 |
| teres-minor | 0.62 | region, 21 | 0.61 |
| trapezius-lower | 0.60 | region, 21 | 0.60 |
| trapezius-upper | 0.60 | region, 21 | 0.61 |
| trapezius-middle | 0.60 | region, 21 | 0.59 |
| levator-scapulae | 0.62 | region, 21 | 0.60 |
| rhomboids | 0.62 | region, 21 | 0.63 |
| latissimus-dorsi | 0.58 | region, 21 | 0.61 |
| hand-muscles | 0.68 | region, 21 | 0.69 |
| rectus-abdominis | 0.66 | region, 21 | 0.65 |
| obliques | 0.66 | region, 21 | 0.66 |
| transversus-abdominis | 0.68 | region, 21 | 0.70 |
| multifidus | 0.70 | region, 21 | 0.71 |
| erector-spinae | 0.68 | region, 21 | 0.71 |
| neck-back | 0.63 | 20 | 0.64 |
| quadratus-lumborum | 0.66 | region, 21 | 0.66 |
| neck-side | 0.63 | 20 | 0.62 |
| intercostals | 0.72 | region, 21 | 0.68 |
| diaphragm |  | left as her skeleton brings it | 0.74 |
| neck-front | 0.63 | 20 | 0.64 |
| face |  | left as her skeleton brings it | 0.70 |
| jaw | 0.75 | region, 21 | 0.76 |
| gastrocnemius | 0.77 | region, 22 | 0.77 |
| soleus | 0.77 | region, 22 | 0.77 |
| tibialis-anterior | 0.77 | region, 22 | 0.78 |
| tibialis-posterior | 0.77 | region, 22 | 0.78 |
| toe-extensors | 0.77 | region, 22 | 0.77 |
| peroneals | 0.77 | region, 22 | 0.78 |
| toe-flexors | 0.77 | region, 22 | 0.76 |
| foot-muscles | 0.77 | region, 22 | 0.77 |


Only hips, thighs, neck and elbow flexors rest on measurements of the muscle itself. The hip and thigh study is large but its people were 65 on average; young adults (9 and 7 people) gave the same shares for gluteus maximus and rectus femoris. For chest, back, shoulder, forearm, hand and leg only the region's share was found; how it is spread within the region is ours. No study of the diaphragm or of single pelvic floor muscles by sex was found (pelvic floor as one: .89 in [18]).

## Pelvic floor

| Part | Hers | Rests on |
|---|---|---|
| Vaginal opening | New part: a plain sleeve 1.5 cm high, drawn open; 2.2 by 1.4 cm to the middle of the wall. At rest front and back walls touch | General anatomy; size ours |
| Levator hiatus | 2.7 cm wide inside the sling, 6.2 deep from the lower edge of the symphysis to the sling | Women who had not given birth: 3.6 wide, 4.3 deep by ultrasound [23], 5.0 deep by MRI [24]. Hers is too deep and too narrow |
| Bulbospongiosus | A separate flat band on each side of the opening, from perineal body to pubic arch; thinner than his | Thinner in 19 women than in 14 men [25] |
| Perineal body | Thicker than his | [25] |
| External anal sphincter | Shorter in front (about two thirds of its sides) | Front takes 30 per cent of the canal in women, 38 in men [25] |
| Ischiocavernosus | As his, along her wider arch | Same size in both [25] |
| Perineal membrane, deep transverse perineal | Inner edge ends on the wall of the opening | General anatomy |
| Urethral sphincter | A ring in front of the vagina | General anatomy; in truth thin or open behind |
| Puborectalis | Made new: a U-shaped sling below pubococcygeus, round the bend of the bowel. Carried over from him it lay near the coccyx, 8.4 cm from the pubis | General anatomy; [23, 24] |
| Pubococcygeus | Behind the bowel its inner edge brought to the midline (levator plate); a gap of about 1 cm is left before the coccyx | General anatomy |

## Where she departs from the app's woman

Heights over the sole. App (arms hanging) and hers: hip 84.1 and 84.1; knee 46.9 and 45.2; ankle 7.0 and 7.0; shoulder 126.5 and 130.5. Her knee follows the man's bones and the survey's ratio [1]; the app's shoulder joint lies low. The app's woman stands with her feet wide apart (ankles 17 cm from the middle, hers 7). Put into the app's skin, moved back 4 to 6 cm, her pelvis, spine, chest and belly lie inside it (at most 0.4 cm out); **her shoulder muscles come up to 2.2 cm through and the top of the skull up to 1.2.** The app's skin would have to be fitted there first.

## Checks (his and hers, the same points)

```
ON THE BONE: 38299 points of 383 muscles, tendons, ligaments and fasciae lay on or within 0.12 cm of a bone in him. In her they lie at (cm): middle 0.020 (his 0.030), 95 of 100 below 0.094, furthest 0.234; 0.01 per cent further than 0.2
  parts whose hold is worst (nine tenths of the points within): []
  every one of them still touches the bones it touched: yes
IN THE BONE: deeper than 0.1 cm, his 4.97 per cent of those points, hers 4.69; deepest -0.70 and -0.64; newly deeper by more than 0.08: [(-0.22, 'supinator', 'radius'), (-0.19, 'gluteus-medius', 'hip-bone'), (-0.13, 'flexor-pollicis-longus', 'radius'), (-0.13, 'gluteus-minimus', 'hip-bone'), (-0.11, 'sartorius', 'hip-bone')]
THROUGH A NEIGHBOUR: deeper than 0.2 cm in another muscle, his 147 of 271389 points, hers 98; deepest -1.09 and -0.80; newly deeper by more than 0.12: [(-0.53, 'levatores-costarum-longi', 'longissimus-thoracis'), (-0.38, 'semispinalis-thoracis', 'multifidus')]
TURNED OVER: 173 triangles of 730514 ; most in [(14, 'interosseous-membrane-central-band', 236), (12, 'latissimus-dorsi', 9100), (10, 'brachioradialis', 4872), (7, 'interosseous-membrane-of-forearm', 2760), (7, 'extensor-carpi-radialis-brevis', 2092), (6, 'nuchal-ligament', 1996)]
VOLUMES: 193 muscles with a share to reach: off by 1 per cent in the middle, 6 for nine in ten; more than 10 per cent off: [('gemellus-superior', 0.74, 0.845), ('quadratus-femoris', 0.68, 0.845), ('pectineus', 0.74, 0.85), ('rectus-capitis-anterior', 0.72, 0.63), ('rectus-capitis-lateralis', 0.72, 0.63), ('thyrohyoid', 0.57, 0.63), ('stylohyoid', 0.73, 0.63), ('pterygoideus-lateralis-upper', 0.9, 0.75)]
  all muscle, one side: his 10595 ml, hers 7223 (0.68); below the waist 0.73, above it 0.63; bones 0.78
LEVER ARMS, cm, his and hers
  bends the knee (+): biceps-femoris-long-head 2.2 / 2.0; semitendinosus 4.1 / 3.6; semimembranosus 2.9 / 2.6; gracilis 3.2 / 2.8; sartorius 2.1 / 1.9; gastrocnemius-medial-head 2.7 / 2.4; gastrocnemius-lateral-head 2.7 / 2.4
  bends the knee, 3 cm below the joint (+): patellar-ligament -4.3 / -3.8; biceps-femoris-long-head 2.0 / 1.7; semitendinosus 3.0 / 2.4; gracilis 1.7 / 1.2; sartorius 1.1 / 0.8
  bends the hip (+): iliacus 3.5 / 3.2; psoas-major 3.5 / 3.2; rectus-femoris 2.9 / 2.3; sartorius 5.0 / 4.3; tensor-fasciae-latae 3.0 / 2.3; pectineus 3.7 / 3.5; gluteus-maximus -6.5 / -6.2; piriformis -1.7 / -1.9
  lifts the leg sideways (+): gluteus-medius 4.0 / 3.5; gluteus-minimus 4.2 / 3.6; tensor-fasciae-latae 5.8 / 5.4; gluteus-maximus -1.7 / -1.5
  lifts the leg sideways, 6 cm below the joint (+): adductor-longus -5.2 / -4.6; gracilis -6.5 / -6.1; adductor-magnus -4.9 / -3.8; pectineus -1.7 / -1.1
```

## What is still wrong or doubtful

- **She has his build.** He is muscular, with narrow shoulders (33 cm between the acromia; men average 41.6 over the skin) and long legs. She keeps this: 29.7 cm is narrow for a woman too. Ratios are right, centimetres follow him.
- **Carrying angle.** His forearm bends slightly inward. Hers was turned 14 degrees against his, not the published 3.7, to reach the published woman. The radius came out 0.4 cm short for it.
- **Femur:** the shaft lies about 0.3 cm too far out from the head for its size. The tibia is .96 of his where the survey says .935 for the height of the shin; hip, knee and ankle heights were given the lead.
- **Levator hiatus:** 6.2 cm deep against 4.3 to 5.0 measured, and 2.7 wide against 3.6. It has to hold a vagina and an anal canal that are drawn open. The outer sphincter overlaps the perineal body by 0.4 cm, and pubococcygeus and puborectalis run into each other by up to 0.4 (in life they blend). **The man's own sling still lies near the coccyx: his should be mended the same way.**
- **Q angle:** the published difference is 2.4 degrees; she has only 0.2 more than he (14.9 and 14.7). Her pelvis is no wider at the front spines than his, and her knees come inward by 0.8 degrees only.
- **Quadratus femoris and the gemelli** are smaller than published (.68 and .74 against .845), pectineus too: the sit bones now stand nearer the femur, which is right for a woman, and the muscles between them were not made fuller.
- **Skull marks** are slight and from general anatomy; no measurement was found for them.
- **Upper limb and trunk volumes** rest on a regional share. The best source found, 102 adults and 70 muscles by MRI ([26]), could not be opened; its table should replace ours.
- **Not made:** compressor urethrae, sphincter urethrovaginalis, vestibular bulb, clitoris, uterus and its ligaments, the round ligament in the inguinal canal.
- What is wrong in the man is wrong in her: see the four regions' notes.

## Questions for a physiotherapist

1. Is the pelvis plainly a woman's to your eye, and is the arch (about 130 degrees seen from the front) too wide?
2. Does the elbow's angle (12 degrees) look right, or too much for a figure at rest?
3. Pelvic floor: are the vaginal opening, the bulbospongiosus and the perineal body placed as you would teach them? Should compressor urethrae and sphincter urethrovaginalis be added?
4. Should a teaching woman have broader shoulders than hers, so that she looks average, although his are narrow?
5. Is her muscle bulk that of a healthy active woman, or too much? She has .73 of his volume below the waist and .63 above.

## Sources, and what was read of each

1. [ANSUR II](https://www.openlab.psu.edu/ansur2/), US Army survey 2012: 1,986 women, 4,082 men. The raw data; means worked out here.
2. [Pelvis by CT, 211 women and 181 men, Latvia](https://doi.org/10.5115/acb.2017.50.4.265) (2017): full paper.
3. [Pelvis by CT, 204 adults, Indonesia](https://doi.org/10.1007/s12024-022-00526-w) (2022): its tables.
4. [Femur by CT, 148 Chinese adults](https://consensus.app/papers/details/w:9c55eb6d-2be2-4d8c-88e4-2e9ec7cf670b/) (2019): abstract.
5. [Vertebrae T11 to L2 by CT, 517 adults, Turkey](https://doi.org/10.3390/tomography12080109) (2026): its tables. 5b. [Upper femur by CT, 195 adults](https://doi.org/10.1002/jeo2.71001) (2026): abstract.
6. [Bicondylar angle, 260 Malawian adults](https://pubmed.ncbi.nlm.nih.gov/16060557/) (2005): abstract.
7. [Bicondylar angle in four peoples](https://doi.org/10.1002/ajpa.22972) (2016): abstract.
8. [Q angle, 57 adults](https://doi.org/10.1016/j.knee.2020.03.001) (2020): abstract.
9. [Gluteus maximus, rectus femoris and bones by MRI, 9 women and 7 men](https://repository.tudelft.nl/record/uuid:c7b8ad57-e4db-49ae-ae0f-049608c630be), thesis, Delft (2025): its tables, which also quote Lube (3 and 3 people).
10. [Rib cage by CT, 1,719 adults](https://doi.org/10.3389/fbioe.2024.1432911) (2024): its tables.
11. [Elbow by X-ray, 300 adults, India](https://doi.org/10.4103/jpbs.jpbs_287_25) (2025): its tables.
12. [Clavicles of 30 patients by CT](https://doi.org/10.3390/life14070888) (2024): abstract.
13. [Shoulder by CT, 217 adults](https://consensus.app/papers/details/w:1c90b2a9-fa5f-4afb-9f1a-3d224f6dfa70/) (2026): abstract. 13b. [Hip socket by CT, 197 Koreans](https://consensus.app/papers/details/w:9cb9e43f-de88-488d-9564-a1de26c13f86/) (2022): abstract.
14. [Sternum by CT, 443 adults](https://doi.org/10.1097/md.0000000000000240) (2014): its text; the table of means was not in it.
15. [Rib cage shape by sex, 42 adults](https://consensus.app/papers/details/w:a2e34df5-9cd6-4fdc-8ed1-a3e7a247255b/) (2016): abstract.
16. [Q angle, 69 adults](https://doi.org/10.1302/0301-620x.87b11.16485) (2005): abstract.
17. [Spine and pelvis standing, 392 adults, Taiwan](https://doi.org/10.1007/s11999.0000000000000140) (2018): abstract and part of the text (pelvic incidence 48 and 50 degrees, no difference).
18. [Hip and thigh muscles by MRI, 5,199 women and 5,641 men, UK Biobank](https://www.medrxiv.org/content/10.64898/2026.02.25.26347009v1.full) (2026, preprint): table 2.
19. [Muscle areas by CT, 8 and 8 adults](https://doi.org/10.1007/bf00235103) (Miller 1993): abstract.
20. [Neck muscles by MRI, 6 and 11 adults](https://doi.org/10.1016/j.jbiomech.2012.12.018) (2013): abstract.
21. [Muscle mass by MRI, 468 adults](https://doi.org/10.1152/jappl.2000.89.1.81) (Janssen 2000): abstract (40 per cent less above, 33 below).
22. [Lower leg by MRI, 10 and 10 adults](https://doi.org/10.1148/radiol.2017171330) (2018): abstract (21.7 per cent).
23. [Levator hiatus by ultrasound](https://pubmed.ncbi.nlm.nih.gov/23807973/) (2013): abstract.
24. [Levator hiatus, MRI against ultrasound](https://doi.org/10.1097/spv.0000000000000079) (2014): abstract.
25. [Anal canal and perineum by MRI, 19 women and 14 men](https://doi.org/10.1046/j.0007-1323.2001.01919.x) (2001): abstract.
26. [70 muscles by MRI, 53 women and 49 men](https://doi.org/10.1152/japplphysiol.00772.2025) (2025): abstract only; not used.

Handsfield 2014 (35 leg muscles) was read as an abstract: volume goes with height times mass; it gives no shares by sex. What has no number is general anatomy.

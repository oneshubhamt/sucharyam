# Trunk, neck and head: notes

200 parts, 264,750 triangles, no faults from the kit's `save` (27 Dec 2026, second pass). Run `bash ../kit/run.sh build.py` (about 2 min 20 s, six steps; `build.py N` starts at step N). `measure.py` prints the sizes below, `check.py` the overlaps, `sheets.py` draws the four sheets. `neighbours.npz` is a snapshot of 17 shapes of the arm and thigh agents (trapezius, rhomboids, latissimus, serratus anterior, psoas and others), so that this folder builds alone; if those change much, run `get_neighbours.py` and build again.

Space: cm, x to his left, y up, z forward. Paired parts are the left only. Midline parts are whole and say so in `changes`.

**Pictures.** `sheet-1` belly wall, diaphragm, spaces between the ribs; `sheet-2` back, ligaments of the spine and between skull, atlas and axis; `sheet-3` ten cuts from S1 to C3/4, seen from above, front up; `sheet-4` neck, jaw, face.

## 1. The examiner's findings (critic-2), and what was done

The five A findings and the first of B were confirmed on cuts of our own before anything was changed; the rest were taken from the report and measured or looked at afterwards. "e" is a measurement made after the change on the finished parts.

| Finding | Done | How checked |
|---|---|---|
| A1 diaphragm: two sheets | Yes. The second sheet was mine: the crura ran up in front of the library's. They now join the library's own sheet at T11 to T12 and run down over the sides of the bodies, with the aorta's gap between. Vena cava: opening closed where it was, made anew in the tendon at x -2.5, z 12.7. Gullet: the library's opening at T10 | e: from the back, one sheet only at 18 of 20 points (x -1.8 to 1.2, y 111.5 to 116); the other two fall in the gullet's opening. `sheet-1`, 9, 10, 13, 14 |
| A2 posterior longitudinal ligament | Yes. Ends on the top of S1's body | e: lowest point y 90.6, z 4.6. `sheet-2`, 9 |
| A3 geniohyoid under mylohyoid | Yes. Geniohyoid redrawn above; mylohyoid's inner part lowered by up to 0.8; digastric's front belly lowered below both | e: at x 0.4 geniohyoid's under face is 0.2 to 0.5 above mylohyoid at z 13, 14 and 15. `sheet-4`, 4 |
| A4 pubis | Yes. The lowest 4 cm bent back by up to 1.5 (rectus) and 2.2 (linea alba) | e: distance to bone or disc: rectus 0, pyramidalis 0.06, linea alba 0, sheath 0.12. `sheet-1`, 15 |
| A5 lateral pterygoid | Yes. Lower head 2.5 cm³, upper 0.9. Medial pterygoid 5.0 (was 2.7; about 8 by the examiner's reckoning, for which there is no room) | Volumes; `sheet-4`, 9 |
| B1 transversus through rectus | Yes. Kept behind the back sheath | Cuts at y 110, 112, 114; `sheet-1`, 16 |
| B2 nuchal ligament | Yes. Runs in to the tip of C7. Its free edge still follows the nape inwards, not a straight cord: trapezius lies there | Side view |
| B3 middle layer of the loin fascia | Yes. Inner edge on the tips of L1 to L4 | e: 0 to 0.03 from each |
| B4 serratus posterior inferior | Yes. Four slips carried to ribs 9 to 12 | e: 0 to 0.02 from each |
| B5, B6 texts of iliocostalis; middle tendons | Yes. Both digastric bellies and omohyoid have their tendon marked | `t` in `parts.npz` |
| B7 platysma | Yes. Carried 3 to 4 cm below the clavicle, tears closed | `sheet-4`, 1 |
| B8 long levatores costarum | Yes. The lowest four kept | `sheet-2`, 3 |
| B9 omohyoid, diaphragm | Yes. On scapula and xiphoid | e: 0.01 and 0 |
| Erector spinae in the chest | Yes. Longissimus, iliocostalis and spinalis are unbroken columns; T8 is 7.4 cm² (was 6.3; published 5.6), T10 10.4 (was 8.0; 7.8), so now rather full | `sheet-2`, 11; cuts |
| Erector spinae at L3 | No. The outline of latissimus and the fascia sets the room | |
| Nape | Partly. Gaps between the layers filled; C5/6 is 6.9 cm² (was 6.4). Semispinalis capitis is broader at C2, still narrow | Cuts at C3 to C6 |
| Chin and lower lip | Yes. Depressor anguli oris, depressor labii inferioris and mentalis redrawn as plain sheets | `sheet-4`, 10 and 11 |
| B texts and groups | All taken. Semispinalis thoracis is in group `multifidus` | `parts.json` |
| C polish | All taken, except the step in multifidus at T12, and a slit left over the sacrum where its side crest comes through (the hole above it is closed). Scalenus anterior and subcostales: the text or the start changed, not the span | |
| Missing | Made: cruciform with transverse ligament, alar, apical, tectorial membrane, front and back atlanto-occipital membranes, epicranial aponeurosis. Not made: the arcuate ligaments of the diaphragm | `sheet-2`, 12 to 15; `sheet-4`, 12 |

None of the examiner's points was found wrong. The arm's new trapezius and pectoralis were taken in; pectoralis no longer enters cartilages, intercostals or rectus by more than 0.24 cm. The outside of the chest and belly wall above the pubis is as it was when pectoralis was laid on it: `laid_on.npz` holds external oblique as it stood then, and the build keeps to it (ribs, cartilages, intercostals and rectus have not moved).

## 2. Where it departs from the library

| Part | What was wrong | What was done | Why | How sure |
|---|---|---|---|---|
| Transversus abdominis | 3.0 ran straight across the belly, up to 7 cm behind the rectus, and was torn | Made anew, 0.4 cm thick, from ribs 7 to 12, the loin fascia and the crest to the back of the rectus sheath | It lies directly under internal oblique (general anatomy) | Layer and thickness sure; exact lower edge fairly |
| Internal oblique | 0.3 to 0.45 cm thick | Made anew, 0.7 to 0.87 cm at the side | It is the thickest of the three at rest (Tahan 2016) | Sure |
| External oblique | Rough edges; its tendon ran past the rectus | Redrawn on the library's faces; the tendon ends at the edge of the rectus sheath | Clean layers | Sure |
| Rectus abdominis | Crossed the midline; too thick; top end inside the cartilages | Redrawn on its front face, thinned from behind by up to 0.4 cm, top moved forward by up to 0.9 cm; three bands | Thickness of men at rest | Sure |
| Quadratus lumborum | 3.0 lay behind the transverse processes, among the back muscles | Made anew, up to 2.5 cm further forward, beside the tips | It lies in front of the middle layer of the loin fascia (Willard 2012) | Place sure, outline fairly |
| Multifidus | 0.5 to 0.7 cm² at the loin | Made anew below T12, filling the groove from the spines to the joints, down to S4 | MRI areas | Loin fairly sure; the border with longissimus is ours |
| Longissimus, iliocostalis | About 3 and 2 cm² at L3; in pieces in the chest | Made anew below T10 to fill the space behind the transverse processes; unbroken columns above | MRI areas | Whole sure, the border between the two fairly |
| Other long back muscles | Thin strands with gaps | Grown into the empty space by at most 0.35 cm | Layers touch in life | Fairly |
| Semispinalis capitis | 0.4 cm², no part from the chest, too far to the side | Made anew from the skull to T6 | The large muscle under splenius and trapezius | Fairly |
| Semispinalis cervicis, multifidus of the neck | Nearly missing | Made anew between bone and semispinalis capitis | As above | Fairly |
| Both rectus capitis posterior, obliquus capitis inferior | Lay in or against trapezius | Forward by 0.35 to 0.9 cm, 0.45 cm and up to 0.45 cm; the major one a fifth thinner | Semispinalis capitis must pass behind them | Fairly |
| Serratus posterior superior and inferior | The first passed through rhomboids and ribs; the second up to 0.8 cm thick, or sunk in erector spinae | Made anew as sheets of 0.19 and 0.24 cm | They are thin sheets | Reach fairly |
| Diaphragm | Crura end at L1; opening for the vena cava nearly in the midline; edge through transversus | Crura carried to L3 on the right and L2 on the left; the opening moved 1.2 cm to the right, into the tendon; costal edge ends 1.2 cm above the margin | General anatomy | Dome fairly, crura fairly |
| Intercostals | Torn strands; two front spaces empty | Three plain layers in each of eleven spaces | General anatomy | Sure, except the innermost |
| Costal cartilages 8 to 10 | In neither release | Made, closing the costal arch | General anatomy | Fairly |
| Discs | Rough, up to 0.2 cm into the bone | Smoothed and trimmed | Clean shapes | Sure |
| Pterygoids | Leaves of 0.5 (lower head) and 2.7 cm³ (medial) | Made anew, 2.5 and 5.0 cm³ | [van Eijden 1995](https://doi.org/10.1177/00220345950740080901), as the examiner cites it; not opened by me | Place sure, size fairly |
| Mylohyoid, geniohyoid | Geniohyoid ran below and through mylohyoid | Mylohyoid lowered at the midline; geniohyoid redrawn above it | General anatomy | Sure |
| Temporalis, masseter | Temporalis sunk in bone; masseter 1 cm short of the jaw's angle and 0.3 cm thick | Made anew | General anatomy | Fairly |
| Frontal and back bellies of the scalp muscle | Pitted, up to 1 cm deep in the skull | Made anew as sheets in the library's outline | They lie on the skull | Outline fairly |
| Other face muscles | 3.0's face does not fit 4.0's skull | Lifted by 0.2 to 0.9 cm | As above | Fairly; see section 5 |
| Sternocleidomastoid, platysma | Inside breastbone, collarbone or neighbours; platysma stopped on the clavicle | Lifted; platysma carried on to the upper chest | No muscle lies in bone | Sure |
| Ligaments of the spine and of skull, atlas and axis, epicranial aponeurosis, linea alba, rectus sheath, loin fascia | Missing or unusable | Made | Willard 2012; Beer 2009; general anatomy | Fairly |

## 3. Measured against published numbers

Areas are horizontal cuts of one side. Ours is one standing body; the published ones are mostly of people lying down, and differ in height and build.

**Belly wall, men at rest** ([Tahan 2016](https://doi.org/10.1186/s40101-016-0106-6), ultrasound, right side, mean and SD)

| cm | Ours | Published |
|---|---|---|
| Transversus | 0.38 to 0.43 | 0.45 ± 0.09 |
| Internal oblique | 0.71 to 0.87 | 0.89 ± 0.23 |
| External oblique | 0.48 to 0.64 | 0.57 ± 0.12 |
| Rectus, 3 cm above the navel | 1.04 | 1.03 ± 0.18 |

**Trunk muscles, cm²** ([Anderson and others](https://pmc.ncbi.nlm.nih.gov/articles/PMC3242869/); their regression worked out for a man of 40 years, 172 cm, 70 kg)

| Level | Erector spinae: ours / theirs | Multifidus group: ours / theirs | Quadratus lumborum: ours / theirs |
|---|---|---|---|
| T8 | 7.4 / 5.6 | 2.9 / about 2.6 to 3.1 | |
| T10 | 10.4 / 7.8 | 3.6 / about 2.6 to 3.1 | |
| T12 | 14.6 / 14.3 | 3.1 / about 2.6 to 3.1 | |
| L1 | 19.5 / 16.8 | 2.6 / 3.7 | 1.6 / 1.2 |
| L2 | 16.6 / 18.5 | 4.0 / 4.3 | 3.2 / 4.0 |
| L3 | 13.2 / 17.7 | 5.1 / 6.5 | 5.3 / 5.8 |
| L4 | 11.8 / 13.5 | 7.0 / 9.2 | 5.2 / 6.2 |
| L5 | 3.0 / 4.0 | 7.8 / 9.3 | |

At L3 external oblique is 7.9 (theirs 9.8), internal oblique 9.5 (11.6), rectus 4.6 (6.2 to 7.6). **Our man is on the slim side of theirs from L3 down:** the skin of the back and latissimus set the outer limit.

**Multifidus by ultrasound, healthy men:** L5 7.58 cm² (SD 1.51), L4 6.15 ([PMC2716158](https://pmc.ncbi.nlm.nih.gov/articles/PMC2716158/); the L4 figure is cited there from Hides 1992). Ours: 7.8 and 6.8.

**Back of the neck, half of both sides together, cm²** ([PMC12218271](https://pmc.ncbi.nlm.nih.gov/articles/PMC12218271/))

| | Multifidus | Semispinalis cervicis | Semispinalis capitis | Splenius capitis | Together |
|---|---|---|---|---|---|
| C4/5 ours / theirs | 0.7 / 1.2 | 0.9 / 1.6 | 1.3 / 3.0 | 2.2 / 2.8 | 5.1 / 8.5 |
| C5/6 ours / theirs | 0.8 / 1.2 | 1.1 / 2.1 | 1.5 / 2.4 | 3.5 / 2.6 | 6.9 / 8.3 |

**This is the largest gap.** The library's trapezius lies close to the vertebrae and leaves no more room.

**Thin parts, cm.** Linea alba 0.76 at the xiphoid, 1.33 above the navel, 0.9 below it, against 0.7 ± 0.5, 1.3 ± 0.7 and 0.8 ± 0.6 in women who had not given birth ([Beer 2009](https://pubmed.ncbi.nlm.nih.gov/19637295/)). Loin fascia drawn 0.07; about 0.06 published ([Willard 2012](https://doi.org/10.1111/j.1469-7580.2012.01511.x)). Diaphragm 0.26 to 0.34 at the side; the lower limit in men at the end of a breath out is 0.13 ([Boussuges 2021](https://doi.org/10.3389/fmed.2021.742703)), so ours is thick rather than thin. Ligamentum flavum 0.35 at the loin; about 0.37 at L4/5 ([PMC11663540](https://pmc.ncbi.nlm.nih.gov/articles/PMC11663540/), seen in a search result only, paper not opened).

**Order of the layers, skin to spine,** looked at on the ten cuts of `sheet-3`. Side of the belly: external oblique, internal oblique, transversus. Loin: latissimus and its tendon, serratus posterior inferior, loin fascia, tendon of erector spinae, erector spinae with multifidus beside the spines, middle layer of the fascia, quadratus lumborum, psoas. Upper chest: trapezius, rhomboids, serratus posterior superior, splenius, erector spinae, semispinalis, multifidus. Nape: trapezius, splenius, semispinalis capitis, semispinalis cervicis, multifidus; under the skull the four small muscles take the place of the last two.

## 4. Left out

- **By the brief:** muscles of the tongue, throat, palate, eye and voice box.
- **Not made:** joint capsules; the arcuate ligaments of the diaphragm; the ligaments of ribs and breastbone; stylohyoid and thyrohyoid ligaments; epiglottis and arytenoids; the membranes that complete the outer and inner intercostals; the thin layer of fascia in front of quadratus lumborum; transversalis fascia; temporoparietalis, ear muscles, cremaster; the cartilage tips of ribs 11 and 12; wisdom teeth.
- **Elsewhere:** inguinal ligament, psoas and sacroiliac ligaments (thigh); trapezius, latissimus, rhomboids, levator scapulae, serratus anterior, pectorals (arm).
- **No group in the brief's list fits,** so `group` is empty: serratus posterior superior and inferior, levatores costarum, interspinales and intertransversarii of the loin, interspinales of the chest, pyramidalis.

## 5. Still wrong or doubtful

1. The muscles of the nape are thinner than published (section 3).
2. Face: the muscles from cheek to upper lip have ragged edges and small holes, and the gap between the lips is wider than in life. Good enough at the size of a whole body, not for a close view.
3. Erector spinae in the chest is whole but now a little full (section 1), and the borders between longissimus, iliocostalis and their neck parts are ours. Spinalis reaches only T5; spinalis cervicis is a thread.
4. Multifidus has one slit over the sacrum and a step at T12.
5. Quadratus lumborum is one plain belly; its three layers of strands are not shown.
6. The long levatores costarum lie partly inside longissimus (2.2 cm³, 0.31 cm deep).
7. Small overlaps are left, the deepest: platysma with upper trapezius (0.6 cm), digastric with longissimus capitis (0.5), omohyoid with supraspinatus (0.46), some rotatores with vertebrae (0.44), platysma with masseter and sternocleidomastoid (0.4), temporalis with the temporal bone (0.4). The obliques enter the hip bone by up to 0.39 cm at their attachment.
8. Platysma is about 0.2 cm thick; in life it is under 0.1 (general anatomy).
9. The ligaments between skull, atlas and axis are plain bands; their widths are general anatomy, not measured.
10. **For the thigh agent:** the sacrum has no canal below its upper edge.

## 6. Questions for a physiotherapist

1. On cuts L3 to L5 of `sheet-3`, is the border between multifidus and longissimus where you see it on ultrasound?
2. Does quadratus lumborum reach far enough out to the side, and is its slope right?
3. Is transversus, at 0.4 cm at rest, what you would teach from?
4. Subcostales are a plain stand-in, one space long. Leave them out, or keep them?
5. Is the arcuate line at the right height? It is drawn about halfway from the navel to the pubis; many books put it a third of the way down.
6. Diaphragm: is this dome, at rest after a breath out, the one to show, and are the crura long enough?
7. Is a slim neck acceptable, or should trapezius move back to make room?

## 7. Full list

"Library" is BodyParts3D, release 4.0 or 3.0. Texts for students are in `parts.json`.

| Part | Kind | From | What became of it | Sure |
|---|---|---|---|---|
| costal-cartilage-1 | cartilage | 4.0, FJ3239 | As in the library | yes |
| costal-cartilage-2 | cartilage | 4.0, FJ3242 | As in the library | yes |
| costal-cartilage-3 | cartilage | 4.0, FJ3245 | As in the library | yes |
| costal-cartilage-4 | cartilage | 4.0, FJ3248 | As in the library | yes |
| costal-cartilage-5 | cartilage | 4.0, FJ3251 | As in the library | yes |
| costal-cartilage-6 | cartilage | 4.0, FJ3254 | As in the library | yes |
| costal-cartilage-7 | cartilage | 4.0, FJ3255 | As in the library | yes |
| costal-cartilage-8 | cartilage | ours | Made: neither release has it; from the rib’s end to the lower edge of the cartilage above, closing the costal margin | fairly |
| costal-cartilage-9 | cartilage | ours | Made: neither release has it; from the rib’s end to the lower edge of the cartilage above, closing the costal margin | fairly |
| costal-cartilage-10 | cartilage | ours | Made: neither release has it; from the rib’s end to the lower edge of the cartilage above, closing the costal margin | fairly |
| thyroid-cartilage | cartilage | 4.0, FJ2808 | Whole, both sides | yes |
| cricoid-cartilage | cartilage | 4.0, FJ2769 | Whole, both sides | yes |
| trachea | cartilage | 4.0, FJ2541 | Whole, both sides; kept so that the neck is not empty | yes |
| anterior-longitudinal-ligament | ligament | ours | Whole, both sides. A plain band on the front of bodies and discs, 0.16 cm thick, 2.6 cm wide at the loin; its uppermost cord to the skull is not drawn | fairly |
| posterior-longitudinal-ligament | ligament | ours | Whole, both sides. Broad over each disc, narrow behind each body. Ends at the top of the sacrum, whose canal the library left solid | fairly |
| ligamenta-flava | ligament | ours | Whole, both sides; 23 pairs of plain plates, 0.35 cm thick at the loin | fairly |
| interspinous-ligaments | ligament | ours | Whole, both sides | fairly |
| supraspinous-ligament | ligament | ours | Whole, both sides. Often ends at L4; drawn to L5 | fairly |
| nuchal-ligament | ligament | ours | Whole, both sides. A thin plate with a thicker free edge, which follows the inner edge of trapezius and runs in to the tip of C7 | fairly |
| iliolumbar-ligament | ligament | ours | Two plain bands | fairly |
| cruciform-ligament-of-atlas | ligament | ours | Whole, both sides. Made; in neither release | fairly |
| alar-ligaments | ligament | ours | Whole, both sides. Made; in neither release | fairly |
| apical-ligament-of-dens | ligament | ours | Whole, both sides. Made; in neither release | fairly |
| tectorial-membrane | ligament | ours | Whole, both sides. Made; in neither release | fairly |
| anterior-atlanto-occipital-membrane | ligament | ours | Whole, both sides. Made; in neither release | fairly |
| posterior-atlanto-occipital-membrane | ligament | ours | Whole, both sides. Made; in neither release. The notch for the artery is not cut | fairly |
| rectus-abdominis | muscle | 3.0, B3:rectus abdominis | Redrawn as a clean shape on the library’s front face: thinned from behind by a quarter (up to 0.4 cm) to a published thickness; inner edge moved up to 1 cm so that it stops at the linea alba (it crossed the midline); its lowest 4 cm bent back by up to 1.5 cm onto the pubis, which it did not reach; its top brought in front of the cartilages it is fastened to (up to 1 cm) | yes |
| pyramidalis | muscle | ours | Made; in neither release in a usable form. Missing in some people | fairly |
| external-oblique | muscle | 4.0, FJ1452M | Redrawn as a clean sheet on the library’s own faces; its flat tendon laid on the edge of the rectus and ended there, as the front of the rectus sheath carries on from it | yes |
| internal-oblique | muscle | ours, after the borders of 3.0 | Remade: the library’s was 0.3 to 0.45 cm thick at the side; now about 0.85 cm, the thickest of the three, as measured in men | yes |
| transversus-abdominis | muscle | ours | Remade: the library’s (3.0) ran straight across the middle of the belly, up to 7 cm behind the rectus, and was torn; now it lies on the inner side of internal oblique all the way round | yes |
| rectus-sheath-anterior | fascia | ours | Made; in neither release | fairly |
| rectus-sheath-posterior | fascia | ours | Made; in neither release | fairly |
| linea-alba | fascia | ours | Whole, both sides. Width 0.7 cm at the xiphoid process, 1.3 above the navel, 0.8 below it, a thread at the pubis | fairly |
| multifidus | muscle | ours below T12; 3.0 above | Below T12 remade between bone and fascia: the library’s (3.0) was a strand of 0.5 to 0.7 cm² at the loin, a tenth of life; above, its strands grown by up to 0.35 cm | fairly |
| longissimus-thoracis | muscle | ours below T10; 4.0, FJ1535M above | Below T10 remade to fill the compartment behind the transverse processes (the library’s was 3 cm² at L3, too thin and too far in); above, redrawn as an unbroken column in the library’s reach | fairly |
| iliocostalis-lumborum | muscle | ours below T10; 4.0, FJ1527M above | Below T10 remade beside longissimus, reaching the iliac crest and the outer edge of the fascia | fairly |
| iliocostalis-thoracis | muscle | 4.0, FJ1528M | In the chest redrawn as an unbroken column on the ribs, where the library’s strand is in several pieces; the reach is the library’s | fairly |
| iliocostalis-cervicis | muscle | 4.0, FJ1526M | In the chest redrawn as an unbroken column on the ribs, where the library’s strand is in several pieces; the reach is the library’s | fairly |
| longissimus-cervicis | muscle | 4.0, FJ1534M | In the chest redrawn as an unbroken column on the ribs, where the library’s strand is in several pieces; the reach is the library’s | fairly |
| longissimus-capitis | muscle | 4.0, FJ1533M | The library’s strands grown into the free space between their neighbours, by at most 0.25 cm, so that the layers touch as they do in life | fairly |
| spinalis-thoracis | muscle | 4.0, FJ1544M | The library’s strands grown into the free space between their neighbours, by at most 0.3 cm, so that the layers touch as they do in life; bridged from T5 to T7 | fairly |
| spinalis-cervicis | muscle | 4.0, FJ1543M | Small and often missing in life; The library’s strands grown into the free space between their neighbours, by at most 0.2 cm, so that the layers touch as they do in life | fairly |
| semispinalis-thoracis | muscle | 4.0, FJ1540M | The library’s strands grown into the free space between their neighbours, by at most 0.35 cm, so that the layers touch as they do in life. A part of the layer beneath the erector spinae, with multifidus | fairly |
| semispinalis-cervicis | muscle | 4.0, FJ1539M; ours above C7 | Remade from C7 to C2 as the layer between multifidus and semispinalis capitis; below, the library’s strands grown | fairly |
| semispinalis-capitis | muscle | ours round 4.0, FJ1538M | Remade: the library’s had no part below C7 and was a thin strap (0.4 cm²) far to the side; now the thickest muscle of the nape, with its slips from the chest | fairly |
| splenius-capitis | muscle | 4.0, FJ1545M | The library’s strands grown into the free space between their neighbours, by at most 0.12 cm, so that the layers touch as they do in life, and out to trapezius from C6 to C2 | fairly |
| splenius-cervicis | muscle | 4.0, FJ1546M | The library’s strands grown into the free space between their neighbours, by at most 0.15 cm, so that the layers touch as they do in life | fairly |
| quadratus-lumborum | muscle | ours | Remade: the library’s (3.0) lay behind the transverse processes, among the back muscles; it belongs beside their tips, in front of the middle layer of the fascia, up to 2.5 cm further forward | fairly |
| serratus-posterior-inferior | muscle | ours, after the reach of 4.0, FJ1541M | Remade as a sheet 0.24 cm thick; the library’s was up to 0.8 cm thick (4.0), or sunk into the erector spinae (3.0) | fairly |
| thoracolumbar-fascia-posterior | fascia | ours | Its deep leaf only; the outer leaf is the flat tendon of latissimus dorsi (arm region). Drawn 0.07 cm thick | fairly |
| erector-spinae-aponeurosis | tendon | ours | A flat tendon that covers multifidus from behind; most of its fibres come from the chest parts of longissimus and iliocostalis | fairly |
| thoracolumbar-fascia-middle | fascia | ours | The thin layer in front of quadratus lumborum is not drawn | fairly |
| serratus-posterior-superior | muscle | ours, after the reach of 4.0, FJ1542M | Remade as a sheet 0.19 cm thick between rhomboids and ribs; the library’s passed through both | yes |
| rotatores-lumborum | muscle | 4.0, FJ1522M | Not always present | yes |
| rotatores-thoracis | muscle | 4.0, FJ1525M | As in the library | yes |
| rotatores-cervicis | muscle | 4.0, FJ1524M | Not always present | yes |
| interspinales-lumborum | muscle | 4.0, FJ1550M | As in the library | yes |
| interspinales-thoracis | muscle | 4.0, FJ1551M | Present only at the top of the chest | yes |
| interspinales-cervicis | muscle | 4.0, FJ1552M | As in the library | yes |
| intertransversarii-laterales-lumborum | muscle | 4.0, FJ1547M | As in the library | yes |
| intertransversarii-mediales-lumborum | muscle | 4.0, FJ1548M | As in the library | yes |
| intertransversarii-anteriores-cervicis | muscle | 4.0, FJ1549M | As in the library | yes |
| intertransversarii-posteriores-cervicis | muscle | 4.0, FJ1553M | As in the library | yes |
| levatores-costarum-breves | muscle | 4.0, FJ1462M | As in the library | yes |
| levatores-costarum-longi | muscle | 4.0, FJ1463M | The lowest four kept, as in most people; the library has them at every level | fairly |
| rectus-capitis-posterior-major | muscle | 4.0, FJ1567 | Moved forward by 0.35 to 0.9 cm and thinned by a fifth: it lay in trapezius and behind the tip of the axis | fairly |
| rectus-capitis-posterior-minor | muscle | 4.0, FJ1568 | Moved forward by 0.45 cm, out of trapezius | fairly |
| obliquus-capitis-inferior | muscle | 4.0, FJ1563 | Its inner two thirds moved forward by up to 0.45 cm: it touched trapezius, leaving no room for semispinalis capitis | fairly |
| obliquus-capitis-superior | muscle | 4.0, FJ1564 | As in the library | yes |
| intercostales-externi | muscle | ours | Eleven plain sheets between the library’s ribs, in place of its torn strands (4.0, FJ1451M), with the same reach; the membrane that carries on to the breastbone is not drawn | yes |
| intercostales-interni | muscle | ours | As the outer layer; the library’s (4.0, FJ1455M) left the first two spaces empty in front | yes |
| intercostales-intimi | muscle | ours | As the outer layer (4.0, FJ1454M) | fairly |
| subcostales | muscle | ours | In neither release. Drawn one space long in the lower chest; in life each slip often passes over one or two ribs and they vary much | for a physiotherapist to check: a plain stand-in for a very variable muscle |
| transversus-thoracis | muscle | 4.0, FJ1461M | Smoothed | yes |
| diaphragm | muscle | 4.0, FJ3131; crura ours | Whole, both sides. Costal edge lifted to 1.2 cm above the costal margin, where it interlocks with transversus (it passed through it); crura carried down to L3 and L2, as the library’s stop at L1; opening for the vena cava moved 1.2 cm to the right and forward, into the tendon; central tendon marked as tendon | fairly |
| sternocleidomastoid | muscle | 4.0, FJ1573 | Smoothed; its lower end lifted by up to 0.8 cm out of the manubrium and clavicle | yes |
| scalenus-anterior | muscle | 4.0, FJ1570 | As in the library | yes |
| scalenus-medius | muscle | 4.0, FJ1571 | As in the library | yes |
| scalenus-posterior | muscle | 4.0, FJ1572 | As in the library | yes |
| longus-colli-vertical | muscle | 4.0, FJ1601 | As in the library | yes |
| longus-colli-inferior-oblique | muscle | 4.0, FJ1557 | As in the library | yes |
| longus-colli-superior-oblique | muscle | 4.0, FJ1600 | As in the library | yes |
| longus-capitis | muscle | 4.0, FJ1561 | As in the library | yes |
| rectus-capitis-anterior | muscle | 4.0, FJ1566 | As in the library | yes |
| rectus-capitis-lateralis | muscle | 4.0, FJ1569 | As in the library | yes |
| sternohyoid | muscle | 4.0, FJ1574 | As in the library | yes |
| sternothyroid | muscle | 4.0, FJ1575 | As in the library | yes |
| thyrohyoid | muscle | 4.0, FJ1577 | As in the library | yes |
| omohyoid | muscle | 4.0, FJ1565 | Its rear end carried 0.9 cm to the scapula; its middle tendon marked | yes |
| stylohyoid | muscle | 4.0, FJ1576 | As in the library | yes |
| mylohyoid | muscle | 4.0, FJ1562 | Its inner part lowered by up to 0.8 cm so that it ends on the front of the hyoid bone and geniohyoid lies on it; the library’s lay over geniohyoid | fairly |
| geniohyoid | muscle | 4.0, FJ1559 | Redrawn above mylohyoid, from the chin spine to the front of the hyoid bone; the library’s ran below and through mylohyoid and through the hyoid bone | fairly |
| digastric-anterior | muscle | 4.0, FJ1555 | Joined with the library’s middle tendon (FJ1560); lowered by up to 0.65 cm at the chin, to lie under mylohyoid | fairly |
| digastric-posterior | muscle | 4.0, FJ1578 | As in the library | yes |
| platysma | muscle | 4.0, FJ1558 | Smoothed. About 0.2 cm thick, thicker than in life (under 0.1 cm); lifted by up to 0.4 cm off the muscles beneath; carried on 3 to 4 cm below the clavicle, where the library’s stopped | fairly |
| buccinator | muscle | 3.0, left buccinator | Lifted out of the skull by up to 0.6 cm | fairly |
| orbicularis-oris | muscle | 3.0, orbicularis oris | Whole, both sides. Lifted out of the skull by up to 0.5 cm | fairly |
| orbicularis-oculi | muscle | 3.0, left orbicularis oculi | Its two parts joined; lifted by up to 0.2 cm | fairly |
| zygomaticus-major | muscle | 3.0, left zygomaticus major | Lifted out of the skull by up to 0.4 cm | fairly |
| zygomaticus-minor | muscle | 3.0, left zygomaticus minor | Lifted out of the skull by up to 0.4 cm | fairly |
| levator-labii-superioris | muscle | 3.0, left levator labii superioris | Lifted out of the skull by up to 0.3 cm | fairly |
| levator-labii-superioris-alaeque-nasi | muscle | 3.0, left levator labii superioris alaeque nasi | Lifted out of the skull by up to 0.4 cm | fairly |
| levator-anguli-oris | muscle | 3.0, left levator anguli oris | Lifted out of the skull by up to 0.5 cm | fairly |
| risorius | muscle | 3.0, left risorius | Lifted out of the skull by up to 0.6 cm | fairly |
| corrugator-supercilii | muscle | 3.0, left corrugator supercilii | Lifted out of the skull by up to 0.5 cm | fairly |
| procerus | muscle | 3.0, left procerus | Lifted out of the skull by up to 0.6 cm | fairly |
| nasalis | muscle | 3.0, left nasalis | Lifted out of the skull by up to 0.4 cm | fairly |
| depressor-septi-nasi | muscle | 3.0, left depressor septi nasi | Lifted out of the skull by up to 0.5 cm | fairly |
| depressor-anguli-oris | muscle | ours | Redrawn as a plain sheet from the lower border of the jaw: the library’s (3.0) was a torn fringe with a wrong course | fairly |
| depressor-labii-inferioris | muscle | ours | Redrawn as a plain sheet from the lower border of the jaw: the library’s (3.0) was a torn fringe with a wrong course | fairly |
| mentalis | muscle | ours | Redrawn as a plain sheet from the lower border of the jaw: the library’s (3.0) was a torn fringe with a wrong course | fairly |
| occipitofrontalis-frontal | muscle | 3.0, left frontalis | Redrawn as a whole sheet 0.16 cm thick on the skull, in the library’s outline; the library’s was pitted and up to 1 cm deep in the bone | fairly |
| occipitofrontalis-occipital | muscle | 3.0, left occipitalis | Redrawn as a whole sheet 0.16 cm thick on the skull, in the library’s outline; the library’s was pitted and up to 1 cm deep in the bone | fairly |
| temporalis | muscle | ours | Remade as a fan over the whole temporal fossa, passing inside the zygomatic arch to the coronoid process: the library’s (3.0) was a patch on the front half, sunk into the bone | fairly |
| masseter-superficial | muscle | ours | Remade: the library’s (3.0) stopped 1 cm short of the angle of the jaw and was 0.3 cm thick | fairly |
| masseter-deep | muscle | ours | Remade under the superficial part | fairly |
| pterygoideus-medialis | muscle | ours | Remade: the library’s (3.0) was two thin leaves, 2.7 cm³ | fairly |
| pterygoideus-lateralis-upper | muscle | 3.0, upper head of left lateral pterygoid | As in the library | fairly |
| pterygoideus-lateralis-lower | muscle | ours | Remade from the lateral pterygoid plate to the neck of the mandible: the library’s (3.0) was a leaf of 0.5 cm³, smaller than the upper head; in life it is the larger by far | fairly |
| epicranial-aponeurosis | fascia | ours | Whole, both sides. Made; in neither release | fairly |

**Bones and teeth.**

- 4.0. Whole, both sides. Sure: yes. vertebra-c1, vertebra-c2, vertebra-c3, vertebra-c4, vertebra-c5, vertebra-c6, vertebra-c7, vertebra-t1, vertebra-t2, vertebra-t3, vertebra-t4, vertebra-t5, vertebra-t6, vertebra-t7, vertebra-t8, vertebra-t9, vertebra-t10, vertebra-t11, vertebra-t12, vertebra-l1, vertebra-l2, vertebra-l3, vertebra-l4, vertebra-l5, manubrium, sternum-body, xiphoid-process, frontal-bone, occipital-bone, sphenoid-bone, ethmoid-bone, vomer, mandible, hyoid-bone.
- 4.0. As in the library; left only. Sure: yes. rib-1, rib-2, rib-3, rib-4, rib-5, rib-6, rib-7, rib-8, rib-9, rib-10, rib-11, rib-12, parietal-bone, temporal-bone, maxilla, zygomatic-bone, nasal-bone, lacrimal-bone, inferior-nasal-concha, palatine-bone.
- 3.0. The wisdom tooth is in neither release. Sure: fairly. upper-teeth, lower-teeth.

**Discs.** 3.0, 23 of them, C2/3 to L5/S1. Whole, both sides; smoothed, and trimmed where it entered the vertebrae (0.2 cm at most). The one at C2/3 has the next one's shape, as the library's was half the size and lopsided.

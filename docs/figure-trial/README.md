# How the people, their anatomy and the props are made

Everything needed to make them again, or make them better, in another session (owner, 27 Dec 2026: "all relevant modelling stuff is saved"). **Not code of the app:** nothing here is built, tested or loaded by it. The folder is named after the figure's first trial (22 Dec 2026).

**The rule: whatever makes a shape is saved with the package that changes the shape,** in the same commit, and the README says how to run it. The machine a session works on is wiped.

## Start here

| To change | Use |
|---|---|
| **Any shape by hand, in Blender** | [blender/](blender/README.md): the four people as a file to open, and the way back into the app |
| **A person:** body, clothes, face, hair, hands, glow | `people.tar.gz`: one script, `make.sh`, from MakeHuman's body to the files the app has, step by step. Run on 27 Dec 2026 from an empty folder, it gave the app's eight files to the last byte |
| **The anatomical man and woman,** and the muscles that glow | `anatomy.tar.gz`: the work going on now, **not finished and not checked by anyone**. `setup.sh` makes it ready to go on with, from `library.npz`, `man.tar.gz`, `man-steps.tar.gz` (the standing man's steps that are slow to make) and `people.tar.gz` |
| **Arms and hands, made anew** (begun 27 Dec 2026) | `arms.tar.gz`: **read `arms/README.md` in it first.** How arms move and hold, the first clothed arm (the older woman's), what a stranger said of it, and the brief for the app. The anatomical man's shoulder and hand are in `anatomy.tar.gz` (`master/girdle`, `hands/anatomy`) |
| A bone, muscle or ligament as the library has it | `library.npz`: BodyParts3D 4.0 and 3.0 joined in one space (left side and midline), points to 0.02 mm, the standing man's own to the last bit. `master/kit/library_file.py` in `anatomy.tar.gz` reads it |
| **A prop** (bed, chair, counter, wall, step, table, strap, band) | Not here: they are code, in `source/core/motion/furniture.ts`, `strap.ts` and `tools/figure/` |
| **An exercise or its movement** | Not here: `content/exercises/`, `content/movements/`, and [content/README](../../content/README.md) for how to make one. What was read for them: [exercise-research/](../exercise-research/evidence.md) |

**What it is made with:** Blender, run from Python without its window (`bpy`), with NumPy and SciPy, makes the shapes. three.js is not used: the app draws them with its own small WebGL2 renderer, `source/ui/art/figure/`.

**To run any of it:** Python 3.13 with `pip install -r requirements.txt` (in `people.tar.gz`; Blender comes as the package `bpy`, about 1 GB on disk), and Node (`.node-version`).

**After new people:** `node bake/pack-app.mts out <the repository>`, then `npm run figure:movements` and `npm run figure:pictures`; `tools/figure/write.test.ts` fails until the first is done.

### `people.tar.gz`

The four people as the app shows them. Seven steps, each from the one before: `layout`, `body`, `clothes`, `glow`, `hands`, `faces`, `seams`; `bash make.sh faces seams` does only those. `finished.sha256` holds what the app has. In it, and so not to be fetched: the part of MakeHuman's body, shapes and rig that is used (CC0), and the man's muscles that the glow was measured from (BodyParts3D, CC BY 4.0). Nothing else is given: every shape is made anew from the bare body.

### `anatomy.tar.gz`

| Folder | What |
|---|---|
| `master/BRIEF.md` | What is being made, for whom, and the rules each region was given |
| `master/kit/` | Finds, measures, checks and draws shapes; read the top of `kit.py`. `library.py` and `library3.py` made `library.npz` from the downloads below |
| `master/thigh`, `foot`, `trunk`, `arm`, `woman` | Each region's scripts, and, where it has got that far, its finished parts (`parts.npz`, `parts.json`), pictures and `NOTES.md` |
| `master/critic-1`, `critic-2` | What the examiners who did not make them found, with pictures |
| `master/whole/` | The regions joined, and a picture of him whole |
| `master/pulls/` | How far each muscle pulls from each joint, with its sources |
| `vol/` | From those parts to the app: thinned (`shapes.py`), fitted to each of the four people (`fit.py`), packed (`pack.mts`), looked at from near (`near.mts`) and timed (`time.mts`) |
| `app/` | The app's side of the muscles that glow, not merged yet: `muscles.patch`, for the commit named in `on-commit` |

### `pages.tar.gz`

What writes the owner's pages that show the figure, the exercises to try, and the roadmap. Paths in it point at the machine they were made on.

### What it was made from

Only needed to start again from nothing.

| Source | Terms | Where | Size | SHA-256 |
|---|---|---|---|---|
| BodyParts3D 4.0, by "is a" | CC BY 4.0 | [isa_BP3D_4.0_obj_99.zip](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/isa_BP3D_4.0_obj_99.zip) | 143 MB | `ac7d9ab0b3d75b4c75445f0f39e3782f309bbb321d2191f449773107ae504793` |
| BodyParts3D 4.0, by "part of" | CC BY 4.0 | [partof_BP3D_4.0_obj_99.zip](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/partof_BP3D_4.0_obj_99.zip) | 65 MB | `1fba9424c85fafa28ccebf939fd4a6b36cce216f51ae5936f790b0419cccee11` |
| BodyParts3D 3.0 | CC BY 4.0 | [BodyParts3D_3.0_obj_99.zip](https://dbarchive.biosciencedbc.jp/data/bodyparts3d/20110915/BodyParts3D_3.0_obj_99.zip) | 134 MB | `5ca7f9c4e1663174dfedc8d5a4e8f7efdc7779fd3df307c2c85a4f768ccc5edc` |
| MakeHuman's body, in MPFB 2.0.18 | CC0 | [Blender's extensions](https://extensions.blender.org/add-ons/mpfb/) | 46 MB | `c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad` |

## The earlier steps, kept as a record

`figure-trial.tar.gz` holds:

| Folder | What |
|---|---|
| `one/` | The joined figure: the bodies, clothes, faces, muscle map and tint (Python with Blender's `bpy`), and the renderer, contact, camera, props and ten exercises (TypeScript, WebGL2, no library). `NOTES.md` says how it works and what is still wrong. `make.sh` builds it; its order was last run step by step, with `SIG=3.6` set for `soft.py`. |
| `anatomy/` | The muscle map and the knee, with their own `NOTES.md`. |
| `ship/` | The finished files the page loads, for all four people. |

`clothed.tar.gz` holds the same tools as `people.tar.gz` as they were on 26 Dec 2026, without what they read, and with the steps before it (the first bodies, the ten movements):

| Folder | What |
|---|---|
| `bodies/` | The four people's bodies, faces and clothes: healthy proportions, closer sleeves, straight trousers. `NOTES.md` says what changed and what is still a little wrong |
| `face/` | The heads, faces, ears and hair as they are now (26 Dec 2026), laid over what `bodies/` makes; newer than its `face.py` and the hair in its `wear.py`. `make.py` builds them, `face.mts` looks at a head. `male-older-face-no-moustache.webp` is the older man's face without his moustache: only that picture differs. `NOTES.md` says what is still weak |
| `seams/` | Run last, on what `face/` makes: `seams.py` grows the skin in under the clothes, ends it against them and fills slits (26 Dec 2026); it needs the bodies' `.npz` files from `bodies/hands.py`. `near.mts` shows any joint of any exercise from near and from any side |
| `glow/` | Where the clothes glow, taken from the flesh of the man's own muscles (BodyParts3D). `GLOW.md` says how, what was held back on purpose, and what is still wrong |
| `one/` | The ten movements, written as key poses, and what settles each body on what holds it, with its checks: gaps, sinking, joint speed, and weight over the feet. Read `NOTES.md` first |
| `bake/` | `pack-app.mts` writes the people into `content/figure/`. What wrote the movements, and the movements in `one/`, are now `content/movements/` and `tools/figure/` (`npm run figure:movements`). **After new people, run that too:** `tools/figure/write.test.ts` fails until it is |

`man.tar.gz` holds the man standing as the owner approved him (23 Dec 2026), all of him from BodyParts3D 4.0 and 3.0 or made by us; `check.py` fails on anything from elsewhere. Read `OWN.md` first: what was changed and why, and the first job for next time. It replaces the first standing man, which borrowed three shapes from Z-Anatomy.

`bent-knee.tar.gz` holds the second step (22 and 23 Dec 2026): the same man bending his left knee from 0 to 120 degrees, after three rounds. The scripts, pictures, a clip, and `KNEE.md` with its measurements and sources: every muscle that bends the knee is measured to pass behind the hinge, and the quadriceps in front of it. **It changes the standing man:**

- **Four inner thigh muscles (the adductors) are back.** The first standing man lacked them, by a slip in the script that chose the muscles (it skipped every name with "duct" in it); neither the session nor the reviewer noticed. Counting every muscle in the atlas against the figure (23 Dec) found four more: abductor pollicis longus, extensor pollicis brevis, plantaris and the external intercostals between the ribs. All are in now; `INVENTORY.md`, written by `inventory.py`, lists every muscle shape as used or left out, with the reason, and which hidden ones the hip or the arm will uncover. `man-now.png` is the man as he was then, still with Z-Anatomy's three shapes; as he is now he is `man.png` in `man.tar.gz`, with the newer `INVENTORY.md`. (`bend3.png` and `bend3.mp4` were made before those four went in.)
- His kneecap sits higher, two tendons run behind the hinge and the joint has a plain capsule: [ANATOMY §4](../ANATOMY.md).

**What is anatomically right, missing or changed on purpose,** and what replaces the three shapes from Z-Anatomy: [ANATOMY.md](../ANATOMY.md).

**Left out:** the first trial's knee, until its licence is settled: Open Knee(s), specimen oks003 (CC BY 4.0 in its archive; an older file on the same site says share-alike, so its authors are asked before it ships). In these earlier archives, paths in the scripts point at the machine they were made on.

**One trap:** the hair pack's bun, `rehmanpolanski_hair_bun_brown`, is CC0 in its index and AGPL in its own file. It is not used; the hair is drawn from the skull's shape. Read each file's own header, not only the index.

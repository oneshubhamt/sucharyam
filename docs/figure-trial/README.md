# The figure's trial (22 Dec 2026)

Part of package 1.4b-2 ([STATUS](../STATUS.md), [PLAN §10](../PLAN.md)). **Not code of the app:** nothing here is built, tested or loaded by it. What it is still needed for: `clothed.tar.gz` makes the four people the app shows, and `man.tar.gz` the anatomical man. `bent-knee.tar.gz` is for when he moves; `figure-trial.tar.gz` is the first trial's record. The owner watches the result on [a private page](https://claude.ai/artifact/Wqjnuf11M6ThaCKtLpt6R6).

`figure-trial.tar.gz` holds:

| Folder | What |
|---|---|
| `one/` | The joined figure: the bodies, clothes, faces, muscle map and tint (Python with Blender's `bpy`), and the renderer, contact, camera, props and ten exercises (TypeScript, WebGL2, no library). `NOTES.md` says how it works and what is still wrong. `make.sh` builds it; its order was last run step by step, with `SIG=3.6` set for `soft.py`. |
| `anatomy/` | The muscle map and the knee, with their own `NOTES.md`. |
| `ship/` | The finished files the page loads, for all four people. |

`clothed.tar.gz` holds the tools behind what the app now shows (23 to 26 Dec 2026), newer than the same files in `figure-trial.tar.gz`:

| Folder | What |
|---|---|
| `bodies/` | The four people's bodies, faces and clothes: healthy proportions, closer sleeves, straight trousers. `NOTES.md` says what changed and what is still a little wrong |
| `face/` | The heads, faces, ears and hair as they are now (26 Dec 2026), laid over what `bodies/` makes; newer than its `face.py` and the hair in its `wear.py`. `make.py` builds them, `face.mts` looks at a head. `male-older-face-no-moustache.webp` is the older man's face without his moustache: only that picture differs. `NOTES.md` says what is still weak |
| `seams/` | Run last, on what `face/` makes: `seams.py` grows the skin in under the clothes, ends it against them and fills slits (26 Dec 2026); it needs the bodies' `.npz` files from `bodies/hands.py`. `near.mts` shows any joint of any exercise from near and from any side |
| `glow/` | Where the clothes glow, taken from the flesh of the man's own muscles (BodyParts3D). `GLOW.md` says how, what was held back on purpose, and what is still wrong |
| `one/` | The ten movements, written as key poses, and what settles each body on what holds it, with its checks: gaps, sinking, joint speed, and weight over the feet. Read `NOTES.md` first |
| `bake/` | `pack-app.mts` writes the people into `content/figure/`. What wrote the movements, and the movements in `one/`, are now `content/movements/` and `tools/figure/` (`npm run figure:movements`). **After new people, run that too:** `tools/figure/write.test.ts` fails until it is |

`man.tar.gz` holds the man standing as he is now (23 Dec 2026), all of him from BodyParts3D 4.0 and 3.0 or made by us; `check.py` fails on anything from elsewhere. Read `OWN.md` first: what was changed and why, and the first job for next time. It replaces the first standing man, which borrowed three shapes from Z-Anatomy.

`bent-knee.tar.gz` holds the second step (22 and 23 Dec 2026): the same man bending his left knee from 0 to 120 degrees, after three rounds. The scripts, pictures, a clip, and `KNEE.md` with its measurements and sources: every muscle that bends the knee is measured to pass behind the hinge, and the quadriceps in front of it. **It changes the standing man:**

- **Four inner thigh muscles (the adductors) are back.** The first standing man lacked them, by a slip in the script that chose the muscles (it skipped every name with "duct" in it); neither the session nor the reviewer noticed. Counting every muscle in the atlas against the figure (23 Dec) found four more: abductor pollicis longus, extensor pollicis brevis, plantaris and the external intercostals between the ribs. All are in now; `INVENTORY.md`, written by `inventory.py`, lists every muscle shape as used or left out, with the reason, and which hidden ones the hip or the arm will uncover. `man-now.png` is the man as he now is. (`bend3.png` and `bend3.mp4` were made before those four went in.)
- His kneecap sits 1.7 cm higher, so that the tendon below it has the length healthy adults have on average (4.45 cm; the atlas man's is 2.7).
- Sartorius and gracilis run behind the hinge, and a plain joint capsule is added, which is not the atlas's.

**What is anatomically right, missing or changed on purpose,** and what replaces the three shapes from Z-Anatomy: [ANATOMY.md](../ANATOMY.md).

**Left out, to be fetched again:** the knee's finished files, until its licence is settled (below), and the sources: MakeHuman's base mesh, targets, rig and textures (from MPFB; CC0 by the project's own licence page), BodyParts3D (CC BY 4.0) and Open Knee(s), specimen oks003 (CC BY 4.0 in its archive; an older file on the same site says share-alike, so its authors are asked before it ships). Paths in the scripts point at the machine they were made on.

**One trap:** the hair pack's bun, `rehmanpolanski_hair_bun_brown`, is CC0 in its index and AGPL in its own file. It is not used; the hair is drawn from the skull's shape. Read each file's own header, not only the index.

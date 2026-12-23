# The figure's trial (22 Dec 2026)

Part of package 1.4b-2 ([STATUS](../STATUS.md), [PLAN §10](../PLAN.md)). **A trial kept for the session that builds the package, not code of the app:** nothing here is built, tested or loaded by it. The owner watches the result on [a private page](https://claude.ai/artifact/Wqjnuf11M6ThaCKtLpt6R6).

`figure-trial.tar.gz` holds:

| Folder | What |
|---|---|
| `one/` | The joined figure: the bodies, clothes, faces, muscle map and tint (Python with Blender's `bpy`), and the renderer, contact, camera, props and ten exercises (TypeScript, WebGL2, no library). `NOTES.md` says how it works and what is still wrong. `make.sh` builds it; its order was last run step by step, with `SIG=3.6` set for `soft.py`. |
| `anatomy/` | The muscle map and the knee, with their own `NOTES.md`. |
| `ship/` | The finished files the page loads, for all four people. |

`corrections-unfinished.tar.gz` holds the source files three agents were changing when the work was paused (owner, 22 Dec 2026), whole files, not finished, not reviewed and not to be run unread: `one/` (arms, and resting on the bed and chair), `bodies/` (slimmer, healthier bodies and closer clothes; furthest along) and `torso/` (the redrawn muscle outline, likely to be dropped).

`standing-man.tar.gz` holds the first step of the new start (22 Dec 2026): the man standing, made from BodyParts3D's own 3D shapes, not moved, with three shapes borrowed from Z-Anatomy (rectus abdominis, latissimus dorsi, thoracolumbar fascia). The scripts, a picture beside the atlas, and `REAL.md`: what was done, what is still wrong, and what bending will need.

`bent-knee.tar.gz` holds the second step (22 and 23 Dec 2026): the same man bending his left knee from 0 to 120 degrees, after three rounds. The scripts, pictures, a clip, and `KNEE.md` with its measurements and sources: every muscle that bends the knee is measured to pass behind the hinge, and the quadriceps in front of it. **It changes the standing man:**

- **Four inner thigh muscles (the adductors) are back.** The first standing man lacked them, by a slip in the script that chose the muscles (it skipped every name with "duct" in it); neither the session nor the reviewer noticed. Counting every muscle in the atlas against the figure (23 Dec) found four more: abductor pollicis longus, extensor pollicis brevis, plantaris and the external intercostals between the ribs. All are in now; `INVENTORY.md`, written by `inventory.py`, lists every muscle shape as used or left out, with the reason, and which hidden ones the hip or the arm will uncover. `man-now.png` is the man as he now is. (`bend3.png` and `bend3.mp4` were made before those four went in.)
- His kneecap sits 1.7 cm higher, so that the tendon below it has the length healthy adults have on average (4.45 cm; the atlas man's is 2.7).
- Sartorius and gracilis run behind the hinge, and a plain joint capsule is added, which is not the atlas's.

**What is anatomically right, missing or changed on purpose,** and what replaces the three shapes from Z-Anatomy: [ANATOMY.md](../ANATOMY.md).

**Left out, to be fetched again:** the knee's finished files, until its licence is settled (below), and the sources: MakeHuman's base mesh, targets, rig and textures (from MPFB; CC0 by the project's own licence page), BodyParts3D (CC BY 4.0) and Open Knee(s), specimen oks003 (CC BY 4.0 in its archive; an older file on the same site says share-alike, so its authors are asked before it ships). Paths in the scripts point at the machine they were made on.

**One trap:** the hair pack's bun, `rehmanpolanski_hair_bun_brown`, is CC0 in its index and AGPL in its own file. It is not used; the hair is drawn from the skull's shape. Read each file's own header, not only the index.

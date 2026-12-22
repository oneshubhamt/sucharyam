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

`bent-knee.tar.gz` holds the second step (22 Dec 2026): the same man bending his left knee from 0 to 120 degrees. The scripts, pictures, a clip, and `KNEE.md` with its measurements and sources. A fresh reviewer found the movement convincing and the front of the knee not good enough from 90 degrees. The second round (`bend2.png`) put that right, and changes the standing man: his kneecap sits 2 cm higher, because the atlas man's tendon below it is far shorter than healthy adults' (2.7 cm against about 4.5), and a plain joint capsule is added, which is not the atlas's. Still wrong there: at 90 degrees sartorius and gracilis run in front of the hinge instead of behind it; a third round puts that right.

**Left out, to be fetched again:** the knee's finished files, until its licence is settled (below), and the sources: MakeHuman's base mesh, targets, rig and textures (from MPFB; CC0 by the project's own licence page), BodyParts3D (CC BY 4.0) and Open Knee(s), specimen oks003 (CC BY 4.0 in its archive; an older file on the same site says share-alike, so its authors are asked before it ships). Paths in the scripts point at the machine they were made on.

**One trap:** the hair pack's bun, `rehmanpolanski_hair_bun_brown`, is CC0 in its index and AGPL in its own file. It is not used; the hair is drawn from the skull's shape. Read each file's own header, not only the index.

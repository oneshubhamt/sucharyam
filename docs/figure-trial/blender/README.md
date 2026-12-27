# Changing the people and their anatomy by hand, in Blender

For a person who knows Blender a little; no AI and no programming needed beyond typing the commands below. The owner asked for it on 27 Dec 2026.

**Once:** install [Blender](https://www.blender.org/download/) 5.3 or newer, Python 3.13, Node (the version in `.node-version`), then, in the repository, `npm ci` and `pip install bpy==5.3.1 numpy==2.5.5`. Run the commands from this folder.

## The four people

1. **Open `people.blend`.** Each person is a collection: skin, eyes, shirt, trousers, hair and a skeleton. To see how the body bends, turn the skeleton's bones in Pose Mode.
2. **Change the shape** in Edit or Sculpt Mode. Move, smooth and sculpt freely, but don't add or remove points (no subdividing, no remeshing). Change skin and clothes together where they lie on each other.
3. **Put it into the app:** `python blend_to_people.py people.blend ../../..`. It says how far each part moved, and refuses what the app can't hold. With nothing changed, it leaves the app's files exactly as they were.
4. **In the repository:** `npm run figure:movements`, `npm run figure:pictures`, then `npm run check`, which finds feet that float, hands that sink in and skin that shows through.
5. **Save the changed `people.blend` in the same commit,** and say in [HISTORY](../../HISTORY.md) that it was changed by hand: from then on it is the original, and `make.sh` in `people.tar.gz` would undo the change.

**The face** is a picture of its own, `content/figure/<who>-face.webp`; any picture editor can change it. Keep its size.
**The app's files changed some other way?** `python people_to_blend.py ../../.. people.blend` makes the Blender file anew.
**Not possible this way yet:** new points, another skeleton, other bone weights, and where the simple glow lies. Those are made by `people.tar.gz`.

## The anatomical man

1. Unpack `../anatomy.tar.gz` and make his file: `python anatomy_to_blend.py man.blend <unpacked>/master/foot <unpacked>/master/thigh <unpacked>/master/trunk <unpacked>/master/arm`, the foot first: where two regions have the same part (the shin bone), the first one named is used, and the foot's is the right one. *He is still being corrected, so no finished file lies here yet.*
2. **Every bone, muscle, tendon and ligament is an object with its own name,** by region and kind. Under Object Properties, Custom Properties: Latin name, start, end, action, nerve, where the shape is from, what was changed, and how sure we are. A physiotherapist can correct those words there.
3. Only the left half is modelled; the right is its mirror. Here points may be added. Each shape must stay closed.
4. **Take it back:** `python blend_to_anatomy.py man.blend <folder>` writes each region's `parts.npz` and `parts.json`, or lists what must be put right first. From there `vol/` in `anatomy.tar.gz` fits the muscles to the people.
5. A change that rests on a source goes into [PROVENANCE](../../PROVENANCE.md) or the region's notes in `docs/anatomy-record/`.

**Tried on 27 Dec 2026:** both files taken there and back, unchanged (people to the last byte, the man's 561 parts within a ten-thousandth of a millimetre); a man's belly moved 3 cm in Blender and seen so in the app. By the session, by script; no person has worked with it yet.

# `source/ui/art/`

The figure ([PLAN §10](../../../docs/PLAN.md)): a person who shows each exercise, drawn in WebGL2 with no library.

- `figure/player.ts`: an exercise playing, with a pause button, or the moments that explain it as stills. What the screens use.
- `figure/hold-camera.ts`: turning it and bringing it nearer, by touch, mouse, wheel or keys.
- `figure/studio.ts`, `painter.ts`, `shaders.ts`, `looks.ts`: the one hidden canvas every picture is drawn on, the drawing itself, and its colours.
- `figure/arrows.ts`, `glow.ts`, `lanes.ts`: the arrows, and which muscles glow and how.

Its body and movement are worked out in `source/core/motion/`: `person.ts` poses a person, `showing.ts` plays a movement worked out beforehand, `furniture.ts` makes the chair and bed, `camera.ts` holds the camera's rules. `source/app/people.ts` reads the people and movements from `content/figure/`, where `npm run figure:movements` writes the movements (`tools/figure/`) and the trial's tools the people ([docs/figure-trial](../../../docs/figure-trial/README.md)).

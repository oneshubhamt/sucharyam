# `source/ui/art/`

The figure ([PLAN §10](../../../docs/PLAN.md)): two ways to show a body, behind one interface (`view.ts`: set the pose, the camera, the highlights and the props, draw, take a still). Its motion is worked out in `source/core/motion/`; its data is in `content/` (`bodies.ts`, `joints.ts`, `muscles.ts`, `exercises/`).

- `simple-drawing.ts`: the simple drawing on the page, in SVG (package 1.4b-1). What it draws is worked out in `drawing/`, which is pure: `tube.ts` (the geometry), `flesh.ts` (the two people's shapes), `muscle-areas.ts` (where each muscle shows) and `picture.ts` (everything, back to front).
- `exercise-player.ts`: an exercise playing, with a pause button, or its key poses as stills.
- `muscle-map.ts`: the figure from in front and behind, lit by what was worked.
- `figure/`: the one figure of package 1.4b-2, being built: `shaders.ts` and `painter.ts` draw a person in WebGL2, `looks.ts` colours them clothed or as muscles, `map.ts` paints the muscle map. The people are read by `source/app/people.ts` and posed by `source/core/motion/person.ts`. The drawings above stay until it has run well on a real phone.

# Checking a drawn hand and arm

Run on every pose of every person, both hands, at every key moment and some between. Angles are read from the joints as drawn, points from the finished skin. **Fault** stops the work; **look** sends it to a pair of eyes. Reasons and sources: `SPEC.md`. Limits without a source there are ours.

## What a computer checks

| # | Test | Limit | Kind | Why |
|---|---|---|---|---|
| 1 | Every finger joint in its range | knuckle -20 to 85; middle 0 to 95; end -10 to 55. Closed fist (all four middle joints over 85): middle to 105, end to 65 | fault | SPEC 1.1 |
| 2 | Thumb | across -20 to 25; out 0 to 42; knuckle -10 to 50; end -15 to 65 | fault | 1.2 |
| 3 | Wrist back | look past 35 with no weight, past 50 with weight; fault past 60. Forward past 60: fault | both | 1.3 |
| 4 | Wrist to the side | 15 to the thumb, 25 to the little finger; within 10 when more than 40 back | fault | 1.3 |
| 5 | **No twist in the wrist:** the hand turned about its length against the lower end of the forearm | 5 | fault | All the turn is in the forearm |
| 6 | Forearm turn, elbow, shoulder | -75 to 75; 0 to 140; as in SPEC 1.5 | fault | 1.4, 1.5 |
| 7 | The turn shared along the forearm | never backward from elbow to wrist, and no more than 0.4 of it in any quarter of its length; within 0.1 of SPEC 1.4's curve | fault | A candy-wrapper wrist |
| 8 | End joint against middle joint, **finger touching nothing** | within 15 of SPEC 2.1 | fault | 2.1 |
| 9 | End joint bent while the middle is straight (middle under 10, end over 20), touching nothing | never | fault | Hardly anyone can |
| 10 | Neighbours | knuckle 15, middle 20, end 15 apart at most; ring and little 12 at the knuckle | fault; look if a finger has its own work | 2.2 |
| 11 | Cascade, hand at rest or hanging: knuckle + middle + end | not falling from index to little by more than 3 at any step; little 10 to 30 more than index; each finger between 40 and 100 | fault | 2.3 |
| 12 | Spread | index 20, ring 17, little 45 from the middle finger's line, times (1 - knuckle/90); at rest neighbours' lines 0 to 8 apart | fault | 1.1 |
| 13 | Lines cross: a fingertip on the wrong side of its neighbour's | never | fault | |
| 14 | Closing finger, bent alone with knuckle and middle over 60: its line goes on to the thumb side of the palm's heel | within 12 mm of the scaphoid | look | 2.4 |
| 15 | **No finger through another, the palm, or the thumb:** skin points of one part inside another | 1.0 mm deep; 2.0 mm where pads press | fault | |
| 16 | No finger through what it holds | 0.5 mm in wood; strap 0; soft ball 5; mattress 6; clothed body 8 to 10 | fault | |
| 17 | What must touch, touches (`touch` in `poses.json`) | gap under 1 mm; under 2 mm on cloth | fault | |
| 18 | What must not touch, doesn't (`clear`) | the numbers there | look | A flat hand pasted on the table |
| 19 | Flat hand: knuckle joints' mean | between -15 and 0 on something hard | look | SPEC, point 2 |
| 20 | Flat palm: forearm's slope to the surface | look past 50, fault past 65 | both | 4.2 |
| 21 | Thumb on its right side: from the back of a *left* hand, fingers up, the thumb points right | always, both hands | fault | The commonest slip with hands of all |
| 22 | The thumb's nail against the fingers' nails | 60 to 110 at rest; 20 to 60 on a flat hand | look | 2.5 |
| 23 | The thumb's roll | within 8 of SPEC 2.5 | fault | A flat flap for a thumb |
| 24 | Fist: fingertips to the palm or the strap | under 3 mm. On something over 45 mm thick: a gap is *expected* | fault | 4.4 |
| 25 | Thumb in a fist | outside the fingers | fault | |
| 26 | Lengths as it bends: middle of joint to middle of joint | change under 0.5% | fault | Bones |
| 27 | Width at each joint as it bends 90 | loses at most 15%, gains at most 20% | fault | Collapsed elbows, rubber fingers |
| 28 | Right against left, people against the anatomical man (women 0.93) | joint middles within 3% of the section's length | fault | The bones decide |
| 29 | Order of the tips, hand straight | middle first; ring and index within 8 mm of each other; the little finger's tip within 8 mm of the ring finger's end joint | fault | 3 |
| 30 | Blade and collar bone, arm lifted to E | within 8 of SPEC 1.5; shoulders not higher than at rest while pushing down | fault | 1.5 |
| 31 | Carrying angle, arm straight, palm forward | men 8 to 14, women 11 to 18; 0 to 4 at a right angle | fault | 1.4 |
| 32 | In movement: speed of any finger joint | under 120 a second; no joint jumps between two frames by more than 6; the thumb and fingers start within 0.15 s of each other | fault | Calm, and whole |
| 33 | A hand that will bear weight touches first | at least 0.3 s before | fault | 4.3 |
| 34 | Strap or band | comes out at both sides of the fist; straight from the fist to the next thing within 3; not over the backs of the fingers | fault | 4.6 |

`make_poses.py` runs 1, 2, 6, 10 and the limits on the nineteen starts themselves: no faults. It has not seen any skin: 15 to 18 need the shape.

## What a hand therapist's eye would catch and numbers don't

1. **The hand is doing nothing with much effort:** tendons up, fingers stiff, all straight. A hand at work is firm only where it holds.
2. **The little finger is asleep.** In a real grip it and the ring finger hold hardest, the index finger guides. Drawn grips often let the little finger hover.
3. **The thumb belongs to another hand:** glued on at the side, its ball missing, its nail looking the same way as the fingers' nails.
4. **The knuckles in a straight line, and all on one level.** They run in a curve, the middle one highest and furthest; the row slants down to the little finger.
5. **A palm like a board.** No ball of the thumb, no edge at the little finger, no bowl between. And the web between thumb and index finger drawn as a sharp V: it is a soft sheet.
6. **The wrist "gives way".** Weight on it while it hangs at its end, with the forearm straight above it: one feels the ache. Or a kink where a slope should be.
7. **The force doesn't pass through the arm:** a hand pushes, but elbow and shoulder don't stand behind it; a strap pulls one way and the forearm lies another.
8. **The same hand twice.** Right and left in exact mirror, or the four people with one hand in four sizes. Real pairs differ by a few degrees, and by what each is doing.
9. **An old face with young hands,** or an old hand drawn as a sick one: swollen end joints, drifted fingers, a collapsed thumb. Those mean arthritis to anyone who treats it.
10. **It would hurt to copy.** Put your own hand there. If you have to think about it, pull, or lift a shoulder to reach it, the picture is wrong, whatever the numbers say.

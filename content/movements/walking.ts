import { SIDES, type Side } from '../../source/domain/figure.ts';
import { movement, type KeyPose } from './movement.ts';
import { bear } from './shared.ts';

/**
 * How healthy older people walk, barefoot and at their own pace: means of the 21 people aged 70 to 80 (11 men, 10
 * women) in the gait data of Van Criekinge and others (Scientific Data 10:852, 2023; public domain), worked out
 * from where their joints were.
 *
 * One leg and the arm on its side through a stride, a row for every twentieth of it from when that heel lands, in
 * degrees: how far forward of straight down the thigh points, the knee's bend, how far up the toes are, how far
 * forward the upper arm points, and the elbow's bend.
 */
const LIMBS = [
  [24, 11, 14, -26, 33],
  [23, 16, 4, -26, 33],
  [19, 19, 0, -23, 31],
  [15, 18, 0, -21, 32],
  [9, 16, 0, -17, 34],
  [4, 12, 0, -14, 35],
  [-2, 9, 0, -10, 37],
  [-7, 8, -2, -6, 38],
  [-12, 8, -3, -3, 40],
  [-16, 8, -7, -2, 41],
  [-18, 10, -13, -2, 41],
  [-18, 17, -26, -4, 43],
  [-13, 32, -47, -8, 41],
  [-4, 48, -58, -11, 39],
  [6, 56, -53, -14, 36],
  [14, 56, -40, -17, 36],
  [19, 47, -23, -20, 34],
  [22, 32, -5, -23, 35],
  [23, 16, 10, -25, 34],
  [24, 9, 18, -27, 34],
] as const;
/**
 * The trunk over the first half of the same stride, from when the right heel lands; over the second it does the
 * same to the other side: the hips' turn and lean to the left, then the chest's, seen in the room.
 */
const TRUNK = [
  [2.3, -0.7, -1.4, -0.6],
  [2.4, 0.1, -1.4, -1.3],
  [2.1, 1.4, -1.6, -1.8],
  [2.2, 2, -1, -1.9],
  [2.2, 1.6, 0.1, -1.6],
  [1.5, 0.7, 1.1, -1],
  [0.6, 0.1, 1.9, -0.6],
  [-0.2, 0, 2.2, -0.3],
  [-1, 0.2, 2, -0.1],
  [-1.7, 0.6, 1.7, 0.1],
] as const;
/** Upright, a very little forward: of the hips, and then of the spine. */
const [TILT, FORWARD] = [1, 2] as const;
/** Seconds a stride: 104 steps a minute, a little calmer than the same people's 112, most of whom were within 6 of it. */
const STRIDE = 1.15;

const COUNT = LIMBS.length;
const HALF = TRUNK.length;
const nameOf = (index: number): string => `${String((index * 100) / COUNT)}%`;

function limbs(index: number) {
  const [thigh, knee, toes, upperArm, elbow] = LIMBS[index % COUNT] ?? LIMBS[0];
  return {
    'hip.flex': thigh + TILT,
    'hip.abduct': 2,
    'hip.rotate': 6,
    'knee.flex': knee,
    'ankle.flex': toes - thigh + knee,
    'shoulder.flex': upperArm + TILT + FORWARD,
    'shoulder.rotate': -10,
    'elbow.flex': elbow,
    'forearm.turn': 20,
  };
}

/** The moment so many twentieths after the right heel lands; the left leg and arm are half a stride away. */
function keyAt(index: number): KeyPose {
  const [turn, lean, chestTurn, chestLean] = TRUNK[index % HALF] ?? TRUNK[0];
  const way = index < HALF ? 1 : -1;
  return {
    name: nameOf(index),
    travel: STRIDE / COUNT,
    hold: 0,
    // No muscle is lit: a walk is for the heart and the breath, and a light at every step would only distract.
    effort: 0,
    hands: 0,
    pose: {
      middle: {
        'pelvis.tilt': TILT,
        'pelvis.turn': turn * way,
        'pelvis.lean': lean * way,
        'spine.flex': FORWARD,
        'spine.turn': (chestTurn - turn) * way,
        'spine.bend': (chestLean - lean) * way,
        // The head stays level and looks ahead.
        'neck.flex': -TILT - FORWARD,
        'neck.turn': -chestTurn * way,
        'neck.bend': -chestLean * way,
      },
      right: limbs(index),
      left: limbs(index + HALF),
    },
  };
}

/** The moments in a side's own stride, by where in it they are. */
const momentsOf = (side: Side, when: (index: number) => boolean): readonly string[] =>
  LIMBS.flatMap((_, index) => (when(index) ? [nameOf(side === 'right' ? index : (index + HALF) % COUNT)] : []));

/** Walking where one is: the ground goes back underfoot. */
export const WALKING = movement({
  furniture: { is: 'path' },
  keys: LIMBS.map((_, index) => keyAt(index)),
  // The same people's steps and hips, in lengths of their legs; their feet were down a
  // little longer (0.63) and nearer the middle (0.056), where our wide trouser legs would go through each other.
  contacts: [{ do: 'walk', step: 0.76, down: 0.6, wide: 0.07, toesOut: 8, sway: 0.022, surge: 0.014 }],
  bears: SIDES.flatMap((side) => [
    ...bear('floor', [side], ['heel'], momentsOf(side, (index) => index > 7)),
    ...bear('floor', [side], ['ball'], momentsOf(side, (index) => index < 2 || index > 11)),
  ]),
  works: SIDES,
  view: { yaw: -76, pitch: 8 },
  shod: true,
  arrows: [],
  stills: ['25%', '50%', '75%'],
});

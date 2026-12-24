/**
 * What a finished movement is held to, on every person (`rest.ts`, `pace.ts`). The limits are ours, set by
 * eye on the first ten movements: what is within them looks right, and no physiotherapist has set them.
 */
export const LIMITS = {
  /** How far (cm) a part that bears weight may be above what holds it, before it is seen to float. */
  off: 1,
  /** How far it may sink in where a pose is held: the back into a bed, the seat and thighs into a cushion. */
  in: 3,
  /** How much further a calf may: a wide trouser leg squashes flat under it. */
  trouser: 1.7,
  /** How near (cm) the toes may come to the cupboards they face. */
  toeRoom: 4,
  /** What share of a hand, a forearm or an upper arm may be inside the body, its clothes or a thing: a few points where they meet. */
  buried: 0.03,
  /** How deep (cm) an arm lies before it counts as inside: in a mattress or a pillow, in something hard, and in the shirt, which gives as the arm hangs against it. */
  soft: 2,
  hard: 0.5,
  shirt: 1,
  /** And an upper arm, which below the armpit rests on the side of the chest: both give. */
  armpit: 2,
  /** What share of its own width a limb may gain or lose as it bends; and at the wrist itself, where a hand bent well back folds it. */
  width: 0.15,
  wrist: 0.25,
  /** The furthest (degrees) a hand is bent on its forearm: a wrist that bears weight folds back about 70 at most in comfort. */
  wristBend: 70,
  /** A stretch is easily too slight to see: how far (cm) some joint goes at least into it, or a nearer picture shows it; and how long (s) it takes and is held at least. */
  stretch: { goes: 10, takes: 2, held: 4 },
  /** The fastest (cm a second) that a joint moves in slow exercises: a jump between two moments shows as hundreds. */
  speed: 80,
  /** And in walking, where a foot swings past the other at over twice the pace of the walk. */
  walkingSpeed: 400,
  /** Walking, how far (cm) a foot that is down may be off the ground or in it, and how far it may slip on it in a whole step. */
  footing: 0.4,
  slip: 1,
  /** And how far off it a foot that swings stays while it passes the other. */
  toesClear: 0.8,
  /** How far (cm) inside both ends of the feet the weight stays while the hips are off the seat. */
  balance: 1,
  /** How far (cm) the body may be, as it is played between its written moments, from where it was settled. */
  played: 0.4,
} as const;

/** What breaks a limit, in words. */
export type Faults = readonly string[];
export const cm = (value: number): string => `${value.toFixed(1)} cm`;
export const inSeconds = (seconds: number): string => `${seconds.toFixed(2)} s in`;

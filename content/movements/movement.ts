/**
 * How a movement is written (PLAN §10): by hand, once, for everybody. Key poses say what the joints do;
 * contacts say what of the body rests on what, because how high the hips are above a mattress depends on the
 * flesh between them. The figure's tools (`tools/figure/`) then settle each person on what holds them, and
 * write the finished movement to `content/figure/showings/`, which is all the app reads.
 *
 * The working leg is written as the right one, or the left where that one is on top.
 */

import type { Freedom, Nearer, Pull } from '../../source/domain/figure-showing.ts';
import type { JointId, LimbAngle, MiddleAngle, Side, View } from '../../source/domain/figure.ts';

type Point = readonly [number, number, number];

export type AngleId = MiddleAngle | `${Side}.${LimbAngle}`;

/** A pose as it is written: only what differs from standing, `both` sides first, then a side by itself. */
export interface PoseSpec {
  readonly middle?: Readonly<Partial<Record<MiddleAngle, number>>>;
  readonly both?: Readonly<Partial<Record<LimbAngle, number>>>;
  readonly left?: Readonly<Partial<Record<LimbAngle, number>>>;
  readonly right?: Readonly<Partial<Record<LimbAngle, number>>>;
}

/** What stands about the person, fitted to each body by the tools. */
export type Furniture =
  /** A bed and a pillow; a rolled towel under a knee, a heel or, for whoever lies on the front, a thigh just above the knee; or a cloth that slides with a heel. Lying on the front, the feet are over its end. A `wide` one has room behind whoever lies on the side. */
  | { readonly is: 'bed'; readonly lying: 'on the back' | 'on the right side' | 'on the front'; readonly towelUnder?: `${Side}.${'knee' | 'heel' | 'thigh'}`; readonly clothUnder?: Side; readonly wide?: true }
  /** A chair with arm rests; `raised` by a firm cushion for standing up, with a wall behind it; with its arm rests lower and `short`, their ends beside the thighs, for arms to lift the body by; or a plain one, sat on near its front `edge`, so that a leg can reach out straight; or a cloth on the floor that slides with a foot. */
  | { readonly is: 'chair'; readonly raised?: true; readonly short?: true; readonly edge?: true; readonly clothUnder?: Side }
  /** A kitchen counter to stand at, so much further (in centimetres) `away` than usual, or with the `hands` this far out on it, in lengths of the arm; or a wall to lean on with the hands, or with the back when it is `behind`. */
  | { readonly is: 'counter'; readonly away?: number; readonly hands?: number }
  | { readonly is: 'wall'; readonly behind?: true }
  /** A heavy table, as high as a counter, so far (in centimetres) from the ankles, its near leg straight ahead of the right knee, for a band to be tied round. */
  | { readonly is: 'table'; readonly away: number }
  /** A step so high (in centimetres) to go up on, with a fixed rail along the left side; or `beside` the left foot, under the right one alone, with the rail along the right side. */
  | { readonly is: 'step'; readonly high: number; readonly beside?: true }
  /** Paving that goes back underfoot, for walking on the spot. */
  | { readonly is: 'path' };

/** What can hold a part of the body. */
export type SupportId = 'floor' | 'bed' | 'pillow' | 'towel' | 'seat' | 'arm rests' | 'counter' | 'table' | 'wall' | 'step' | 'rail';
/** Lying on one side, the top leg rests on the lower one. */
export type LegId = `${Side} leg`;

/** The parts of the body's surface that are laid on things. */
export type LimbPatch =
  | 'buttock'
  | 'thigh.back'
  | 'thigh.inner'
  | 'thigh.front'
  | 'knee.back'
  | 'knee.front'
  | 'knee.side'
  | 'calf'
  | 'shank.inner'
  | 'foot.inner'
  | 'ankle.side'
  | 'heel'
  | 'sole'
  | 'ball'
  | 'underfoot'
  | 'hip.side'
  | 'shoulder.side'
  | 'arm'
  | 'elbow'
  | 'forearm'
  | 'hand.heel'
  | 'knuckles'
  | 'fingers'
  | 'thumb'
  | 'palm';
export type Patch = 'head.back' | 'head.left' | 'head.right' | 'blades' | 'seat' | 'chest.front' | 'hips.front' | `${Side}.${LimbPatch}`;

/** Lets some of the body down on what holds it, until its lowest point is `sink` centimetres in. */
interface Laid<On = SupportId> {
  readonly on: On;
  readonly by: readonly Patch[];
  readonly sink: number;
}
/** A hand's directions are seen from above, for the left hand; the right is its mirror image. */
type Way = Point;

/**
 * One thing that holds the body. Each changes one thing until the body meets what holds it. They are done in
 * the order written: first those that move the whole body or turn a joint, then the feet and hands, closed
 * on to their places by `plant`, `arm` and `hand`.
 */
export type Contact =
  /** The whole body moves up or down. */
  | ({ readonly do: 'drop' } & Laid)
  /** A seated body goes down until the buttocks touch, as far as the key pose is `seated`; the thighs, `also`, go no deeper than `most`. */
  | ({ readonly do: 'sit'; readonly also: readonly Patch[]; readonly most: number } & Laid)
  /** One joint turns: until it touches, or only as far as keeps it above. */
  | ({ readonly do: 'turn'; readonly angle: AngleId; readonly until: 'touches' | 'is above' } & Laid<SupportId | LegId>)
  /** A straight leg lies down by its heel; the knee bends a little if the calf would go deeper than `most`, unless the pose `keepsKnee`. */
  | { readonly do: 'leg'; readonly side: Side; readonly on: SupportId; readonly sink: number; readonly most: number; readonly keepsKnee?: true }
  /** The whole body slides along so that this part stays where it was in the first key pose. */
  | { readonly do: 'stay'; readonly by: Patch }
  /** The whole body goes with its feet, or with one `of` them, which stay where they stood in the first key pose. */
  | { readonly do: 'feet'; readonly of?: Side }
  /** The whole body comes forward or back until these parts touch the wall behind it; it goes before the feet are planted. */
  | { readonly do: 'lean'; readonly on: 'wall'; readonly by: readonly Patch[]; readonly sink: number }
  /** The toes stay flat while the heel lifts. */
  | { readonly do: 'toes'; readonly side: Side }
  /** A foot stays flat where it stood in the first key pose: hip, knee and ankle close on to it. One that `lifts` leaves as far as the key pose's `legDown` says; one that `goes` moves over the floor with the pose, lifted a little off it where `legDown` is less than 1: `beside` the other foot, never so near that they are in one another. */
  | { readonly do: 'plant'; readonly side: Side; readonly on: SupportId; readonly lifts?: true; readonly goes?: 'along' | 'beside' }
  /** This leg is crossed in front of the other, the back of its ankle on the other's shin, wherever that goes. */
  | { readonly do: 'cross'; readonly side: Side }
  | Walk
  /** Both feet stand where each key pose `stands` them, and go from one place to the next; the hips are over them, as high as the knee that bears the weight needs. */
  | { readonly do: 'stand' }
  /** A whole arm lies down, elbow first, then the flat hand; the upper arm and the forearm point these ways. */
  | { readonly do: 'arm'; readonly side: Side; readonly on: SupportId; readonly upper: Way; readonly fore: Way; readonly palm: 'down' | 'up'; readonly sink: number }
  /**
   * A flat hand is laid on a rail made for it, or on a surface `reach` from the shoulder, in lengths of the arm.
   * One that `grips` closes its fingers round the rail's end, once it is there. On the person's own thigh, it
   * lies as far down as the arm reaches at ease; on the own belly or chest, of someone lying on the back, in the middle.
   * `swing` is where the elbow points round the line from shoulder to hand: 0 straight out to the side, 90 up.
   */
  | { readonly do: 'hand'; readonly side: Side; readonly on: SupportId | 'own thigh' | 'own belly' | 'own chest'; readonly reach?: Way; readonly grips?: true; readonly fingers: Way; readonly swing: number }
  /** A hand closes round a bar that something offers it: the fingers go over it this way, and the palm faces that way. */
  | { readonly do: 'hold'; readonly side: Side; readonly on: SupportId; readonly fingers: Way; readonly palm: Way; readonly swing: number }
  /**
   * A hand holds an end of the movement's strap, which it keeps straight: as the leg comes nearer, so does the hand. In the
   * first key pose it is `reach` from the shoulder, in lengths of the arm; it goes towards a place `toward` from there.
   */
  | { readonly do: 'draw'; readonly side: Side; readonly reach: number; readonly toward?: Way; readonly swing: number };

/**
 * A strap round the leg that works, or a band, which gives: behind the thigh, under the sole, round the front of the ankle,
 * or behind the knee. Its ends are held by the hands that `draw` it, or tied to something.
 */
export interface Strapped {
  readonly is: 'strap' | 'band';
  readonly round: 'thigh' | 'sole' | 'ankle' | 'knee';
  readonly side: Side;
}

/** Where a foot is: on the floor or the step, so far (cm) out from the middle and `ahead` of where one stands on it; `up` in the air; its heel lifted by so many degrees over toes that stay, or, less than 0, its toes over a heel that stays. */
export interface Foot {
  readonly on?: 'step';
  readonly out?: number;
  readonly ahead?: number;
  readonly up?: number;
  readonly heel?: number;
}
/** Where both feet are, how far the weight is from the left one (0) to the right (1), how far (cm) the hips are ahead of that, and how far (cm) a hand has slid along the rail. */
export interface Stand {
  readonly left: Foot;
  readonly right: Foot;
  readonly over: number;
  readonly lead?: number;
  readonly slid?: number;
}

/**
 * Both feet walk on ground that goes steadily back under them, two steps each time the movement repeats: the right
 * heel lands as it starts, the left half way through. A foot that is down rolls over its own heel, ball and toes and
 * goes back with the ground; for the rest it goes as the pose has it. It lands as far ahead as both legs then reach,
 * and the hips are as high as the knee that stands needs. Lengths are in lengths of the leg, from hip to ankle.
 */
export interface Walk {
  readonly do: 'walk';
  readonly step: number;
  /** How much of the time (0 to 1) a foot is down, and how far from the middle. */
  readonly down: number;
  readonly wide: number;
  /** How many degrees outward the feet point. */
  readonly toesOut: number;
  /** How far to each side the hips go, and how far ahead and back of their steady way. */
  readonly sway: number;
  readonly surge: number;
}

/** One key pose of a movement. */
export interface KeyPose<Key extends string = string> {
  /** What the body is doing here: `seated`, `standing`. */
  readonly name: Key;
  readonly pose: PoseSpec;
  /** Seconds to reach it from the pose before; for the first, from the last. */
  readonly travel: number;
  /** Seconds it is held. 0 passes through it without stopping. */
  readonly hold: number;
  /** How hard the muscles work, 0 to 1: all of them, or those that work hardest and those that help. */
  readonly effort: number | readonly [number, number];
  /** The weight is over this leg, and the muscles of the other work less. */
  readonly over?: Side;
  /** How far (0 to 1) the hands are on what they hold, the weight is on the seat, and a leg that lifts is down: 1 unless given. */
  readonly hands?: number;
  readonly seated?: number;
  readonly legDown?: number;
  /** How far the breath is in, where the belly is seen to breathe. */
  readonly breath?: number;
  /** For whoever steps: where the feet are. */
  readonly stands?: Stand;
  /** The upper back lies as in the first key pose, so that the neck need not bend when the hips lift. */
  readonly backAsFirst?: true;
  /** The hip is bent, on each body, by as much as lifts this part so many centimetres from where it lay. */
  readonly lifts?: { readonly side: Side; readonly by: Patch; readonly up: number };
}

/** An arrow beside a part that moves, on the way to a key pose from the one before, or `since` an earlier one; or `stays` through its hold too. */
interface Arrow<Key extends string> {
  readonly to: Key;
  readonly since?: Key;
  readonly at: JointId;
  /** Where it starts, from that joint, and where it points. */
  readonly from: Point;
  readonly way: Point;
  readonly stays?: true;
  /** Drawn on the nearer picture. */
  readonly near?: true;
}

/** The parts of either side that can bear weight. */
export type SidePart = 'buttock' | 'thigh' | 'thigh.end' | 'calf' | 'heel' | 'ball' | 'hip' | 'knee' | 'ankle' | 'shoulder' | 'elbow' | 'forearm' | 'hand' | 'hand.heel' | 'fingers';
export type BearingPart = 'head' | 'upper back' | 'chest' | `${Side}.${SidePart}`;
/** A part of the body that bears weight, checked on every person: it rests all through, but where it is `lifted`. */
export interface Bearing<Key extends string = string> {
  readonly part: BearingPart;
  readonly on: SupportId;
  readonly lifted?: readonly Key[];
}

export interface Movement<Key extends string = string> {
  readonly furniture: Furniture;
  /** After the last key pose the movement returns to the first. */
  readonly keys: readonly KeyPose<Key>[];
  readonly contacts: readonly Contact[];
  readonly strap?: Strapped;
  readonly bears: readonly Bearing<NoInfer<Key>>[];
  /** The legs whose muscles warm. */
  readonly works: readonly Side[];
  readonly view: View;
  readonly turns?: Freedom;
  readonly nearer?: Nearer;
  /** In every stretch: where the muscle is pulled, on the way to the key pose it is `at` (FIGURE §3, "Showing a stretch"). */
  readonly pull?: { readonly at: NoInfer<Key> } & Pick<Pull, 'from' | 'to' | 'middle' | 'beside'>;
  /** Done in shoes. */
  readonly shod?: true;
  readonly arrows: readonly Arrow<NoInfer<Key>>[];
  /** The key poses that explain the movement as still pictures, in order (reduced motion, thumbnails). */
  readonly stills: readonly NoInfer<Key>[];
}

/** Lets the compiler hold every key pose that is named to those that are written. */
export const movement = <const Key extends string>(written: Movement<Key>): Movement<Key> => written;

/**
 * The figure's vocabulary (PLAN §10, "The figure"): the joints every body shares, the angles at them, a
 * body's proportions and the camera.
 *
 * Space: x to the figure's own left, y up, z forward. Lengths are centimetres, angles degrees. With every
 * angle at 0 the figure stands upright, arms by its sides, palms in.
 */

export const SIDES = ['left', 'right'] as const;
export type Side = (typeof SIDES)[number];

/** One joint of the figure: the head, or a limb's joint on its side. */
export type JointId = 'head' | `${Side}.${'hip' | 'knee' | 'ankle' | 'shoulder' | 'elbow' | 'wrist'}`;

/**
 * The angles down the middle of the body. `pelvis` is how the whole body is turned in the room; the rest
 * are at joints. Positive is: tilt and flex forward, turn to the left, lean and bend to the left.
 */
export const MIDDLE_ANGLES = [
  'pelvis.tilt',
  'pelvis.turn',
  'pelvis.lean',
  'spine.flex',
  'spine.turn',
  'spine.bend',
  'neck.flex',
  'neck.turn',
  'neck.bend',
] as const;
export type MiddleAngle = (typeof MIDDLE_ANGLES)[number];

/**
 * The angles of the limbs, as a physiotherapist measures them: flexion positive, extension negative;
 * abduction away from the body; rotation outward; `ankle.flex` is dorsiflexion (toes up),
 * `forearm.turn` supination (palm forward), and `wrist.side` towards the thumb.
 */
export const LIMB_ANGLES = [
  'hip.flex',
  'hip.abduct',
  'hip.rotate',
  'knee.flex',
  'ankle.flex',
  'shoulder.flex',
  'shoulder.abduct',
  'shoulder.rotate',
  'elbow.flex',
  'forearm.turn',
  'wrist.flex',
  'wrist.side',
] as const;
export type LimbAngle = (typeof LIMB_ANGLES)[number];

export type JointAngle = MiddleAngle | LimbAngle;

/** Where the camera stands: round the figure (0 in front, 90 at its left side) and how far above level. */
export interface View {
  readonly yaw: number;
  readonly pitch: number;
}

export const BODY_IDS = ['female', 'male'] as const;
export type BodyId = (typeof BODY_IDS)[number];

/** A body's skeleton: the lengths between its joints, in centimetres. */
export interface Body {
  readonly id: BodyId;
  readonly height: number;
  /** Half the distance between the hip joints. */
  readonly hipHalf: number;
  /** How far the knee sits inward of the hip joint when standing: with the pelvis's width, the Q-angle's look. */
  readonly kneeInward: number;
  readonly thigh: number;
  readonly shank: number;
  /** The ankle joint above the sole. */
  readonly ankleHeight: number;
  readonly foot: number;
  /** Hip joints to the waist, the waist to the middle of the ribs, and from there to the base of the neck. */
  readonly pelvis: number;
  readonly waist: number;
  readonly chest: number;
  readonly neck: number;
  readonly head: number;
  /** Half the distance between the shoulder joints, and how far they sit below the base of the neck. */
  readonly shoulderHalf: number;
  readonly shoulderDrop: number;
  readonly upperArm: number;
  readonly forearm: number;
  readonly hand: number;
}

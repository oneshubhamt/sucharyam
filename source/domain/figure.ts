/**
 * The figure's vocabulary (PLAN §10, "The figure"): the joints every body shares, the angles a pose sets
 * at them, a body's proportions, the camera and the props. A pose is a set of joint angles, so one
 * exercise plays on every body, as the simple drawing and as the 3D anatomy figure.
 *
 * Space: x to the figure's own left, y up, z forward. Lengths are centimetres, angles degrees. With every
 * angle at 0 the figure stands upright, arms by its sides, palms in.
 */

export const SIDES = ['left', 'right'] as const;
export type Side = (typeof SIDES)[number];

/** The named joints, each side of a pair by itself where the skeleton is worked out. */
export const JOINT_NAMES = ['neck', 'shoulder', 'elbow', 'wrist', 'spine', 'hip', 'knee', 'ankle'] as const;
export type JointName = (typeof JOINT_NAMES)[number];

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
 * abduction away from the body; rotation outward; `ankle.flex` is dorsiflexion (toes up).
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
] as const;
export type LimbAngle = (typeof LIMB_ANGLES)[number];

export type JointAngle = MiddleAngle | LimbAngle;
export type AngleId = MiddleAngle | `${Side}.${LimbAngle}`;

/** Every angle of the figure, worked out in full. */
export type Pose = Readonly<Record<AngleId, number>>;

/** A pose as it is written: only what differs from standing, `both` sides first, then a side by itself. */
export interface PoseSpec {
  readonly middle?: Readonly<Partial<Record<MiddleAngle, number>>>;
  readonly both?: Readonly<Partial<Record<LimbAngle, number>>>;
  readonly left?: Readonly<Partial<Record<LimbAngle, number>>>;
  readonly right?: Readonly<Partial<Record<LimbAngle, number>>>;
}

/** One key pose of a movement. */
export interface KeyPose {
  /** What the body is doing here, for whoever reads the data: `seated`, `standing`. */
  readonly name: string;
  readonly pose: PoseSpec;
  /** Seconds to reach it from the pose before; for the first, from the last. */
  readonly travel: number;
  /** Seconds it is held. 0 passes through it without stopping. */
  readonly hold: number;
}

/** Where the camera stands: round the figure (0 in front, 90 at its left side) and how far above level. */
export interface View {
  readonly yaw: number;
  readonly pitch: number;
}

/** A chair without arms, fitted to the body: its seat meets the thighs in the key pose it is sat on. */
export interface ChairProp {
  readonly kind: 'chair';
  readonly satOnAt: number;
}
export type Prop = ChairProp;

export interface Motion {
  /** 2 to 5 key poses; after the last the movement returns to the first. */
  readonly keys: readonly KeyPose[];
  /** The feet that stay where they are throughout. */
  readonly planted: readonly Side[];
  readonly view: View;
  readonly props: readonly Prop[];
  /** The key poses that explain the movement as still pictures, in order (reduced motion, thumbnails). */
  readonly stills: readonly number[];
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

/** How hard a muscle works in an exercise. */
export const EFFORTS = ['primary', 'secondary', 'tertiary'] as const;
export type Effort = (typeof EFFORTS)[number];

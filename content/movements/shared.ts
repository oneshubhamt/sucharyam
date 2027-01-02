/** What several movements share: how a body lies on its back, and what then bears its weight. */

import { SIDES, type LimbAngle, type Side } from '../../source/domain/figure.ts';
import type { Freedom } from '../../source/domain/figure-showing.ts';
import type { Bearing, Contact, PoseSpec, SidePart, SupportId } from './movement.ts';

/** These parts, on each of these sides, bear weight on this. */
export const bear = <const Key extends string = never>(on: SupportId, sides: readonly Side[], parts: readonly SidePart[], lifted: readonly Key[] = []): readonly Bearing<Key>[] =>
  sides.flatMap((side) => parts.map((part) => ({ part: `${side}.${part}` as const, on, lifted })));

export const onBothSides = (make: (side: Side) => Contact): readonly Contact[] => SIDES.map(make);

export const FLAT_HAND = ['hand.heel', 'fingers'] as const;
export const FLAT_FOOT = ['heel', 'ball'] as const;

/**
 * Arms that hang at ease: rolled a little inward with a soft elbow, so that the forearm hangs straight down
 * from it, the palm to the thigh. How far out they hang is found for each person.
 */
export const ARMS_HANG = { 'shoulder.flex': 8, 'shoulder.rotate': -45, 'elbow.flex': 18, 'forearm.turn': 25 } as const satisfies Partial<Record<LimbAngle, number>>;

/** Lying on the back: head, upper back and both whole arms bear weight, whatever the legs do. */
export const HEAD_BEARS: readonly Bearing<never>[] = [
  { part: 'head', on: 'pillow' },
  { part: 'upper back', on: 'bed' },
];
export const BACK_BEARS: readonly Bearing<never>[] = [
  ...HEAD_BEARS,
  ...bear('bed', SIDES, ['elbow', 'forearm', ...FLAT_HAND]),
];
export const HIPS_BEAR = bear('bed', SIDES, ['buttock']);

/** The back, then the hips, then the head go down. */
export const LIE_DOWN: readonly Contact[] = [
  { do: 'drop', on: 'bed', by: ['blades'], sink: 0.8 },
  { do: 'turn', angle: 'pelvis.tilt', on: 'bed', by: ['seat'], sink: 2.5, until: 'touches' },
  { do: 'turn', angle: 'neck.flex', on: 'pillow', by: ['head.back'], sink: 2.6, until: 'touches' },
];
export const legRests = (side: Side): Contact => ({ do: 'leg', side, on: 'bed', sink: 0.8, most: 2.3 });

/** Both arms lie at the sides, so far out from the body and with the forearms so far in. */
export const armsDown = (out: number, turnedIn: number): readonly Contact[] =>
  onBothSides((side) => ({ do: 'arm', side, on: 'bed', upper: [out, 0, 1], fore: [turnedIn, 0, 1], palm: 'down', sink: 1 }));
export const ARMS_AT_SIDES = armsDown(0.52, 0.14);
/** Lying, one hand on the belly and one on the chest: how the arms are posed, and what holds the hands and the back. */
export const ARMS_ON_FRONT = { 'shoulder.flex': 6, 'shoulder.abduct': 24, 'elbow.flex': 100 } as const;
export const HANDS_ON_FRONT: readonly Contact[] = [
  { do: 'hand', side: 'right', on: 'own belly', fingers: [-1, 0, 0.35] },
  { do: 'hand', side: 'left', on: 'own chest', fingers: [-1, 0, 0.3] },
];

/** On the back, arms at the sides and legs out straight, but for what is given. */
export const lying = ({ middle, both, left, right }: PoseSpec): PoseSpec => ({
  middle: { 'pelvis.tilt': -90, 'spine.flex': 2, 'neck.flex': 14, ...middle },
  both: {
    'shoulder.flex': -8,
    'shoulder.abduct': 17,
    'elbow.flex': 16,
    'forearm.turn': -60,
    'hip.flex': 0,
    'hip.abduct': 5,
    'hip.rotate': 7,
    'knee.flex': 3,
    'ankle.flex': -22,
    ...both,
  },
  ...(left && { left }),
  ...(right && { right }),
});

/** A knee bent with the foot flat: of the leg that rests, it spares the back when the other lifts straight. */
export const KNEE_UP = { 'hip.flex': 44, 'hip.abduct': 3, 'hip.rotate': 0, 'knee.flex': 86, 'ankle.flex': 0 } as const;

/** On the front, the head to the left, turned to the figure's own left; the arms bent up beside the pillow, palms down: at the sides, shoulders would turn further in than they go. */
export const prone = ({ middle, both, left, right }: PoseSpec): PoseSpec => ({
  middle: { 'pelvis.tilt': 90, 'pelvis.turn': 180, 'spine.flex': -6, 'neck.turn': 60, ...middle },
  both: { 'shoulder.flex': 30, 'shoulder.abduct': 75, 'shoulder.rotate': 50, 'elbow.flex': 100, 'forearm.turn': -25, 'hip.abduct': 5, 'knee.flex': 2, 'ankle.flex': -38, ...both },
  ...(left && { left }),
  ...(right && { right }),
});

export const BED_VIEW = { yaw: -72, pitch: 20 } as const;
/** From one side, over the head, to the other side: never from the feet, up between the legs. */
export const LYING_TURNS: Freedom = { yaw: [-300, -60], pitch: [8, 60] };

import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, bear, onBothSides } from './shared.ts';

const OFF_THE_SEAT = ['rising', 'nearly up', 'standing', 'starting down', 'lowering'] as const;
/** The right foot is in the middle, under the body, so that nothing has to sway over it. */
const under = (knee: number): number => -5 - knee * 0.035;
/** About where the hands take the arms, which go through these on the way to and from what they hold. */
const PUSHING = { 'shoulder.flex': -10, 'shoulder.abduct': 20, 'elbow.flex': 40 } as const;
/** Standing, the hands are ready for the support in front. */
const REACHING = { 'shoulder.flex': 50, 'shoulder.abduct': 26, 'elbow.flex': 34 } as const;

/** On the right foot, flat; the left foot is a little off the floor, its hip and knee bent so much. */
const onOne = (knee: number, ankle: number, tilt: number, spine: number, [hip, bend]: readonly [hip: number, knee: number], arms: NonNullable<PoseSpec['both']> = PUSHING): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt, 'spine.flex': spine, 'neck.flex': -(tilt + spine) * 0.55 },
  both: arms,
  left: { 'hip.flex': hip + tilt, 'hip.abduct': 3, 'knee.flex': bend },
  right: { 'hip.flex': knee - ankle + tilt, 'hip.abduct': under(knee), 'knee.flex': knee, 'ankle.flex': ankle },
});
const LEANING = onOne(86, 15, 30, 8, [84, 62]);
const RISING = onOne(54, 18, 32, 8, [70, 60]);
const nearlyUp = (tilt: number): PoseSpec => onOne(40, 15, tilt, 6, [54, 60]);

/** Pushing on the arm rests until nearly upright, and reaching back for them before sitting down. */
export const SINGLE_LEG_SIT_TO_STAND = movement({
  furniture: { is: 'chair', raised: true },
  keys: [
    { name: 'seated', travel: 1.4, hold: 1, effort: 0, pose: onOne(85, 13, 4, 3, [72, 85]) },
    { name: 'foot up', travel: 1.2, hold: 0.5, effort: 0.2, legDown: 0, pose: onOne(85, 13, 4, 3, [80, 72]) },
    { name: 'leaning', travel: 1.2, hold: 0.25, effort: 0.7, legDown: 0, pose: LEANING },
    { name: 'rising', travel: 1.5, hold: 0, effort: 1, seated: 0, legDown: 0, pose: RISING },
    { name: 'nearly up', travel: 1.2, hold: 0, effort: 0.8, seated: 0, legDown: 0, pose: nearlyUp(29) },
    { name: 'standing', travel: 1.8, hold: 1.2, effort: 0.4, hands: 0, seated: 0, legDown: 0, pose: onOne(6, 3, 2, 2, [44, 62], REACHING) },
    { name: 'starting down', travel: 1.9, hold: 0.4, effort: 0.8, seated: 0, legDown: 0, pose: nearlyUp(29) },
    { name: 'lowering', travel: 1.5, hold: 0, effort: 1, seated: 0, legDown: 0, pose: RISING },
    { name: 'sitting', travel: 1.6, hold: 0.1, effort: 0.8, legDown: 0, pose: LEANING },
  ],
  contacts: [
    { do: 'feet', of: 'right' },
    { do: 'sit', on: 'seat', by: ['left.buttock', 'right.buttock'], sink: 2.6, also: ['right.thigh.back'], most: 2.4 },
    { do: 'plant', side: 'right', on: 'floor' },
    { do: 'plant', side: 'left', on: 'floor', lifts: true },
    ...onBothSides((side) => ({ do: 'hand', side, on: 'arm rests', grips: true, fingers: [-0.18, 0, 1] })),
  ],
  bears: [
    ...bear('seat', SIDES, ['buttock'], OFF_THE_SEAT),
    ...bear('seat', ['right'], ['thigh'], OFF_THE_SEAT),
    ...bear('floor', ['right'], FLAT_FOOT),
    ...bear('floor', ['left'], FLAT_FOOT, ['foot up', 'leaning', 'sitting', ...OFF_THE_SEAT]),
    ...bear('arm rests', SIDES, ['hand.heel'], ['standing']),
  ],
  works: ['right'],
  view: { yaw: -70, pitch: 8 },
  arrows: [
    { to: 'foot up', at: 'left.ankle', from: [0, 2, 24], way: [0, 12, 0] },
    { to: 'leaning', at: 'head', from: [0, 12, 21], way: [0, -5, 14] },
    { to: 'rising', at: 'head', from: [0, 6, 24], way: [0, 14, 6] },
    { to: 'nearly up', at: 'head', from: [0, 6, 24], way: [0, 16, 0] },
    { to: 'lowering', at: 'right.hip', from: [-14, 18, -19], way: [0, -12, -9] },
    { to: 'sitting', at: 'right.hip', from: [-14, 18, -19], way: [0, -14, -5] },
  ],
  stills: ['foot up', 'leaning', 'standing'],
});

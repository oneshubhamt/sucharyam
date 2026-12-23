import { SIDES } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, FLAT_HAND, bear, onBothSides } from './shared.ts';

const OFF_THE_SEAT = ['rising', 'nearly up', 'standing', 'starting down', 'lowering'] as const;

/** Sit to stand from a high seat: pushing up with the hands on the arm rests, or, harder, with the arms held out in front. */
function sitToStand(withHands: boolean) {
  /** How far forward the arms are, and how bent. */
  const arms = withHands
    ? { seated: [-16, 24], rising: [40, 60], up: [10, 18], out: 7 }
    : { seated: [58, 22], rising: [58, 22], up: [50, 22], out: 28 };
  const hands = (on: number): number => (withHands ? on : 0);
  /** Feet flat: the hip bends as much as the thigh leans back and the pelvis leans forward together. */
  const flatFooted = (knee: number, ankle: number, tilt: number, back: number, [shoulder = 0, elbow = 0]: readonly number[]): PoseSpec => ({
    middle: { 'pelvis.tilt': tilt, 'spine.flex': back, 'neck.flex': -(tilt + back) * 0.55 },
    both: {
      'hip.flex': knee - ankle + tilt,
      'hip.abduct': 3,
      'knee.flex': knee,
      'ankle.flex': ankle,
      'shoulder.flex': shoulder,
      'shoulder.abduct': arms.out,
      'elbow.flex': elbow,
    },
  });
  const leaning = flatFooted(87, 15, 34, 9, arms.seated);
  const rising = flatFooted(54, 20, 38, 8, arms.rising);

  return movement({
    furniture: { is: 'chair', raised: true },
    keys: [
      { name: 'seated', travel: 1.2, hold: 1, effort: 0, hands: hands(1), pose: flatFooted(85, 13, 4, 3, arms.seated) },
      { name: 'leaning', travel: 1.2, hold: 0.25, effort: 0.6, hands: hands(1), pose: leaning },
      { name: 'rising', travel: 1.5, hold: 0, effort: 0.7, hands: hands(0.4), seated: 0, pose: rising },
      { name: 'nearly up', travel: 1.2, hold: 0, effort: 0.6, hands: 0, seated: 0, pose: flatFooted(16, 6, 12, 4, arms.up) },
      { name: 'standing', travel: 0.9, hold: 1.3, effort: 0, hands: 0, seated: 0, pose: { both: { 'hip.abduct': 2, 'shoulder.abduct': 9, 'elbow.flex': 10 } } },
      { name: 'starting down', travel: 0.8, hold: 0, effort: 0.6, hands: 0, seated: 0, pose: flatFooted(16, 6, 13, 4, arms.up) },
      { name: 'lowering', travel: 1.5, hold: 0, effort: 0.7, hands: hands(0.4), seated: 0, pose: rising },
      { name: 'sitting', travel: 1.6, hold: 0.1, effort: 0.6, hands: hands(1), pose: leaning },
    ],
    contacts: [
      { do: 'feet' },
      { do: 'sit', on: 'seat', by: ['left.buttock', 'right.buttock'], sink: 2.6, also: ['left.thigh.back', 'right.thigh.back'], most: 2.8 },
      ...onBothSides((side) => ({ do: 'plant', side, on: 'floor' })),
      ...onBothSides((side) => ({ do: 'hand', side, on: 'arm rests', fingers: [0, 0, 1], swing: -25 })),
    ],
    bears: [
      ...bear('seat', SIDES, ['buttock', 'thigh'], OFF_THE_SEAT),
      ...bear('floor', SIDES, FLAT_FOOT),
      ...(withHands ? bear('arm rests', SIDES, FLAT_HAND, OFF_THE_SEAT) : []),
    ],
    works: SIDES,
    view: { yaw: -82, pitch: 8 },
    arrows: [
      { to: 'leaning', at: 'head', from: [0, 12, 21], way: [0, -5, 14] },
      { to: 'rising', at: 'head', from: [0, 6, 24], way: [0, 14, 6] },
      { to: 'nearly up', at: 'head', from: [0, 6, 24], way: [0, 16, 0] },
    ],
    stills: ['seated', 'leaning', 'standing'],
  });
}

export const SIT_TO_STAND = sitToStand(false);
export const SIT_TO_STAND_WITH_HANDS = sitToStand(true);

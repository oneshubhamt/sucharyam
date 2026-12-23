import { SIDES, type LimbAngle } from '../../source/domain/figure.ts';
import { movement, type PoseSpec } from './movement.ts';
import { FLAT_FOOT, FLAT_HAND, bear, onBothSides } from './shared.ts';

type Arms = Readonly<Partial<Record<LimbAngle, number>>>;
const OFF_THE_SEAT = ['rising', 'nearly up', 'standing', 'starting down', 'lowering'] as const;

/** Arms held out in front. */
const inFront = (shoulder: number): Arms => ({ 'shoulder.flex': shoulder, 'shoulder.abduct': 28, 'elbow.flex': 22 });
/** Feet flat: the hip bends as much as the thigh leans back and the pelvis leans forward together. */
const flatFooted = (knee: number, ankle: number, tilt: number, back: number, arms: Arms): PoseSpec => ({
  middle: { 'pelvis.tilt': tilt, 'spine.flex': back, 'neck.flex': -(tilt + back) * 0.55 },
  both: { 'hip.flex': knee - ankle + tilt, 'hip.abduct': 3, 'knee.flex': knee, 'ankle.flex': ankle, ...arms },
});

/**
 * Sit to stand from a high seat: pushing up with the hands on the arm rests until nearly upright, and reaching
 * back for them before going down; or, harder, with the arms held out in front.
 */
function sitToStand(withHands: boolean) {
  /** About where the hands take the arms: they say only which way the elbows bend. */
  const pushing = { 'shoulder.flex': -10, 'shoulder.abduct': 20, 'elbow.flex': 40 };
  const [arms, up] = withHands ? [pushing, pushing] : [inFront(58), inFront(50)];
  const holding = withHands ? 1 : 0;
  /** The hands come off the arm rests forward, and hang just in front of them. */
  const hanging = withHands ? { 'shoulder.flex': 10, 'elbow.flex': 16 } : { 'elbow.flex': 10 };
  const leaning = flatFooted(87, 15, 34, 9, arms);
  const rising = withHands ? flatFooted(54, 18, 34, 8, arms) : flatFooted(54, 20, 38, 8, arms);
  const nearlyUp = (tilt: number): PoseSpec => (withHands ? flatFooted(32, 12, 28, 6, up) : flatFooted(16, 6, tilt, 4, up));

  return movement({
    furniture: { is: 'chair', raised: true },
    keys: [
      { name: 'seated', travel: 1.2, hold: 1, effort: 0, hands: holding, pose: flatFooted(85, 13, 4, 3, arms) },
      { name: 'leaning', travel: 1.2, hold: 0.25, effort: 0.6, hands: holding, pose: leaning },
      { name: 'rising', travel: 1.5, hold: 0, effort: 0.7, hands: holding, seated: 0, pose: rising },
      { name: 'nearly up', travel: 1.2, hold: 0, effort: 0.6, hands: holding, seated: 0, pose: nearlyUp(12) },
      { name: 'standing', travel: withHands ? 1.3 : 1, hold: 1.3, effort: 0, hands: 0, seated: 0, pose: { both: { 'hip.abduct': 2, 'shoulder.abduct': 9, ...hanging } } },
      { name: 'starting down', travel: withHands ? 1.5 : 1, hold: withHands ? 0.4 : 0, effort: 0.6, hands: holding, seated: 0, pose: nearlyUp(13) },
      { name: 'lowering', travel: 1.5, hold: 0, effort: 0.7, hands: holding, seated: 0, pose: rising },
      { name: 'sitting', travel: 1.6, hold: 0.1, effort: 0.6, hands: holding, pose: leaning },
    ],
    contacts: [
      { do: 'feet' },
      { do: 'sit', on: 'seat', by: ['left.buttock', 'right.buttock'], sink: 2.6, also: ['left.thigh.back', 'right.thigh.back'], most: 2.8 },
      ...onBothSides((side) => ({ do: 'plant', side, on: 'floor' })),
      ...(withHands ? onBothSides((side) => ({ do: 'hand', side, on: 'arm rests', fingers: [0, 0, 1], swing: -60 })) : []),
    ],
    bears: [
      ...bear('seat', SIDES, ['buttock', 'thigh'], OFF_THE_SEAT),
      ...bear('floor', SIDES, FLAT_FOOT),
      ...(withHands ? bear('arm rests', SIDES, FLAT_HAND, ['standing']) : []),
    ],
    works: SIDES,
    view: { yaw: -82, pitch: 8 },
    arrows: [
      { to: 'leaning', at: 'head', from: [0, 12, 21], way: [0, -5, 14] },
      { to: 'rising', at: 'head', from: [0, 6, 24], way: [0, 14, 6] },
      { to: 'nearly up', at: 'head', from: [0, 6, 24], way: [0, 16, 0] },
      { to: 'lowering', at: 'head', from: [0, 22, 28], way: [0, -16, 0] },
      { to: 'sitting', at: 'head', from: [0, 20, 32], way: [0, -14, -6] },
    ],
    stills: ['seated', 'leaning', 'standing'],
  });
}

export const SIT_TO_STAND = sitToStand(false);
export const SIT_TO_STAND_WITH_HANDS = sitToStand(true);

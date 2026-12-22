/**
 * Where each muscle shows on the simple drawing: a soft area on the surface of a limb or the trunk, over
 * the clothes, set by eye from where the muscle lies (PLAN §10). Places and angles are `tube.ts`'s and
 * `flesh.ts`'s: 0 on the outer side, 90 in front, 180 on the inner side, -90 behind. The trunk's are
 * written for the left side and mirrored.
 */

import type { MuscleId } from '../../../domain/muscles.ts';
import type { Area } from './tube.ts';

export type Surface = 'trunk' | 'leg' | 'arm';

export interface MuscleArea {
  readonly on: Surface;
  readonly area: Area;
}

const leg = (...area: Area): MuscleArea => ({ on: 'leg', area });
const trunk = (...area: Area): MuscleArea => ({ on: 'trunk', area });
const arm = (...area: Area): MuscleArea => ({ on: 'arm', area });

export const MUSCLE_AREAS: Readonly<Record<MuscleId, readonly MuscleArea[]>> = {
  'rectus-femoris': [leg([0.1, 82, 92], [0.2, 68, 106], [0.4, 62, 112], [0.62, 66, 110], [0.8, 78, 102], [0.88, 87, 94])],
  'vastus-lateralis': [leg([0.12, 42, 54], [0.22, 14, 64], [0.42, 2, 58], [0.65, 10, 62], [0.82, 32, 70], [0.92, 54, 68])],
  'vastus-medialis': [leg([0.42, 120, 124], [0.56, 115, 142], [0.72, 112, 160], [0.86, 108, 166], [0.94, 112, 152], [0.98, 122, 136])],
  adductors: [leg([0.02, 122, 188], [0.2, 118, 196], [0.4, 126, 190], [0.58, 148, 172])],
  'hamstrings-lateral': [leg([0.14, -84, -68], [0.3, -87, -46], [0.55, -86, -34], [0.78, -74, -30], [0.94, -56, -34])],
  'hamstrings-medial': [leg([0.14, -112, -96], [0.3, -134, -93], [0.55, -146, -94], [0.78, -152, -106], [0.94, -148, -124])],
  gastrocnemius: [
    leg([1.02, -80, -62], [1.12, -87, -36], [1.26, -87, -24], [1.38, -87, -34], [1.47, -80, -56]),
    leg([1.02, -118, -100], [1.12, -144, -93], [1.28, -158, -93], [1.42, -146, -93], [1.52, -124, -100]),
  ],
  soleus: [leg([1.36, -160, -20], [1.5, -150, -30], [1.64, -128, -52], [1.76, -106, -74])],
  'tibialis-anterior': [leg([1.05, 58, 72], [1.15, 42, 80], [1.35, 40, 84], [1.6, 56, 90], [1.78, 74, 92])],
  peroneals: [leg([1.08, 8, 22], [1.25, -6, 30], [1.5, -10, 28], [1.75, -14, 6])],
  'gluteus-maximus': [trunk([-0.52, -80, -50], [-0.3, -86, -28], [0, -87, -18], [0.35, -86, -26], [0.62, -82, -52]), leg([0, -120, -30], [0.1, -108, -40], [0.18, -90, -60])],
  'gluteus-medius': [trunk([0.05, -18, 4], [0.3, -34, 18], [0.6, -46, 20], [0.85, -44, -4])],
  'hip-flexors': [trunk([-0.4, 62, 78], [-0.1, 54, 80], [0.25, 50, 72], [0.5, 50, 58]), leg([0.02, 84, 116], [0.1, 96, 110])],
  'rectus-abdominis': [trunk([-0.1, 80, 88.5], [0.4, 70, 88.5], [1, 64, 88.5], [1.6, 62, 88.5], [2, 62, 88.5], [2.15, 70, 86])],
  obliques: [trunk([0.45, 30, 56], [0.8, 6, 62], [1.3, -8, 58], [1.8, -2, 56], [2.1, 16, 46])],
  'erector-spinae': [trunk([0.3, -89, -78], [0.7, -89, -68], [1.2, -89, -64], [1.8, -89, -70], [2.3, -89, -78])],
  'latissimus-dorsi': [trunk([1, -78, -70], [1.4, -76, -42], [1.8, -76, -14], [2.2, -74, -2], [2.5, -58, 2], [2.62, -36, -6])],
  'trapezius-upper': [trunk([2.66, -88.5, -42], [2.8, -88.5, -34], [2.92, -88.5, -20], [3.02, -88.5, -14], [3.3, -88.5, -34], [3.55, -88.5, -64])],
  'trapezius-lower': [trunk([1.75, -89, -86], [2.1, -89, -76], [2.45, -89, -60], [2.64, -88.5, -46])],
  'pectoralis-major': [trunk([2.12, 66, 84], [2.25, 40, 87], [2.45, 24, 87.5], [2.62, 24, 87], [2.76, 44, 82])],
  'deltoid-front': [arm([-0.08, 40, 108], [0.1, 36, 112], [0.3, 34, 98], [0.44, 28, 58])],
  'deltoid-side': [arm([-0.12, -32, 36], [0.1, -32, 34], [0.3, -26, 32], [0.48, -4, 26])],
  'deltoid-rear': [arm([-0.08, -108, -36], [0.1, -112, -34], [0.3, -92, -28], [0.44, -44, -8])],
  biceps: [arm([0.3, 86, 112], [0.45, 62, 128], [0.65, 56, 134], [0.85, 68, 124], [0.95, 84, 108])],
  triceps: [arm([0.2, -100, -72], [0.35, -128, -46], [0.6, -138, -36], [0.8, -116, -56], [0.92, -98, -78])],
  'forearm-flexors': [arm([1.02, 116, 150], [1.2, 100, 196], [1.45, 104, 190], [1.75, 124, 166])],
  'forearm-extensors': [arm([0.96, 14, 48], [1.15, -36, 66], [1.4, -44, 54], [1.75, -18, 22])],
};

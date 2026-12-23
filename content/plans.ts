/** Every plan written for someone else (PLAN §9), every version, oldest first, so a phone pinned to one keeps working. */

import type { Plan } from '../source/domain/plan.ts';
import { BEFORE_SURGERY } from './plans/before-surgery.ts';

export const PLANS: readonly (readonly Plan[])[] = [[BEFORE_SURGERY]];

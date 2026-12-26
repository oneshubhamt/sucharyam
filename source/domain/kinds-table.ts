/**
 * The table of kinds itself (DATA §1): every kind of record and fact this version stores. The
 * machinery that declares and reads them is in `kinds.ts`.
 *
 * Package 1.2 stored profiles on their own; from 1.9 the person's name is a record like any other, encrypted in
 * their own database. Package S.1 adds the study's three, and S.2a the programme a person is on; S.2b the
 * code of their saved copies and the reminders sent to the calendar. The gym's sets, workouts and body measurements join with packages
 * 1.5–1.6; a person's own slots and plan items with phase 2.
 */

import { COPY_CODE_KIND } from './copy-code.ts';
import { EXERCISE_SESSION } from './exercise-session.ts';
import type { AnyKind } from './kinds.ts';
import { MEASUREMENT } from './measurement.ts';
import { PROFILE } from './profile.ts';
import { PROGRAMME } from './programme.ts';
import { REMINDERS } from './reminders.ts';
import { STUDY_SETUP } from './study-setup.ts';

export const KINDS: readonly AnyKind[] = [PROFILE, STUDY_SETUP, PROGRAMME, EXERCISE_SESSION, MEASUREMENT, COPY_CODE_KIND, REMINDERS];

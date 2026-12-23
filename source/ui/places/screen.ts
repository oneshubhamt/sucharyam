/**
 * What a screen is given, and what it gives back. A screen draws from its view and never writes: it
 * asks the shell to run a command (rule 2), and the shell shows the result, the undo line and any
 * failure. Every screen is registered once (`registry.ts`) and loaded only when first opened.
 */

import type { ProgrammeReading, Saying } from '../../app/programme.ts';
import type { Command } from '../../domain/store.ts';
import type { Language } from '../../domain/choices.ts';
import type { ProfileEntry } from '../../domain/profile.ts';
import type { SettingValues } from '../../domain/settings.ts';
import type { StudyReading } from '../../domain/study-setup.ts';
import type { IsoDay } from '../../domain/time.ts';
import type { ScreenId } from '../kit/routes.ts';
import type { TextKey, WordList } from '../kit/words/words.ts';
import type { Preset } from '../presentations/preset.ts';

/** A setting change shown at once, before the command that saves it has finished ("instant, then true"). */
export type Preview = Partial<SettingValues>;

/** A preview, or one worked out from the settings as shown now, for a change made relative to them (a step up or down). */
export type PreviewFrom = Preview | ((now: SettingValues) => Preview);

export interface ScreenView {
  readonly words: WordList;
  readonly lang: Language;
  readonly preset: Preset;
  readonly settings: SettingValues;
  readonly profile: ProfileEntry;
  readonly study: StudyReading;
  /** The programme they are on, and what they said of it this week. */
  readonly programme: ProgrammeReading;
  /** Whether this copy of the app is for trying out, where a plan nobody has checked can be given (`npm run trial`). */
  readonly trial: boolean;
  /** The day it is for this person (PLAN §9: from 04:00). */
  readonly today: IsoDay;
  /** Whether the person's data may be changed here: a newer version's database is only read. */
  readonly canWrite: boolean;
  /** The address of a screen, for links. */
  readonly href: (screen: ScreenId) => string;
  /** Goes to a screen, as its link would. */
  readonly go: (screen: ScreenId) => void;
  /** Opens the door to the settings, until the person is back on Today. */
  readonly openDoor: () => void;
  /** Runs a command, and says whether it was saved. `label` names it on the undo line; without one the screen has its own way back. */
  readonly act: (label: TextKey | null, command: Command<void>, preview?: PreviewFrom) => Promise<boolean>;
  /** Shows what the person said at once, and saves it behind that. */
  readonly say: (saying: Saying) => void;
  /** Draws this screen again, as another page of itself or with more on it. */
  readonly redraw: () => void;
}

export interface Screen {
  /** Draws the screen into `target`, which is empty. Its first element is its `h1`. */
  render(target: HTMLElement, view: ScreenView): void;
}

/** The stores whose change makes a screen draw itself again (DATA §2): it declares the data it needs. */
export type StoreNeed = 'settings' | 'records' | 'facts';

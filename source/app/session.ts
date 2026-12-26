/**
 * The running app's link to one person's data: it runs commands through the one write path, keeps
 * the last one for undo, keeps light or dark for the next page to open in, and asks for persistent
 * storage at the first real save (DATA §2), which no save waits for. Every error is noted for diagnostics, then passed on.
 */

import type { ProfileEntry } from '../domain/profile.ts';
import { completeSettings, type SettingValues } from '../domain/settings.ts';
import { StorageRefused, type Change, type Command, type DeviceStore, type PersistenceState, type PersonStore, type StoragePort, type Written } from '../domain/store.ts';
import type { StudyReading } from '../domain/study-setup.ts';
import type { IsoDay, TimeZoneId } from '../domain/time.ts';
import { dayOf, nextDayStart } from '../core/day.ts';
import type { CopyCode } from '../domain/copy-code.ts';
import { EDITION } from '../domain/edition.ts';
import type { Ring } from '../domain/reminders.ts';
import type { ErrorLog } from './diagnostics.ts';
import { keepCopyCode, makeCopy, makeExport, readable, readCopyCode, type MadeExport, type MadeFile } from './files.ts';
import { readProgramme, type ProgrammeReading } from './programme.ts';
import { readReminders } from './reminders.ts';
import { readStudy } from './study.ts';
import { revertCommand, UndoKeeper } from './undo.ts';

export interface SessionParts {
  readonly storage: StoragePort;
  readonly device: DeviceStore;
  readonly person: PersonStore;
  readonly profile: ProfileEntry;
  readonly now: () => Temporal.Instant;
  readonly errors: ErrorLog;
}

export class Session {
  readonly undo = new UndoKeeper();
  private readonly parts: SessionParts;
  private persistenceState: PersistenceState = 'not-asked';
  private asked = false;
  /** Resolves once the browser has answered whether it keeps the data. Firefox asks the person, who may never answer. */
  readonly answered: Promise<void>;
  private tellAnswered: () => void = () => undefined;
  private readonly writing = new Set<Promise<unknown>>();

  constructor(parts: SessionParts) {
    this.parts = parts;
    this.answered = new Promise((resolve) => {
      this.tellAnswered = resolve;
    });
  }

  get persistence(): PersistenceState {
    return this.persistenceState;
  }

  /** Runs a command; what it changed can be undone for a few seconds, under `label`, if it has one. */
  async run<R>(label: string | null, command: Command<R>): Promise<Written<R>> {
    const written = await this.write(command);
    // Without a label its own screen has the way back, and an offer to undo what came before would reach past it.
    if (label !== null) this.undo.remember(label, written.changes, this.parts.now());
    else if (written.changes.length > 0) this.undo.forget();
    return written;
  }

  /**
   * Undoes the last command, if its offer still stands. Says whether anything was undone. If it could not be written
   * (a full disk), the offer stands again; if it was refused, as when the entry has changed since, it is over.
   */
  async undoLast(): Promise<boolean> {
    const taken = this.undo.take(this.parts.now());
    if (taken === null) return false;
    try {
      await this.write(revertCommand(taken.changes));
    } catch (error) {
      if (!(error instanceof StorageRefused)) this.undo.giveBack(taken, this.parts.now());
      throw error;
    }
    return true;
  }

  /** Whether the person's database may be written: one a newer version laid out is only read. */
  get canWrite(): boolean {
    return this.parts.person.access === 'read-write';
  }

  /** The person's settings as stored now, or `null` if any is missing or held: nothing is guessed. */
  async settings(): Promise<SettingValues | null> {
    const snapshot = await this.parts.person.read((tx) => tx.settings());
    return completeSettings(snapshot.entries);
  }

  /** The study setup as stored now, if there is one. */
  async study(): Promise<StudyReading> {
    return this.parts.person.read(readStudy);
  }

  /** The reminders the phone's calendar was given. */
  async reminders(): Promise<readonly Ring[]> {
    return this.parts.person.read(readReminders);
  }

  /** The code of this person's saved copies, or null until the first is made. */
  async copyCode(): Promise<CopyCode | null> {
    return readCopyCode(this.parts.person);
  }

  /** A saved copy of everything, and the code that opens it, made with the first. */
  async makeCopy(day: IsoDay): Promise<MadeFile & { readonly code: CopyCode }> {
    const { storage, person, now } = this.parts;
    await readable(person);
    const { result: code } = await this.write(keepCopyCode(storage.files.newCode()));
    return { ...(await makeCopy(storage, person, code, now(), day)), code };
  }

  /** The study's file, for its researcher alone. */
  async makeExport(day: IsoDay): Promise<MadeExport> {
    await this.settled();
    const { storage, person, now } = this.parts;
    return makeExport(storage, person, EDITION.studyKeys, now(), day);
  }

  /** The programme and this week's answers, as stored now. */
  async programme(today: IsoDay): Promise<ProgrammeReading> {
    return this.parts.person.read(async (tx) => readProgramme(tx, today));
  }

  /** The day it is now in `timeZone` (PLAN §9). */
  today(timeZone: TimeZoneId): IsoDay {
    return dayOf(this.parts.now(), timeZone);
  }

  /** How many milliseconds until the next day starts in `timeZone`. */
  untilNextDay(timeZone: TimeZoneId): number {
    const now = this.parts.now();
    return nextDayStart(now, timeZone).epochMilliseconds - now.epochMilliseconds;
  }

  /** Resolves once no write is under way, those begun while it waits included. A failed write counts as ended. */
  async settled(): Promise<void> {
    while (this.writing.size > 0) await Promise.allSettled(this.writing);
  }

  private async write<R>(command: Command<R>): Promise<Written<R>> {
    const work = this.writeNow(command);
    this.writing.add(work);
    try {
      return await work;
    } finally {
      this.writing.delete(work);
    }
  }

  private async writeNow<R>(command: Command<R>): Promise<Written<R>> {
    let written: Written<R>;
    try {
      written = await this.parts.person.write(command);
    } catch (error) {
      this.parts.errors.record(command.name, error, this.parts.now());
      throw error;
    }
    if (written.changes.length > 0) {
      try {
        await this.afterSaving(written.changes);
      } catch (error) {
        // What the command wrote is safe, so it did not fail.
        this.parts.errors.record('after saving', error, this.parts.now());
      }
    }
    return written;
  }

  private async afterSaving(changes: readonly Change[]): Promise<void> {
    if (changes.some((change) => change.store === 'settings')) {
      const theme = await this.parts.person.read((tx) => tx.setting('theme'));
      if (theme !== null) this.parts.storage.keepStartupTheme(theme.value);
    }
    // The word above is quick; this may wait on the person, so the save does not wait for it.
    if (this.asked) return;
    this.asked = true;
    this.askToKeep().catch((error: unknown) => {
      this.parts.errors.record('ask to keep the data', error, this.parts.now());
    });
  }

  private async askToKeep(): Promise<void> {
    this.persistenceState = await this.parts.device.ensurePersistence();
    this.tellAnswered();
  }
}

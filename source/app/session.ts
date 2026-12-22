/**
 * The running app's link to one person's data: it runs commands through the one write path, keeps
 * the last one for undo, repairs the startup mirror when a setting changes, and asks for persistent
 * storage at the first real save (DATA §2). Every error is noted for diagnostics, then passed on.
 */

import type { ProfileEntry } from '../domain/profile.ts';
import { completeSettings, type SettingValues } from '../domain/settings.ts';
import type { Command, MirrorRepair, PersistenceState, PersonStore, StoragePort, Written } from '../domain/store.ts';
import type { StudyReading } from '../domain/study-setup.ts';
import { instantText, type IsoDay, type TimeZoneId } from '../domain/time.ts';
import { dayOf, nextDayStart } from '../core/day.ts';
import type { ErrorLog } from './diagnostics.ts';
import { mirrorFrom } from './mirror.ts';
import { readStudy } from './study.ts';
import { revertCommand, UndoKeeper } from './undo.ts';

export interface SessionParts {
  readonly storage: StoragePort;
  readonly person: PersonStore;
  readonly profile: ProfileEntry;
  readonly now: () => Temporal.Instant;
  readonly errors: ErrorLog;
}

export class Session {
  readonly undo = new UndoKeeper();
  private readonly parts: SessionParts;
  private persistenceState: PersistenceState = 'not-asked';
  private readonly writing = new Set<Promise<unknown>>();

  constructor(parts: SessionParts) {
    this.parts = parts;
  }

  get persistence(): PersistenceState {
    return this.persistenceState;
  }

  /** Runs a command; what it changed can be undone for a few seconds, under `label`. */
  async run<R>(label: string, command: Command<R>): Promise<Written<R>> {
    const written = await this.write(command);
    this.undo.remember(label, written.changes, this.parts.now());
    return written;
  }

  /** Undoes the last command, if its offer still stands. Says whether anything was undone. */
  async undoLast(): Promise<boolean> {
    const changes = this.undo.take(this.parts.now());
    if (changes === null) return false;
    await this.write(revertCommand(changes));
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

  /** The day it is now in `timeZone` (PLAN §9). */
  today(timeZone: TimeZoneId): IsoDay {
    return dayOf(this.parts.now(), timeZone);
  }

  /** How many milliseconds until the next day starts in `timeZone`. */
  untilNextDay(timeZone: TimeZoneId): number {
    const now = this.parts.now();
    return nextDayStart(now, timeZone).epochMilliseconds - now.epochMilliseconds;
  }

  /** Writes the mirror from the person's settings as stored; `null` if they cannot say what it holds. */
  async repairMirror(): Promise<MirrorRepair | null> {
    const settings = await this.settings();
    return settings === null ? null : this.parts.storage.repairMirror(mirrorFrom(settings, this.parts.profile.id));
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
    if (written.changes.length === 0) return written;
    if (written.changes.some((change) => change.store === 'settings')) await this.repairMirror();
    if (this.persistenceState === 'not-asked') {
      this.persistenceState = await this.parts.storage.ensurePersistence(instantText(this.parts.now()));
    }
    return written;
  }
}

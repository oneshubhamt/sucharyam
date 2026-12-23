/**
 * Making a profile (PLAN §5): its random id, its own database created whole with its key, name and
 * settings, then its line in the device's list, made active, and the mirror written from the truth. The
 * database comes first: if adding the line fails, an unlisted database is left, which the device list does
 * not show and nothing reads; never a listed person with no database.
 *
 * The name is kept only in the person's own database (SECURITY §3), so it is read from there.
 */

import { clampScale } from '../core/first-paint.ts';
import type { Language, PresentationId, Theme } from '../domain/choices.ts';
import { latestOf } from '../domain/envelope.ts';
import { PROFILE, type ProfileEntry } from '../domain/profile.ts';
import { makeProfileId } from '../domain/profile-id.ts';
import type { SettingValues } from '../domain/settings.ts';
import type { DeviceStore, MirrorRepair, PersonStore, ReadTx, StoragePort } from '../domain/store.ts';
import { instantText, type TimeZoneId } from '../domain/time.ts';
import { mirrorFrom } from './mirror.ts';

export interface NewProfile {
  readonly name: string;
  readonly lang: Language;
  readonly presentation: PresentationId;
  /** The device's time zone, which the day runs in (PLAN §9). */
  readonly timeZone: TimeZoneId;
  readonly theme?: Theme;
  readonly scale?: number;
}

export interface MadeProfile {
  readonly profile: ProfileEntry;
  readonly person: PersonStore;
  readonly mirror: MirrorRepair;
}

/** The person's name as stored: `null` if there is none that can be read, and `held` if there is one that cannot. */
export async function readName(tx: ReadTx): Promise<{ readonly name: string | null; readonly held: boolean }> {
  const { entries, held } = await tx.list(PROFILE);
  return { name: latestOf(entries)?.name ?? null, held: held > 0 };
}

export async function createProfile(
  storage: StoragePort,
  device: DeviceStore,
  input: NewProfile,
  made: Temporal.Instant,
  random: (bytes: number) => string,
): Promise<MadeProfile> {
  const id = makeProfileId(random(16));
  const settings: SettingValues = {
    theme: input.theme ?? 'auto',
    lang: input.lang,
    scale: clampScale(input.scale ?? 1),
    presentation: input.presentation,
    timeZone: input.timeZone,
  };
  const person = await storage.createPerson(id, device.device, { name: input.name, settings, at: instantText(made) });
  await device.addProfile(id, true);
  return { profile: { id, name: input.name }, person, mirror: storage.repairMirror(mirrorFrom(settings, id)) };
}

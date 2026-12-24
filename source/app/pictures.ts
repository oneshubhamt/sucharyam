/**
 * The moving pictures of a person's programme, put on their phone before they are first asked for (owner, 24 Dec
 * 2026): only that person's figure and those exercises are downloaded, while the phone is still being set up on a
 * network, and they then show without one. The service worker keeps each file as it is fetched (BUILD §2); this
 * fetches them, looks that they are really there, and tries again whenever the network or the person comes back.
 */

/** The parts of the browser this uses, so a test can stand in for them. */
export interface PicturesParts {
  /** Whether a file is kept on the phone. */
  readonly held: (address: string) => Promise<boolean>;
  /** Resolves once the service worker sees what the page fetches. */
  readonly inCharge: () => Promise<void>;
  /** Fetches a file to its end. */
  readonly fetch: (address: string) => Promise<void>;
  /** Resolves when it is worth trying again. */
  readonly anotherChance: () => Promise<void>;
}

/** How far it is with one programme's pictures. */
export interface Saving {
  /** Whether all of them are on the phone. */
  readonly saved: boolean;
  readonly whenSaved: Promise<void>;
}

export class Pictures {
  private readonly parts: PicturesParts;
  private last: { readonly wanted: string; readonly saving: Saving } | null = null;

  constructor(parts: PicturesParts) {
    this.parts = parts;
  }

  /** Sees to it that these files get onto the phone, and says how far that is. Asked again for the same ones, it goes on as it was. */
  save(addresses: readonly string[]): Saving {
    const wanted = addresses.join('\n');
    if (this.last?.wanted === wanted) return this.last.saving;
    let saved = false;
    const saving: Saving = {
      get saved() {
        return saved;
      },
      whenSaved: this.untilHeld(addresses, () => this.last?.saving === saving).then((held) => {
        saved = held;
        // Other pictures are wanted by now: whoever waited for these waits no longer for anything.
        return held ? undefined : new Promise<void>(() => undefined);
      }),
    };
    this.last = { wanted, saving };
    return saving;
  }

  /** Whether they all got there, rather than being given up for others. */
  private async untilHeld(addresses: readonly string[], stillWanted: () => boolean): Promise<boolean> {
    let missing = await this.missing(addresses);
    while (missing.length > 0) {
      await this.parts.inCharge();
      if (!stillWanted()) return false;
      await Promise.allSettled(missing.map(this.parts.fetch));
      missing = await this.missing(missing);
      if (missing.length > 0) await this.parts.anotherChance();
    }
    return true;
  }

  private async missing(addresses: readonly string[]): Promise<readonly string[]> {
    const held = await Promise.all(addresses.map(this.parts.held));
    return addresses.filter((_, index) => held[index] !== true);
  }
}

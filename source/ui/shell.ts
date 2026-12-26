/**
 * The app shell for a person whose settings were read (PLAN §5): the tab bar the presentation names (none
 * in Simple, where the For family door at the very bottom leads to settings), the screen the address
 * names, plain lines for what start-up found and for a new version, and the undo line at the foot of the screen.
 *
 * - **Routing:** the address names a screen (`kit/routes.ts`). A tap on a tab marks it at once, then the
 *   screen's code is fetched (the first time) and drawn: "instant, then true". A slower load that a later
 *   tap overtook is dropped. After a move, focus goes to the new screen's heading.
 * - **Writing:** a screen asks `act` to run a command. A setting is shown at once, saved behind it, and
 *   then the page is set again from what was stored, so a refused or failed save never stays on screen.
 *   While changes come faster than they are saved, the page waits for the last before it is set again.
 *   What a person says of their day is shown and saved the same way. A page drawn on an earlier day writes nothing:
 *   it is drawn again first.
 * - **Another page under the finger:** where the screen becomes another, whatever the reason, it starts from its
 *   top and its heading. In Simple, taps are then passed over for a moment, so that the second of a double tap, or
 *   one meant for what was there, answers nothing that has just come.
 * - **The door:** where settings sit behind the For family door, they open only through its page, and the
 *   door closes again on Today, so the browser's back never leads a patient into them (package S.1).
 * - **Following:** when the settings change (here or in another tab), the look, the tab bar and the
 *   screen are drawn again from the stored settings; a screen the new presentation lacks goes home.
 * - **The day:** a new day is shown when it starts, at 04:00, even if the app has been open all night.
 */

import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { paintFromSettings } from '../core/first-paint.ts';
import { RULES } from '../core/rules.ts';
import { NO_PROGRAMME, type ProgrammeReading } from '../app/programme.ts';
import type { BringBack } from '../app/bring-back.ts';
import { fileOf } from '../app/files.ts';
import { NO_STUDY } from '../app/study.ts';
import type { Session } from '../app/session.ts';
import type { StartNotice } from '../app/start-up.ts';
import type { Updates } from '../app/updates.ts';
import type { ProfileEntry } from '../domain/profile.ts';
import type { Ring } from '../domain/reminders.ts';
import type { SettingValues } from '../domain/settings.ts';
import { StorageRefused, type Command } from '../domain/store.ts';
import type { StudyReading } from '../domain/study-setup.ts';
import type { IsoDay } from '../domain/time.ts';
import { button, el, focusHeading } from './kit/dom.ts';
import { applyFirstPaint } from './kit/first-paint.ts';
import { icon } from './kit/icons.ts';
import { line } from './kit/surfaces.ts';
import { applyThemeColour } from './kit/theme-colour.ts';
import { hashOf, hasDoor, isBehindDoor, resolve, tabFor, type ScreenId } from './kit/routes.ts';
import { wordsFor, type TextKey, type WordList } from './kit/words/words.ts';
import { labelOf, needsOf, SCREENS } from './places/registry.ts';
import type { Preview, ScreenView, StoreNeed } from './places/screen.ts';
import type { Preset } from './presentations/preset.ts';
import { presetFor } from './presentations/presets.ts';
import { updateLine } from './update-line.ts';

export interface ShellParts {
  /** The page's root element, which carries the look. */
  readonly page: HTMLElement;
  readonly container: HTMLElement;
  readonly session: Session;
  readonly profile: ProfileEntry;
  readonly notices: readonly StartNotice[];
  /** Says when a new version is ready, and moves to it when asked. */
  readonly updates: Updates;
  /** Bringing back a saved copy in this person's place. */
  readonly bringBack: BringBack;
  readonly report: (where: string, error: unknown) => void;
}

/** Lines at the top of the screen, each shown while what it says holds, until closed. */
type NoticeKey = 'notice.read-only' | 'notice.device-read-only' | 'notice.behind' | 'notice.persistence';

const START_NOTICES: { readonly [K in StartNotice]: NoticeKey | null } = {
  'read-only': 'notice.read-only',
  'device-read-only': 'notice.device-read-only',
  behind: 'notice.behind',
  // These two stop start-up before the shell is made (`root.ts`).
  'settings-held': null,
  'settings-incomplete': null,
};

export class AppShell {
  private readonly parts: ShellParts;
  private settings: SettingValues;
  /** As last read from the database; what is shown may be ahead of it while a change is being saved. */
  private stored: { readonly settings: SettingValues; readonly programme: ProgrammeReading };
  /** Raised by every reading of what is stored; an older one that ends late is not drawn. */
  private reading = 0;
  private study: StudyReading = NO_STUDY;
  private programme: ProgrammeReading = NO_PROGRAMME;
  private reminders: readonly Ring[] = [];
  /** The day last drawn: once a later one starts, the screen is drawn again. */
  private today: IsoDay;
  private dayTimer: ReturnType<typeof setTimeout> | undefined;
  /** Whether the door to the settings has been opened since the person was last on Today. */
  private doorOpen = false;
  private screen: ScreenId | null = null;
  /** The heading last drawn, and its language: another one in the same language is another page. */
  private drawn: { readonly heading: string | null; readonly lang: string } | null = null;
  private passing: ReturnType<typeof setTimeout> | undefined;
  /** Raised by every move; a screen loaded for an older one is not drawn. */
  private generation = 0;
  private readonly closed = new Set<NoticeKey>();
  private updateClosed = false;
  private undoLabel: TextKey | null = null;
  private undoTimer: ReturnType<typeof setTimeout> | undefined;
  private problem: TextKey | null = null;
  /** How many changes are still being saved, and the undo label of the last of them that wrote anything. */
  private saving = 0;
  private wrote: TextKey | null = null;
  /** Resolves once nothing is pressed: a control drawn anew under a finger or a held key, or covered by the undo line, would lose its tap. */
  private released: Promise<void> = Promise.resolve();
  /** The id of the control last focused, tapped or clicked. */
  private used: string | null = null;

  private readonly noticesArea = el('div', { class: 'notices' });
  private readonly main = el('main', { id: 'screen' });
  private readonly door = el('p', { class: 'family-door' });
  private readonly foot = el('div', { class: 'foot', role: 'status', 'aria-live': 'polite' });
  private readonly tabs = el('nav', { class: 'tabs' });

  constructor(parts: ShellParts, settings: SettingValues) {
    this.parts = parts;
    this.settings = settings;
    this.stored = { settings, programme: NO_PROGRAMME };
    this.today = parts.session.today(settings.timeZone);
  }

  private get preset(): Preset {
    return presetFor(this.settings.presentation, this.study);
  }

  private get words(): WordList {
    return wordsFor(this.settings.lang);
  }

  /** Draws the shell and the screen the address names, and follows the address from then on. */
  async start(): Promise<void> {
    const { session } = this.parts;
    [this.study, this.programme, this.reminders] = await Promise.all([session.study(), session.programme(this.today), session.reminders()]);
    this.stored = { settings: this.settings, programme: this.programme };
    this.parts.container.replaceChildren(this.noticesArea, this.main, this.door, this.foot, this.tabs);
    this.applyLook();
    this.drawChrome();
    window.addEventListener('hashchange', () => {
      this.route(true).catch((error: unknown) => {
        this.parts.report('route', error);
      });
    });
    // A timer sleeps with the phone, so the day is looked at again on coming back to the app.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.watchDay();
    });
    this.watchDay();
    this.watchPresses();
    this.parts.session.answered
      .then(async () => this.untilReleased())
      .then(
        () => {
          this.drawNotices();
        },
        (error: unknown) => {
          this.parts.report('notices', error);
        },
      );
    await this.route(false);
  }

  /** Draws a new day if one has started, and waits for the next. */
  private watchDay(): void {
    const { session, report } = this.parts;
    const { timeZone } = this.settings;
    if (session.today(timeZone) !== this.today) {
      this.follow().catch((error: unknown) => {
        report('a new day', error);
      });
    }
    clearTimeout(this.dayTimer);
    this.dayTimer = setTimeout(() => {
      this.watchDay();
    }, session.untilNextDay(timeZone));
  }

  /** Waits until nothing is pressed. A press that begins while an earlier one is being waited for is waited for too. */
  private async untilReleased(): Promise<void> {
    for (let press: Promise<void> | null = null; press !== this.released; ) {
      press = this.released;
      await press;
    }
  }

  private watchPresses(): void {
    // Safari gives a button no focus when it is tapped, so what was last used is remembered here.
    const use = (event: Event): void => {
      this.used = event.target instanceof Element ? (event.target.closest('[id]')?.id ?? null) : null;
    };
    for (const using of ['focusin', 'click']) this.parts.container.addEventListener(using, use, true);
    let release: (() => void) | null = null;
    let lifted: ReturnType<typeof setTimeout> | undefined;
    const begin = (): void => {
      clearTimeout(lifted);
      if (release !== null) return;
      this.released = new Promise((done) => {
        release = done;
      });
    };
    this.parts.container.addEventListener('pointerdown', (event) => {
      if (event.isPrimary && event.button === 0) begin();
    });
    // Space acts when it is let go, as a finger does; Enter acts at once.
    this.parts.container.addEventListener('keydown', (event) => {
      if (event.key === ' ') begin();
    });
    const end = (): void => {
      const done = release;
      release = null;
      clearTimeout(lifted);
      // What waited goes after whatever the press itself does.
      if (done !== null) setTimeout(done);
    };
    // The tap comes after the finger or key lifts: on a busy phone long enough after for something to be drawn between them.
    const lift = (): void => {
      clearTimeout(lifted);
      lifted = setTimeout(end, PRODUCTION_LIMITS.tapAfterLiftMs);
    };
    window.addEventListener('pointerup', lift);
    window.addEventListener('keyup', (event) => {
      if (event.key === ' ') lift();
    });
    // A press may end without a tap: a menu opened, or the browser took the gesture over to scroll.
    for (const ending of ['pointercancel', 'contextmenu', 'blur']) window.addEventListener(ending, end);
    window.addEventListener('click', end, true);
  }

  /** Reads the settings, the study setup, the programme and its reminders again, as stored, and draws everything from them. */
  async follow(): Promise<void> {
    this.reading += 1;
    const { reading } = this;
    const { session } = this.parts;
    const today = session.today(this.settings.timeZone);
    const [settings, study, programme, reminders] = await Promise.all([session.settings(), session.study(), session.programme(today), session.reminders()]);
    await this.untilReleased();
    // While a change is being saved, what is stored is older than what is shown; its own save follows it here.
    if (settings === null || this.saving > 0 || reading !== this.reading) return;
    this.stored = { settings, programme };
    this.settings = settings;
    this.study = study;
    this.programme = programme;
    this.reminders = reminders;
    this.today = today;
    this.applyLook();
    this.drawChrome();
    await this.route(false);
  }

  /** A new version is ready: says so in one line, even if the line for an earlier one was closed. */
  async offerUpdate(): Promise<void> {
    await this.untilReleased();
    this.updateClosed = false;
    this.drawNotices();
  }

  /** Whether a change to `stores` (from another tab) touches what the current screen needs. */
  needsAny(stores: readonly string[]): boolean {
    if (this.screen === null) return false;
    const needs: readonly StoreNeed[] = needsOf(this.screen, this.preset.today);
    return needs.some((need) => stores.includes(need));
  }

  private applyLook(): void {
    applyFirstPaint(this.parts.page, paintFromSettings(this.settings, this.parts.profile.id));
    applyThemeColour(this.settings.theme);
  }

  // ── Routing ────────────────────────────────────────────────────────────────────────────────

  private async route(moved: boolean): Promise<void> {
    // Someone already on a screen that the door now guards (they just moved to Simple) stays there.
    const resolved = resolve(window.location.hash, this.preset, this.doorOpen || isBehindDoor(this.screen));
    if (this.doorOpen && resolved.screen === 'today') this.closeDoor();
    if (resolved.replace) window.history.replaceState(window.history.state, '', hashOf(resolved.screen));
    this.screen = resolved.screen;
    this.markTab();
    this.drawNotices();
    this.drawDoor();
    await this.drawScreen(moved);
  }

  /** The door closes on Today, and takes the undo line with it: what was changed behind it is not the patient's to undo. */
  private closeDoor(): void {
    this.doorOpen = false;
    this.problem = null;
    this.dropUndo();
  }

  /** Takes the undo line away at once. */
  private dropUndo(): void {
    clearTimeout(this.undoTimer);
    this.undoLabel = null;
    this.drawFoot();
  }

  private async drawScreen(moved: boolean): Promise<void> {
    const screen = this.screen;
    if (screen === null) return;
    this.generation += 1;
    const generation = this.generation;
    const loaded = await SCREENS[screen].load();
    await this.untilReleased();
    if (generation !== this.generation) return;

    const focused = this.main.contains(document.activeElement) ? document.activeElement : null;
    this.main.replaceChildren();
    this.main.dataset['screen'] = screen;
    loaded.render(this.main, this.view());
    document.title = `${this.words[labelOf(screen, this.preset)]} · ${this.words['app.name']}`;
    const before = this.drawn;
    this.drawn = { heading: this.main.querySelector('h1')?.textContent ?? null, lang: this.settings.lang };
    if (moved || (before?.lang === this.drawn.lang && before.heading !== this.drawn.heading)) {
      window.scrollTo(0, 0);
      focusHeading(this.main);
      if (hasDoor(this.preset)) this.passOverTaps();
    } else if (focused !== null) {
      const again = focused.id === '' ? null : document.getElementById(focused.id);
      if (again === null) focusHeading(this.main);
      // Drawn again, not moved: the page stays where the person left it (Safari would centre the control).
      else again.focus({ preventScroll: true });
    }
  }

  /** Draws the screen again; `after` runs once it is there. */
  private redraw(after?: () => void): void {
    this.drawScreen(false).then(after, (error: unknown) => {
      this.parts.report('redraw', error);
    });
  }

  private passOverTaps(): void {
    this.main.classList.add('settling');
    clearTimeout(this.passing);
    this.passing = setTimeout(() => {
      this.main.classList.remove('settling');
    }, RULES.settleSeconds * 1000);
  }

  private view(): ScreenView {
    return {
      words: this.words,
      lang: this.settings.lang,
      preset: this.preset,
      settings: this.settings,
      profile: this.parts.profile,
      study: this.study,
      programme: this.programme,
      reminders: this.reminders,
      files: {
        copyCode: async () => this.parts.session.copyCode(),
        makeCopy: async () => this.parts.session.makeCopy(this.today),
        makeExport: async () => this.parts.session.makeExport(this.today),
        bringBack: this.parts.bringBack,
      },
      today: this.today,
      canWrite: this.parts.session.canWrite,
      href: hashOf,
      go: (screen) => {
        window.location.hash = hashOf(screen);
      },
      openDoor: () => {
        this.doorOpen = true;
        window.location.hash = hashOf('settings');
      },
      act: async (label, command, preview) =>
        this.tryTo(label, command, () => {
          if (preview !== undefined) this.show(typeof preview === 'function' ? preview(this.settings) : preview);
        }),
      say: (saying) => {
        void this.tryTo(null, saying, () => {
          this.programme = saying.shown(this.programme);
          this.redraw();
        });
      },
      report: this.parts.report,
      redraw: () => {
        this.redraw();
      },
    };
  }

  // ── Writing ────────────────────────────────────────────────────────────────────────────────

  private async tryTo(label: TextKey | null, command: Command<void>, show: () => void): Promise<boolean> {
    try {
      return await this.act(label, command, show);
    } catch (error) {
      this.parts.report(command.name, error);
      return false;
    }
  }

  /** Shows a change, then saves it and draws what is stored. Says whether it was saved. */
  private async act(label: TextKey | null, command: Command<void>, show: () => void): Promise<boolean> {
    if (this.parts.session.today(this.settings.timeZone) !== this.today) {
      // Tapped on yesterday's page, before the new day was drawn: it would be written down for the wrong day.
      await this.follow();
      return false;
    }
    if (this.saving === 0) {
      this.problem = null;
      this.wrote = null;
    }
    this.saving += 1;
    show();
    if (label === null) this.dropUndo();
    let saved = true;
    try {
      const written = await this.parts.session.run(label, command);
      if (written.changes.length > 0) this.wrote = label;
    } catch (error) {
      this.parts.report(command.name, error);
      this.problem = 'save.failed';
      saved = false;
    } finally {
      this.saving -= 1;
    }
    if (this.saving > 0) return saved;
    await this.settle();
    await this.untilReleased();
    if (this.wrote === null) this.drawFoot();
    else this.offerUndo(this.wrote);
    return saved;
  }

  /** Draws what is stored, after a write. If that cannot be read, a change that was not saved is still taken off the screen. */
  private async settle(): Promise<void> {
    try {
      await this.follow();
    } catch (error) {
      this.parts.report('follow', error);
      if (this.problem === null) return;
      ({ settings: this.settings, programme: this.programme } = this.stored);
      this.applyLook();
      this.drawChrome();
      await this.route(false);
    }
  }

  /** Shows a change before it is saved. The control that made it stays where it was, under the finger, as sizes change. */
  private show(preview: Preview): void {
    const id = this.used;
    const place = (): number | null => {
      const control = id === null ? null : document.getElementById(id);
      return control !== null && this.main.contains(control) ? control.getBoundingClientRect().top : null;
    };
    const before = place();
    const steady = (): void => {
      const after = place();
      if (before !== null && after !== null) window.scrollBy(0, after - before);
    };
    this.settings = { ...this.settings, ...preview };
    this.applyLook();
    this.drawChrome();
    this.markTab();
    steady();
    this.redraw(steady);
  }

  private offerUndo(label: TextKey): void {
    this.undoLabel = label;
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => {
      this.endUndo(label).catch((error: unknown) => {
        this.parts.report('undo', error);
      });
    }, RULES.undoSeconds * 1000);
    this.drawFoot();
  }

  /** Takes the undo line away when its time is up, but not from under a finger already on it. */
  private async endUndo(label: TextKey): Promise<void> {
    const timer = this.undoTimer;
    await this.untilReleased();
    // Pressed, or offered again for a later change, while it waited.
    if (this.undoTimer !== timer || this.undoLabel !== label) return;
    this.undoLabel = null;
    this.drawFoot();
  }

  private async undo(): Promise<void> {
    const label = this.undoLabel;
    let again = false;
    clearTimeout(this.undoTimer);
    this.undoLabel = null;
    this.problem = null;
    // The line answers at once; the undo is written behind it.
    this.drawFoot();
    focusHeading(this.main);
    try {
      if (!(await this.parts.session.undoLast())) this.problem = 'undo.failed';
    } catch (error) {
      this.parts.report('undo', error);
      // Refused: something newer stands in its way. Otherwise it could not be written, and can be tried again.
      again = !(error instanceof StorageRefused);
      this.problem = again ? 'save.failed' : 'undo.failed';
    }
    await this.settle();
    if (again && label !== null) this.offerUndo(label);
    else this.drawFoot();
  }

  // ── The parts around the screen ────────────────────────────────────────────────────────────

  private drawChrome(): void {
    this.drawNotices();
    this.drawTabs();
    this.drawDoor();
    this.drawFoot();
  }

  private drawNotices(): void {
    const words = this.words;
    const showing: NoticeKey[] = [];
    for (const notice of this.parts.notices) {
      const key = START_NOTICES[notice];
      if (key !== null) showing.push(key);
    }
    // It says what whoever keeps the phone should know, not the person whose day it is: behind the door, where there is one.
    if (this.parts.session.persistence === 'refused' && (!hasDoor(this.preset) || isBehindDoor(this.screen))) showing.push('notice.persistence');
    const update = this.updateClosed
      ? null
      : updateLine(words, this.parts.updates, this.parts.report, {
          onPress: () => {
            this.drawNotices();
            focusHeading(this.main);
          },
          onClose: () => {
            this.updateClosed = true;
            this.drawNotices();
            focusHeading(this.main);
          },
        });
    const drawn = el('div', {}, [
      ...(update === null ? [] : [update]),
      ...showing
        .filter((key) => !this.closed.has(key))
        .map((key) => {
          const shown = line(words[key], key === 'notice.persistence' ? 'info' : 'caution', {
            label: words['notice.close'],
            onClose: () => {
              this.closed.add(key);
              this.drawNotices();
              focusHeading(this.main);
            },
          }, key === 'notice.persistence' ? this.keepingSafe() : undefined);
          shown.dataset['notice'] = key;
          return shown;
        }),
    ]);
    // Lines already there are left alone: drawing them anew above what is being read moves the page in Safari.
    if (drawn.innerHTML !== this.noticesArea.innerHTML) this.noticesArea.replaceChildren(...drawn.childNodes);
  }

  /** What can be done about data that the browser may clear: a file, made on the screen it leads to. */
  private keepingSafe(): { readonly label: string; readonly id: string; readonly onAct: () => void } | undefined {
    const file = fileOf(this.study);
    if (file === null || this.screen === 'files') return undefined;
    return {
      label: this.words[file === 'study' ? 'files.make' : 'copy.save'],
      id: 'keep-safe',
      onAct: () => {
        window.location.hash = hashOf('files');
      },
    };
  }

  private drawTabs(): void {
    const { places } = this.preset;
    const words = this.words;
    this.parts.container.classList.toggle('with-tabs', places.length > 0);
    this.tabs.hidden = places.length === 0;
    this.tabs.setAttribute('aria-label', words['place.tabs']);
    this.tabs.replaceChildren(
      ...places.map((place) =>
        el('a', { href: hashOf(place), id: `tab-${place}`, 'data-place': place }, [
          icon(SCREENS[place].icon),
          el('span', {}, [words[labelOf(place, this.preset)]]),
        ]),
      ),
    );
    this.markTab();
  }

  /** Marks the current screen's tab at once, before its screen is drawn. */
  private markTab(): void {
    const current = this.screen === null ? null : tabFor(this.screen, this.preset);
    for (const link of this.tabs.querySelectorAll('a')) {
      if (link.dataset['place'] === current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }

  /** Where there is no tab bar, the For family door at the foot of the day leads to settings (PLAN §5). */
  private drawDoor(): void {
    const { door } = this.preset;
    const show = hasDoor(this.preset) && door !== undefined && this.screen === 'today';
    this.door.hidden = !show;
    this.door.replaceChildren(...(show ? [el('a', { href: hashOf('family'), id: 'family-door' }, [this.words[door]])] : []));
  }

  private drawFoot(): void {
    const words = this.words;
    const parts: Node[] = [];
    if (this.problem !== null) parts.push(el('span', { class: 'problem' }, [words[this.problem]]));
    if (this.undoLabel !== null) {
      parts.push(
        el('span', {}, [words[this.undoLabel]]),
        button({ id: 'undo', class: 'button' }, [words['undo.button']], () => {
          this.undo().catch((error: unknown) => {
            this.parts.report('undo', error);
          });
        }),
      );
    }
    this.foot.hidden = parts.length === 0;
    this.foot.replaceChildren(...parts);
  }
}

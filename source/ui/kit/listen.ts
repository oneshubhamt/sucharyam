/**
 * Lines that can be heard (PLAN §10, "Heard as well as read"): a small loudspeaker that says them one after another and marks
 * the one being said. It never begins by itself. Pressed again it rests, and then goes on from the line it was at.
 *
 * The sounds are fetched as soon as the lines are shown: a phone plays one only straight after a tap. They are played from
 * the page's own memory, because Safari asks for a sound in pieces, which the app's offline copy does not answer.
 */

import { RULES } from '../../core/rules.ts';
import { button, el } from './dom.ts';
import { icon } from './icons.ts';

export interface ListenWords {
  readonly hear: string;
  readonly stop: string;
}

async function bytesOf(address: string): Promise<Blob> {
  const response = await fetch(address);
  if (!response.ok) throw new Error(`A sound answered ${String(response.status)}.`);
  return response.blob();
}

/** The loudspeaker that says `lines`, each by the sound at the same place in `sounds`. */
export function listenButton(lines: readonly HTMLElement[], sounds: readonly string[], words: ListenWords): HTMLButtonElement {
  const audio = new Audio();
  let at = 0;
  let speaking = false;
  let between: ReturnType<typeof setTimeout> | undefined;
  const fetched = async (): Promise<readonly Blob[] | null> => Promise.all(sounds.map(bytesOf)).catch(() => null);
  let ready = fetched();

  const show = (isSpeaking: boolean): void => {
    speaking = isSpeaking;
    lines.forEach((line, index) => line.classList.toggle('speaking', speaking && index === at));
    control.classList.toggle('speaking', speaking);
    control.setAttribute('aria-label', speaking ? words.stop : words.hear);
  };
  const rest = (): void => {
    clearTimeout(between);
    audio.pause();
    show(false);
  };
  const say = async (): Promise<void> => {
    show(true);
    const blobs = await ready;
    const blob = blobs?.[at];
    if (blob === undefined) {
      // No network when they were asked for: the next press asks again.
      ready = fetched();
      rest();
      return;
    }
    if (!speaking) return;
    lines[at]?.scrollIntoView({ block: 'nearest' });
    URL.revokeObjectURL(audio.src);
    audio.src = URL.createObjectURL(blob);
    await audio.play().catch(rest);
  };
  audio.addEventListener('ended', () => {
    at = (at + 1) % lines.length;
    if (at === 0) {
      show(false);
      return;
    }
    between = setTimeout(() => {
      if (control.isConnected) void say();
    }, RULES.betweenStepsSeconds * 1000);
  });
  // Whoever has gone on to something else is not followed there by the voice.
  audio.addEventListener('timeupdate', () => {
    if (!control.isConnected) rest();
  });
  const control = button({ class: 'button icon-only on-picture listen', 'aria-label': words.hear }, [icon('sound')], () => {
    if (speaking) rest();
    else void say();
  });
  return control;
}

/** A page to read, a paragraph at a time, with the loudspeaker beside its heading where every paragraph has its sound. */
export function reading(title: HTMLElement, paragraphs: readonly string[], sounds: readonly string[] | null, words: ListenWords): HTMLElement {
  const lines = paragraphs.map((text) => el('p', {}, [text]));
  return el('div', { class: 'reading' }, [el('div', { class: 'with-voice' }, [title, ...(sounds === null ? [] : [listenButton(lines, sounds, words)])]), ...lines]);
}

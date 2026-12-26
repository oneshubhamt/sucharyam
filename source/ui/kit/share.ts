/**
 * Handing a file to the phone (SECURITY §4): its own share sheet where it has one, or the browser's downloads. The app sends
 * it nowhere itself. It has to be asked for by a tap just before, so a file is made first and handed over with the next.
 */

import { PRODUCTION_LIMITS } from '../../../contracts/production-limits.ts';
import { el } from './dom.ts';

/** The text of a file that was chosen, or `null` for one too large to be the app's: reading it whole could stop a phone. */
export const textIn = async (file: File): Promise<string | null> => (file.size > PRODUCTION_LIMITS.fileMaxBytes ? null : file.text());

/** Saves a file with the browser's downloads. */
export function saveFile(name: string, text: string, type: string): void {
  const address = URL.createObjectURL(new Blob([text], { type }));
  const link = el('a', { href: address, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  // The browser reads it after the click, and a slow one takes a while.
  setTimeout(() => {
    URL.revokeObjectURL(address);
  }, PRODUCTION_LIMITS.downloadAddressMs);
}

/** Phones share these as text; what a file is, it says itself. */
export async function giveFile(name: string, text: string): Promise<void> {
  const shared = { files: [new File([text], name, { type: 'text/plain' })] };
  // On a computer a share sheet is one more step to the same folder.
  if (window.matchMedia('(pointer: coarse)').matches && Reflect.has(navigator, 'canShare') && navigator.canShare(shared)) {
    try {
      await navigator.share(shared);
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
  }
  saveFile(name, text, 'text/plain');
}

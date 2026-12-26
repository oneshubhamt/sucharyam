/** Bytes, as the files need them. */

import type { Bytes } from '../../domain/sealed.ts';

const ENCODER = new TextEncoder();
const DECODER = new TextDecoder('utf-8', { fatal: true });

export const utf8 = (text: string): Bytes => ENCODER.encode(text);
/** The text of these bytes; it throws if they are not UTF-8. */
export const textOf = (bytes: ArrayBuffer | Bytes): string => DECODER.decode(bytes);

export function joined(...parts: readonly Uint8Array[]): Bytes {
  const whole = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let at = 0;
  for (const part of parts) {
    whole.set(part, at);
    at += part.length;
  }
  return whole;
}

/** `btoa` takes characters, and a call takes only so many at once. */
const AT_ONCE = 0x8000;

export function toBase64(bytes: Uint8Array): string {
  let characters = '';
  for (let at = 0; at < bytes.length; at += AT_ONCE) characters += String.fromCharCode(...bytes.subarray(at, at + AT_ONCE));
  return btoa(characters);
}

/** The bytes a base64 text stands for; it throws if it is not one. */
export function fromBase64(text: string): Bytes {
  const characters = atob(text);
  const bytes = new Uint8Array(characters.length);
  for (let at = 0; at < characters.length; at += 1) bytes[at] = characters.charCodeAt(at);
  return bytes;
}

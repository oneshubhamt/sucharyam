/**
 * A stored value as text, whole, so that two readings of a store can be compared. JSON would turn bytes into an
 * object of numbers and a key into `{}`: bytes are written in hex, with all of the buffer behind them, and a key by
 * what it is and what it does to a fixed message, since its own bytes cannot be read.
 */

import { hex } from '../../source/domain/sealed.ts';

const MESSAGE = new Uint8Array(16);

async function keyText(key: CryptoKey): Promise<string> {
  const { name } = key.algorithm;
  const does = name === 'HMAC'
    ? await crypto.subtle.sign(name, key, MESSAGE)
    : name === 'AES-GCM'
      ? await crypto.subtle.encrypt({ name, iv: new Uint8Array(16) }, key, MESSAGE)
      : new ArrayBuffer(0);
  return `key(${JSON.stringify(key.algorithm)} ${key.usages.join(' ')} ${key.extractable ? 'extractable' : 'kept'} ${hex(new Uint8Array(does))})`;
}

export async function asText(value: unknown): Promise<string> {
  if (value instanceof CryptoKey) return keyText(value);
  if (value instanceof Uint8Array) return `bytes(${hex(new Uint8Array(value.buffer))})`;
  if (value instanceof ArrayBuffer) return `buffer(${hex(new Uint8Array(value))})`;
  if (Array.isArray(value)) return `[${(await Promise.all(value.map(asText))).join(',')}]`;
  if (typeof value === 'object' && value !== null) {
    const fields = await Promise.all(Object.entries(value).map(async ([name, field]) => `${JSON.stringify(name)}:${await asText(field)}`));
    return `{${fields.join(',')}}`;
  }
  return value === undefined ? 'undefined' : JSON.stringify(value);
}

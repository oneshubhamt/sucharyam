/**
 * How a person's entries are stored: sealed (SECURITY §3). This is the pure part: the stored shapes, what is
 * bound to a sealed content, the texts the keyed codes stand for, and the padding. The encryption itself is
 * `data/sealing.ts`.
 *
 * | Stored | Readable | Sealed |
 * |---|---|---|
 * | a record | `id`, `v`, `kind` as a code | everything else, the kind's name and the version vector included |
 * | a fact | the same, with `day` and, if it keeps one, `occ` as codes | the same, with its day and occurrence |
 * | a setting | `id` (its key), `v` | everything else |
 *
 * `sealed` is one array of bytes: the nonce, then what AES-256-GCM makes of the padded content, its tag at the end.
 * The content is JSON with sorted keys. An entry in any other shape, one that is not encrypted among them, is
 * never opened: it is held.
 */

import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { guarded, object, optional, wholeNumber } from './codec.ts';
import type { Envelope } from './envelope.ts';
import { canonicalJson } from './kinds.ts';

/** Bytes with a buffer of their own, as Web Crypto takes them and IndexedDB gives them back. */
export type Bytes = Uint8Array<ArrayBuffer>;

function isBytes(value: unknown): value is Bytes {
  return value instanceof Uint8Array && value.buffer instanceof ArrayBuffer;
}

const { sealedStepBytes: STEP, sealedNonceBytes: NONCE, sealedTagBytes: TAG, codeBytes: CODE } = PRODUCTION_LIMITS;

export const CODE_CODEC = guarded((value): value is Bytes => isBytes(value) && value.length === CODE, 'is not a code');
export const SEALED_CODEC = guarded(
  (value): value is Bytes => isBytes(value) && value.length > 0 && value.length % STEP === 0,
  'is not a sealed content',
);

const COMMON = {
  id: guarded((value): value is string => typeof value === 'string', 'is not text'),
  v: wholeNumber(1, Number.MAX_SAFE_INTEGER),
  sealed: SEALED_CODEC,
} as const;

/** The stored shape of an entry in each store: these fields and no other. */
export const SEALED_SHAPES = {
  records: object({ ...COMMON, kind: CODE_CODEC }),
  facts: object({ ...COMMON, kind: CODE_CODEC, day: CODE_CODEC, occ: optional(CODE_CODEC) }),
  settings: object(COMMON),
} as const;

export type SealedStore = keyof typeof SEALED_SHAPES;

/** The fields stored as codes, so the database can be asked for a kind, a day or an occurrence without knowing which it is. */
export type CodedField = 'kind' | 'day' | 'occ';

/** What of a stored entry can be read without the key. */
export interface Readable extends Readonly<Partial<Record<CodedField, Bytes>>> {
  readonly id: string;
  readonly v: number;
}

export interface SealedEntry extends Readable {
  readonly sealed: Bytes;
}

/** The text a code is made from. A day's and an occurrence's name their kind, so two kinds on one day do not show that they share it. */
export function codeText(field: CodedField, ...parts: readonly string[]): string {
  return canonicalJson([field, ...parts]);
}

/** The texts of an entry's codes: a setting has none; its key is readable. */
export function codeTexts(store: SealedStore, entry: Envelope): Readonly<Partial<Record<CodedField, string>>> {
  if (store === 'settings') return {};
  const { kind } = entry;
  const fields: Readonly<Record<string, unknown>> = { ...entry };
  const texts: Partial<Record<CodedField, string>> = { kind: codeText('kind', kind) };
  if (store === 'records') return texts;
  for (const field of ['day', 'occ'] as const) {
    const value = fields[field];
    if (typeof value === 'string') texts[field] = codeText(field, kind, value);
  }
  return texts;
}

/** Bytes as lowercase hex. */
export function hex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) out += byte.toString(16).padStart(2, '0');
  return out;
}

const inHex = (code: Bytes | undefined): string | null => (code === undefined ? null : hex(code));

/**
 * What is bound to a sealed content: the store and everything readable beside it, in one fixed form (`null` for a
 * code that is not there). Changed or moved, the content does not open.
 */
export function bindingText(store: string, { id, v, kind, day, occ }: Readable): string {
  return canonicalJson([store, id, v, inHex(kind), inHex(day), inHex(occ)]);
}

function utf8Length(text: string): number {
  let length = 0;
  for (const character of text) {
    const point = character.codePointAt(0) ?? 0;
    length += point < 0x80 ? 1 : point < 0x800 ? 2 : point < 0x10000 ? 3 : 4;
  }
  return length;
}

/**
 * How long a content is padded to, in bytes, before it is sealed: the least that takes it and makes the sealed
 * array a multiple of the step. Padding alone does not hide an answer, since two answers can fall on either side
 * of a step. So a kind says which are the `longest` values its answers can take, and room is made for those,
 * whatever was answered: every answer to one question then has one length.
 */
export function paddedLength(content: Readonly<Record<string, unknown>>, longest: Readonly<Record<string, unknown>>): number {
  const room = Math.max(utf8Length(canonicalJson(content)), utf8Length(canonicalJson({ ...content, ...longest })));
  return Math.ceil((room + NONCE + TAG) / STEP) * STEP - NONCE - TAG;
}

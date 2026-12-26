/**
 * What the app's files have in common (SECURITY §4). Each is one line of JSON in a text file, since phones share those and
 * not files of our own kind. It says which file it is and its format, then what is needed to open it; the content is
 * encrypted, and `sum` is over all the rest, so that damage is told from a wrong code before anyone types one. Nothing
 * that can be read says anything about the person.
 */

import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { guarded, isPlainObject, list, literal, object, wholeNumber, type Codec, type Decoded, type Shape } from './codec.ts';
import { canonicalJson, isNewer } from './kinds.ts';

const FORMATS = FORMAT_LEDGER.files;
export type FileKind = keyof typeof FORMATS;

/** Why a file cannot be read. Nothing is taken from one that cannot be read whole. */
export type Unread =
  /** Not a file of this kind: a picture, a letter, another of the app's files. */
  | 'other'
  /** A newer version of the app wrote it. */
  | 'newer'
  /** It is one, but cut short or changed. */
  | 'damaged';

export type FileReading<T> = { readonly status: 'read'; readonly value: T } | { readonly status: Unread };

/** Bytes as text in a file. */
const BASE64 = guarded((value): value is string => typeof value === 'string' && value !== '' && value.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/u.test(value), 'is not base64');
const SUM = guarded((value): value is string => typeof value === 'string' && /^[0-9a-f]{64}$/u.test(value), 'is not a sum');

const outline = <const K extends FileKind, const S extends Shape>(file: K, shape: S) => object({ file: literal(file), v: literal(FORMATS[file].current), ...shape, nonce: BASE64, sealed: BASE64, sum: SUM });

/** A file locked with a code. */
const locked = <const K extends 'saved-copy' | 'study-key'>(file: K) =>
  outline(file, { rounds: wholeNumber(PRODUCTION_LIMITS.codeRounds, PRODUCTION_LIMITS.codeRoundsMax), salt: BASE64 });

/** What can be read of each file. */
const OUTLINES = {
  'saved-copy': locked('saved-copy'),
  'study-key': locked('study-key'),
  /** The content's key is there once for each of the researcher's keys, wrapped for it. */
  'study-export': outline('study-export', {
    keys: list(object({ id: guarded((value): value is string => typeof value === 'string' && /^[0-9a-f]{16}$/u.test(value), 'is not the id of a key'), enc: BASE64, sealed: BASE64 }), PRODUCTION_LIMITS.studyKeysMax),
  }),
} as const;
export type FileOutline<K extends FileKind> = Decoded<(typeof OUTLINES)[K]>;
const CODECS: { readonly [K in FileKind]: Codec<FileOutline<K>> } = OUTLINES;

/** The readable part of a file. Its sum has still to be checked. */
export function readOutline<K extends FileKind>(text: string, file: K): FileReading<FileOutline<K>> {
  if (text.length > PRODUCTION_LIMITS.fileMaxBytes) return { status: 'other' };
  let raw: unknown;
  try {
    // A mail program may have put a mark before the text.
    raw = JSON.parse(text.replace(/^\uFEFF/u, ''));
  } catch {
    return { status: new RegExp(`"file"\\s*:\\s*"${file}"`, 'u').test(text) ? 'damaged' : 'other' };
  }
  if (!isPlainObject(raw) || raw['file'] !== file) return { status: 'other' };
  if (isNewer(FORMATS[file], raw)) return { status: 'newer' };
  const decoded = CODECS[file].decode(raw, file);
  return decoded.ok ? { status: 'read', value: decoded.value } : { status: 'damaged' };
}

const without = (file: Readonly<Record<string, unknown>>, fields: readonly string[]): unknown => Object.fromEntries(Object.entries(file).filter(([field]) => !fields.includes(field)));

/** What a file's sum is over: everything but itself. */
export const summedText = (file: Readonly<Record<string, unknown>>): string => canonicalJson(without(file, ['sum']));

/** What is bound to a file's content: everything that can be read beside it. Changed, the content does not open. */
export const headText = (file: Readonly<Record<string, unknown>>): string => canonicalJson(without(file, ['sealed', 'sum']));

/** Eight digits that tell one study file from another, worked out from its sum, to be written down by hand. */
export const checkNumber = (sum: string): string =>
  String(BigInt(`0x${sum}`) % 10n ** BigInt(PRODUCTION_LIMITS.checkNumberDigits)).padStart(PRODUCTION_LIMITS.checkNumberDigits, '0');

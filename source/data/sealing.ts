/**
 * Encrypting a person's entries, and their key (SECURITY §3). Beside this only `files/` touches Web Crypto, for the
 * files that leave the phone. What is stored, what is bound to it and how it is padded are in `domain/sealed.ts`.
 *
 * Nothing here may be waited for while a transaction that writes is open: Safari would end it. So entries are
 * sealed before one is opened (`commit.ts` is given finished bytes), and opened after what was read has arrived.
 */

import { STORES } from '../../contracts/canonical-identities.ts';
import { FORMAT_LEDGER } from '../../contracts/format-ledger.ts';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { guarded, isPlainObject, literal, object } from '../domain/codec.ts';
import type { Envelope } from '../domain/envelope.ts';
import { canonicalJson, isNewer } from '../domain/kinds.ts';
import type { ProfileId } from '../domain/profile-id.ts';
import {
  bindingText,
  CODE_CODEC,
  codeText,
  codeTexts,
  hex,
  paddedLength,
  SEALED_CODEC,
  SEALED_SHAPES,
  type Bytes,
  type CodedField,
  type Readable,
  type SealedEntry,
  type SealedStore,
} from '../domain/sealed.ts';
import type { StorageEnvironment } from './environment.ts';
import { readOne } from './idb.ts';

type Engine = Pick<StorageEnvironment, 'subtle' | 'randomBytes'>;
type Content = Readonly<Record<string, unknown>>;

const CIPHER = 'AES-GCM';
const CODER = 'HMAC';
const KEY = 'key';
const KEY_FORMAT = FORMAT_LEDGER.markers.key;
const { sealedNonceBytes: NONCE, codeBytes: CODE_BYTES, keyBits: KEY_BITS } = PRODUCTION_LIMITS;
const SPACE = 0x20;

const ENCODER = new TextEncoder();
const DECODER = new TextDecoder();

const CIPHER_KEY = { algorithm: { name: CIPHER, length: KEY_BITS }, usages: ['encrypt', 'decrypt'] } as const;
const CODER_KEY = { algorithm: { name: CODER, hash: { name: 'SHA-256' }, length: KEY_BITS }, usages: ['sign'] } as const;
type KeySpec = typeof CIPHER_KEY | typeof CODER_KEY;

/** Makes a key the browser will use, but not hand to a script. */
async function newKey(subtle: SubtleCrypto, { algorithm, usages }: KeySpec): Promise<CryptoKey> {
  return subtle.generateKey(algorithm, false, usages);
}

/** Whether a key is one that `newKey` makes: of that strength, for that use, and never to be taken out. */
function madeAs({ algorithm, usages }: KeySpec): (value: unknown) => value is CryptoKey {
  return (value): value is CryptoKey =>
    value instanceof CryptoKey &&
    !value.extractable &&
    canonicalJson([...value.usages].sort()) === canonicalJson([...usages].sort()) &&
    canonicalJson({ ...value.algorithm }) === canonicalJson(algorithm);
}

/**
 * The marker that keeps a person's key, in their `meta` store. Its keys are ones the browser will use but not hand
 * to a script. `proof` is the key's own id, sealed and coded with them when they were made, and bound to the person:
 * opening it shows that the keys work and are this person's, so a bad key is never taken for damaged entries.
 */
const KEY_CODEC = object({
  key: literal(KEY),
  v: literal(KEY_FORMAT.current),
  id: guarded((value): value is string => typeof value === 'string' && /^[0-9a-f]{32}$/u.test(value), 'is not the id of a key'),
  sealing: guarded(madeAs(CIPHER_KEY), 'is not a key that encrypts'),
  coding: guarded(madeAs(CODER_KEY), 'is not a key that codes'),
  proof: object({ kind: CODE_CODEC, sealed: SEALED_CODEC }),
});

export interface KeyMarker {
  readonly key: typeof KEY;
  readonly v: typeof KEY_FORMAT.current;
  /** Tells this key from any other: a write is refused if the database's key is no longer the one it was sealed with. */
  readonly id: string;
  readonly sealing: CryptoKey;
  readonly coding: CryptoKey;
  readonly proof: Pick<SealedEntry, 'sealed'> & { readonly kind: Bytes };
}

/** Seals, codes and opens with one person's key. */
export class Sealer {
  /** The key's id. */
  readonly id: string;
  private readonly engine: Engine;
  private readonly keys: Pick<KeyMarker, 'sealing' | 'coding'>;

  constructor(engine: Engine, id: string, keys: Pick<KeyMarker, 'sealing' | 'coding'>) {
    this.engine = engine;
    this.id = id;
    this.keys = keys;
  }

  /** The code that stands for a text (`codeText`): the same text always gives the same code, and only this key gives it. */
  async code(text: string): Promise<Bytes> {
    const whole = await this.engine.subtle.sign(CODER, this.keys.coding, ENCODER.encode(text));
    // A copy, so that nothing of the rest is stored with it.
    return new Uint8Array(whole.slice(0, CODE_BYTES));
  }

  /** An entry as it is stored. `longest` is its kind's. */
  async sealEntry(store: SealedStore, entry: Envelope, longest: Content): Promise<SealedEntry> {
    const { id, v, ...content } = entry;
    const codes: Partial<Record<CodedField, Bytes>> = {};
    const { kind, day, occ } = codeTexts(store, entry);
    if (kind !== undefined) codes.kind = await this.code(kind);
    if (day !== undefined) codes.day = await this.code(day);
    if (occ !== undefined) codes.occ = await this.code(occ);
    const readable = { id, v, ...codes };
    return { ...readable, sealed: await this.seal(store, readable, content, longest) };
  }

  /** The whole entry that a stored one holds, or `null` if it has another shape or does not open. A codec has still to judge it. */
  async openEntry(store: SealedStore, raw: unknown): Promise<Content | null> {
    const stored = SEALED_SHAPES[store].decode(raw, store);
    if (!stored.ok) return null;
    const content = await this.open(store, stored.value);
    return content === null ? null : { ...content, id: stored.value.id, v: stored.value.v };
  }

  async seal(store: string, readable: Readable, content: Content, longest: Content): Promise<Bytes> {
    const padded = new Uint8Array(paddedLength(content, longest)).fill(SPACE);
    ENCODER.encodeInto(canonicalJson(content), padded);
    const nonce = this.engine.randomBytes(NONCE);
    const cipher = await this.engine.subtle.encrypt(this.how(store, readable, nonce), this.keys.sealing, padded);
    const sealed = new Uint8Array(nonce.length + cipher.byteLength);
    sealed.set(nonce);
    sealed.set(new Uint8Array(cipher), nonce.length);
    return sealed;
  }

  async open(store: string, { sealed, ...readable }: SealedEntry): Promise<Content | null> {
    try {
      const how = this.how(store, readable, sealed.subarray(0, NONCE));
      const padded = await this.engine.subtle.decrypt(how, this.keys.sealing, sealed.subarray(NONCE));
      const content: unknown = JSON.parse(DECODER.decode(padded));
      return isPlainObject(content) ? content : null;
    } catch {
      return null;
    }
  }

  private how(store: string, readable: Readable, nonce: Bytes): AesGcmParams {
    return { name: CIPHER, iv: nonce, additionalData: ENCODER.encode(bindingText(store, readable)) };
  }
}

const proofText = codeText('kind', KEY);

function proofReadable(profile: ProfileId, kind: Bytes): Readable {
  return { id: profile, v: KEY_FORMAT.current, kind };
}

/** Makes a person's key. Called only for a database that is about to be created. */
export async function makeKey(environment: StorageEnvironment, profile: ProfileId): Promise<{ readonly sealer: Sealer; readonly marker: KeyMarker }> {
  const { subtle } = environment;
  const id = hex(environment.randomBytes(16));
  const [sealing, coding] = await Promise.all([
    newKey(subtle, CIPHER_KEY),
    newKey(subtle, CODER_KEY),
  ]);
  const sealer = new Sealer(environment, id, { sealing, coding });
  const kind = await sealer.code(proofText);
  const sealed = await sealer.seal(STORES.meta, proofReadable(profile, kind), { id }, {});
  return { sealer, marker: { key: KEY, v: KEY_FORMAT.current, id, sealing, coding, proof: { kind, sealed } } };
}

/** The person's key as stored; `newer` if a newer version of the app wrote it, or `null` if it is not there, cannot be read or does not work. */
export async function openKey(environment: StorageEnvironment, database: IDBDatabase, profile: ProfileId): Promise<Sealer | 'newer' | null> {
  try {
    const raw = await readOne(database.transaction(STORES.meta, 'readonly').objectStore(STORES.meta), KEY);
    if (isNewer(KEY_FORMAT, raw)) return 'newer';
    const marker = KEY_CODEC.decode(raw, KEY);
    if (!marker.ok) return null;
    const { id, proof, ...keys } = marker.value;
    const sealer = new Sealer(environment, id, keys);
    const opened = await sealer.open(STORES.meta, { ...proofReadable(profile, proof.kind), sealed: proof.sealed });
    return opened?.['id'] === id && hex(await sealer.code(proofText)) === hex(proof.kind) ? sealer : null;
  } catch {
    // An iPhone restored from a backup may bring the database without its key: reading it then fails.
    return null;
  }
}

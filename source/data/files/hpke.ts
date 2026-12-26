/**
 * HPKE's base mode for one message (RFC 9180), as the study's file uses it (SECURITY §4): the key of the file is sealed to
 * the researcher's public key, and only her private key opens it. The suite is DHKEM(P-256, HKDF-SHA256) and HKDF-SHA256;
 * the cipher is AES-256-GCM, and AES-128-GCM only for the standard's own example, which the tests hold this to.
 *
 * Written out here, since no browser has it; every step is Web Crypto's own. The names are the standard's.
 */

import type { Bytes } from '../../domain/sealed.ts';
import { joined, utf8 } from './bytes.ts';

type Subtle = SubtleCrypto;

export interface KeyPair {
  readonly publicKey: CryptoKey;
  readonly privateKey: CryptoKey;
}

const CURVE = { name: 'ECDH', namedCurve: 'P-256' } as const;
const VERSION = utf8('HPKE-v1');
const NOTHING = new Uint8Array();
const HASH_BYTES = 32;
const NONCE_BYTES = 12;

const twoBytes = (value: number): Bytes => new Uint8Array([value >> 8, value & 0xff]);
const [KEM_ID, KDF_ID] = [twoBytes(0x0010), twoBytes(0x0001)];

export interface Aead {
  readonly id: number;
  readonly keyBytes: number;
}
export const AES_256_GCM: Aead = { id: 0x0002, keyBytes: 32 };

/** What was sealed, and the sender's share of the secret (`enc`), which stands beside it. */
export interface Sealed {
  readonly enc: Bytes;
  readonly cipher: Bytes;
}

async function hmac(subtle: Subtle, key: Bytes, message: Bytes): Promise<Bytes> {
  // An empty salt counts as one of zeros, which gives the same; Web Crypto takes no empty key.
  const imported = await subtle.importKey('raw', key.length === 0 ? new Uint8Array(HASH_BYTES) : key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await subtle.sign('HMAC', imported, message));
}

/** The two steps of HKDF, labelled for one suite. No length asked for here is longer than one hash. */
const labelled = (subtle: Subtle, suite: Bytes) => ({
  extract: async (salt: Bytes, label: string, ikm: Bytes): Promise<Bytes> => hmac(subtle, salt, joined(VERSION, suite, utf8(label), ikm)),
  expand: async (prk: Bytes, label: string, info: Bytes, length: number): Promise<Bytes> =>
    (await hmac(subtle, prk, joined(twoBytes(length), VERSION, suite, utf8(label), info, new Uint8Array([1])))).slice(0, length),
});

/** A public key from the 65 bytes that stand for it; it throws if they are no point of the curve. */
export async function publicKeyOf(subtle: Subtle, bytes: Bytes): Promise<CryptoKey> {
  return subtle.importKey('raw', bytes, CURVE, true, []);
}

export async function newKeyPair(subtle: Subtle): Promise<KeyPair> {
  return subtle.generateKey(CURVE, true, ['deriveBits']);
}

async function sharedSecret(subtle: Subtle, mine: CryptoKey, theirs: CryptoKey, enc: Bytes, recipient: Bytes): Promise<Bytes> {
  const dh = new Uint8Array(await subtle.deriveBits({ name: CURVE.name, public: theirs }, mine, HASH_BYTES * 8));
  const { extract, expand } = labelled(subtle, joined(utf8('KEM'), KEM_ID));
  return expand(await extract(NOTHING, 'eae_prk', dh), 'shared_secret', joined(enc, recipient), HASH_BYTES);
}

/** The key and the nonce of the first message, which here is the only one. */
export async function schedule(subtle: Subtle, secret: Bytes, info: Bytes, aead: Aead): Promise<{ readonly key: Bytes; readonly nonce: Bytes }> {
  const { extract, expand } = labelled(subtle, joined(utf8('HPKE'), KEM_ID, KDF_ID, twoBytes(aead.id)));
  const baseMode = new Uint8Array([0]);
  const context = joined(baseMode, await extract(NOTHING, 'psk_id_hash', NOTHING), await extract(NOTHING, 'info_hash', info));
  const prk = await extract(secret, 'secret', NOTHING);
  return { key: await expand(prk, 'key', context, aead.keyBytes), nonce: await expand(prk, 'base_nonce', context, NONCE_BYTES) };
}

interface Bound {
  readonly info: Bytes;
  readonly aad: Bytes;
  readonly aead?: Aead;
}

async function cipherOf(subtle: Subtle, secret: Bytes, { info, aad, aead = AES_256_GCM }: Bound, use: 'encrypt' | 'decrypt'): Promise<{ readonly how: { readonly name: 'AES-GCM'; readonly iv: Bytes; readonly additionalData: Bytes }; readonly key: CryptoKey }> {
  const { key, nonce } = await schedule(subtle, secret, info, aead);
  return { how: { name: 'AES-GCM', iv: nonce, additionalData: aad }, key: await subtle.importKey('raw', key, 'AES-GCM', false, [use]) };
}

/** Seals `message` to the holder of `recipient`'s private key. `ephemeral` is made afresh for every message. */
export async function seal(subtle: Subtle, recipient: Bytes, message: Bytes, bound: Bound, ephemeral?: KeyPair): Promise<Sealed> {
  const { publicKey, privateKey } = ephemeral ?? (await newKeyPair(subtle));
  const enc = new Uint8Array(await subtle.exportKey('raw', publicKey));
  const secret = await sharedSecret(subtle, privateKey, await publicKeyOf(subtle, recipient), enc, recipient);
  const { how, key } = await cipherOf(subtle, secret, bound, 'encrypt');
  return { enc, cipher: new Uint8Array(await subtle.encrypt(how, key, message)) };
}

/** The message, for the holder of the private key; it throws if it was not sealed to them, or anything was changed. */
export async function open(subtle: Subtle, recipient: { readonly publicBytes: Bytes; readonly privateKey: CryptoKey }, { enc, cipher }: Sealed, bound: Bound): Promise<Bytes> {
  const secret = await sharedSecret(subtle, recipient.privateKey, await publicKeyOf(subtle, enc), enc, recipient.publicBytes);
  const { how, key } = await cipherOf(subtle, secret, bound, 'decrypt');
  return new Uint8Array(await subtle.decrypt(how, key, cipher));
}

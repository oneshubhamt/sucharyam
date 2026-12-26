/**
 * The files that leave the phone (SECURITY §4): held to HPKE's own example, opened by a second program written apart from
 * ours over Node's own crypto, and refused whole when anything in them is damaged, cut short or newer.
 */

import assert from 'node:assert/strict';
import { createDecipheriv, createHash, createHmac, createPrivateKey, createPublicKey, diffieHellman, pbkdf2Sync } from 'node:crypto';
import { describe, it } from 'node:test';
import { isPlainObject } from '../../domain/codec.ts';
import type { CopyCode } from '../../domain/copy-code.ts';
import { isCopyCode } from '../../domain/copy-code.ts';
import { checkNumber } from '../../domain/file-outline.ts';
import { canonicalJson } from '../../domain/kinds.ts';
import type { Bytes } from '../../domain/sealed.ts';
import type { StudyExport } from '../../domain/study-export.ts';
import { studyExport } from '../../../tests/fixtures/study.ts';
import { fromBase64, toBase64, utf8 } from './bytes.ts';
import { open, publicKeyOf, schedule, seal } from './hpke.ts';
import { lock, newCode, unlock } from './locked-file.ts';
import { readWhole, type Engine } from './sealed-file.ts';
import { openStudyFile, sealStudyFile } from './study-file.ts';
import { makeStudyKey, openStudyKey, type StudyKey } from './study-key.ts';

const { subtle } = crypto;
const ENGINE: Engine = { subtle, randomBytes: (count) => crypto.getRandomValues(new Uint8Array(count)) };
const bytes = (hex: string): Bytes => new Uint8Array(Buffer.from(hex, 'hex'));
const hexOf = (value: Uint8Array): string => Buffer.from(value).toString('hex');

/** RFC 9180, appendix A.3.1: base mode over P-256 and HKDF-SHA-256, with AES-128-GCM. */
const EXAMPLE = {
  info: '4f6465206f6e2061204772656369616e2055726e',
  enc: '04a92719c6195d5085104f469a8b9814d5838ff72b60501e2c4466e5e67b325ac98536d7b61a1af4b78e5b7f951c0900be863c403ce65c9bfcb9382657222d18c4',
  skEm: '4995788ef4b9d6132b249ce59a77281493eb39af373d236a1fe415cb0c2d7beb',
  pkRm: '04fe8c19ce0905191ebc298a9245792531f26f0cece2460639e8bc39cb7f706a826a779b4cf969b8a0e539c7f62fb3d30ad6aa8f80e30f1d128aafd68a2ce72ea0',
  skRm: 'f3ce7fdae57e1a310d87f1ebbde6f328be0a99cdbcadf4d6589cf29de4b8ffd2',
  sharedSecret: 'c0d26aeab536609a572b07695d933b589dcf363ff9d93c93adea537aeabb8cb8',
  key: '868c066ef58aae6dc589b6cfdd18f97e',
  nonce: '4e0bc5018beba4bf004cca59',
  pt: '4265617574792069732074727574682c20747275746820626561757479',
  aad: '436f756e742d30',
  ct: '5ad590bb8baa577f8619db35a36311226a896e7342a6d836d8b7bcd2f20b6c7f9076ac232e3ab2523f39513434',
};
const AES_128_GCM = { id: 0x0001, keyBytes: 16 };

const base64Url = (value: Uint8Array): string => Buffer.from(value).toString('base64url');
async function privateKeyOf(secret: string, publicHex: string): Promise<CryptoKey> {
  const point = bytes(publicHex);
  const jwk = { kty: 'EC', crv: 'P-256', d: base64Url(bytes(secret)), x: base64Url(point.subarray(1, 33)), y: base64Url(point.subarray(33)) };
  return subtle.importKey('jwk', jwk, { name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
}

describe('HPKE', () => {
  it("makes and opens the standard's own example to the byte", async () => {
    const { key, nonce } = await schedule(subtle, bytes(EXAMPLE.sharedSecret), bytes(EXAMPLE.info), AES_128_GCM);
    assert.deepEqual([hexOf(key), hexOf(nonce)], [EXAMPLE.key, EXAMPLE.nonce]);
    const bound = { info: bytes(EXAMPLE.info), aad: bytes(EXAMPLE.aad), aead: AES_128_GCM };
    const ephemeral = { publicKey: await publicKeyOf(subtle, bytes(EXAMPLE.enc)), privateKey: await privateKeyOf(EXAMPLE.skEm, EXAMPLE.enc) };
    const sealed = await seal(subtle, bytes(EXAMPLE.pkRm), bytes(EXAMPLE.pt), bound, ephemeral);
    assert.deepEqual([hexOf(sealed.enc), hexOf(sealed.cipher)], [EXAMPLE.enc, EXAMPLE.ct]);
    const recipient = { publicBytes: bytes(EXAMPLE.pkRm), privateKey: await privateKeyOf(EXAMPLE.skRm, EXAMPLE.pkRm) };
    assert.equal(hexOf(await open(subtle, recipient, sealed, bound)), EXAMPLE.pt);
    await assert.rejects(open(subtle, recipient, sealed, { ...bound, aad: bytes('00') }));
  });
});

// ── The second program: only what SECURITY §4 says of the formats, and Node's own crypto ─────────────────────────────

const field = (value: unknown, name: string): unknown => (isPlainObject(value) ? value[name] : undefined);
const text = (value: unknown, name: string): string => String(field(value, name));
const from64 = (value: string): Buffer => Buffer.from(value, 'base64');

function gcmOpen(key: Buffer, nonce: Buffer, sealed: Buffer, aad: string | Buffer): Buffer {
  const decipher = createDecipheriv('aes-256-gcm', key, nonce);
  decipher.setAAD(Buffer.from(aad));
  decipher.setAuthTag(sealed.subarray(-16));
  return Buffer.concat([decipher.update(sealed.subarray(0, -16)), decipher.final()]);
}

/** JSON with its keys in order, less some of them. */
function headOf(file: Readonly<Record<string, unknown>>, ...less: readonly string[]): string {
  const keys = Object.keys(file).filter((key) => !less.includes(key)).sort();
  const written = (value: unknown): string =>
    Array.isArray(value) ? `[${value.map(written).join(',')}]` : isPlainObject(value) ? `{${Object.keys(value).sort().map((key) => `"${key}":${written(value[key])}`).join(',')}}` : JSON.stringify(value);
  return `{${keys.map((key) => `"${key}":${written(file[key])}`).join(',')}}`;
}

function parsed(whole: string): Readonly<Record<string, unknown>> {
  const file: unknown = JSON.parse(whole);
  assert.ok(isPlainObject(file));
  assert.equal(createHash('sha256').update(headOf(file, 'sum')).digest('hex'), file['sum'], 'the sum is over all the rest');
  return file;
}

const mac = (key: Buffer, ...parts: readonly (string | Buffer)[]): Buffer => createHmac('sha256', key).update(Buffer.concat(parts.map((part) => Buffer.from(part)))).digest();
const extract = (by: Buffer, salt: Buffer, label: string, ikm: Buffer): Buffer => mac(salt, 'HPKE-v1', by, label, ikm);
const expand = (by: Buffer, prk: Buffer, label: string, info: Buffer, length: number): Buffer => mac(prk, Buffer.from([0, length]), 'HPKE-v1', by, label, info, Buffer.from([1])).subarray(0, length);

function secondProgramOpensLocked(whole: string, code: string): unknown {
  const file = parsed(whole);
  const key = pbkdf2Sync(code, from64(text(file, 'salt')), Number(file['rounds']), 32, 'sha256');
  return JSON.parse(gcmOpen(key, from64(text(file, 'nonce')), from64(text(file, 'sealed')), headOf(file, 'sealed', 'sum')).toString());
}

function secondProgramOpensStudy(whole: string, pkcs8: Buffer): unknown {
  const file = parsed(whole);
  const privateKey = createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
  const { x, y } = createPublicKey(privateKey).export({ format: 'jwk' });
  const mine = Buffer.concat([Buffer.from([4]), Buffer.from(String(x), 'base64url'), Buffer.from(String(y), 'base64url')]);
  const id = createHash('sha256').update(mine).digest('hex').slice(0, 16);
  const keys = file['keys'];
  assert.ok(Array.isArray(keys));
  const wrapped: unknown = keys.find((one) => field(one, 'id') === id);
  const enc = from64(text(wrapped, 'enc'));
  const theirs = createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: enc.subarray(1, 33).toString('base64url'), y: enc.subarray(33).toString('base64url') }, format: 'jwk' });
  const kem = Buffer.from('4b454d0010', 'hex');
  const suite = Buffer.from('48504b45001000010002', 'hex');
  const none = Buffer.alloc(0);
  const secret = expand(kem, extract(kem, none, 'eae_prk', diffieHellman({ privateKey, publicKey: theirs })), 'shared_secret', Buffer.concat([enc, mine]), 32);
  const context = Buffer.concat([Buffer.from([0]), extract(suite, none, 'psk_id_hash', none), extract(suite, none, 'info_hash', Buffer.from('study-export 1'))]);
  const prk = extract(suite, secret, 'secret', none);
  const own = gcmOpen(expand(suite, prk, 'key', context, 32), expand(suite, prk, 'base_nonce', context, 12), from64(text(wrapped, 'sealed')), JSON.stringify([id, file['nonce']]));
  return JSON.parse(gcmOpen(own, from64(text(file, 'nonce')), from64(text(file, 'sealed')), headOf(file, 'sealed', 'sum')).toString());
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

const CODE = newCode(ENGINE);
const OTHER_CODE: CopyCode = newCode(ENGINE);
const CONTENT = { hello: 'माँ', list: [1, 2, 3] };

describe('a file that a code opens', () => {
  it('has a code of twenty digits, a new salt and nonce each time, and says nothing of what it holds', async () => {
    assert.ok(isCopyCode(CODE) && CODE !== OTHER_CODE);
    const [one, two] = [await lock(ENGINE, 'saved-copy', CONTENT, CODE), await lock(ENGINE, 'saved-copy', CONTENT, CODE)];
    const [a, b] = [parsed(one.text), parsed(two.text)];
    for (const each of ['salt', 'nonce', 'sealed']) assert.notEqual(a[each], b[each], each);
    assert.deepEqual(Object.keys(a).sort(), ['file', 'nonce', 'rounds', 'salt', 'sealed', 'sum', 'v']);
    assert.equal(a['rounds'], 600_000);
    assert.ok(!one.text.includes('hello') && !one.text.includes(CODE));
  });

  it('opens with its code, here and in a second program, and with no other', async () => {
    const { text: whole } = await lock(ENGINE, 'saved-copy', CONTENT, CODE);
    assert.deepEqual(secondProgramOpensLocked(whole, CODE), CONTENT);
    const file = await readWhole(ENGINE, whole, 'saved-copy');
    assert.ok(file.status === 'read');
    assert.deepEqual(await unlock(ENGINE, file.value, CODE), { content: CONTENT });
    assert.equal(await unlock(ENGINE, file.value, OTHER_CODE), null);
  });

  it('is known for damaged, before any code is asked for, wherever one letter of it changed or it was cut', async () => {
    const { text: whole } = await lock(ENGINE, 'saved-copy', CONTENT, CODE);
    // From after the word that says which file it is: before that it is only some other file.
    for (let at = whole.indexOf('saved-copy') + 12; at < whole.length; at += 1) {
      const letter = whole[at] === '7' ? '8' : '7';
      const reading = await readWhole(ENGINE, `${whole.slice(0, at)}${letter}${whole.slice(at + 1)}`, 'saved-copy');
      assert.ok(reading.status !== 'read', `letter ${String(at)}`);
    }
    const indented = JSON.stringify(JSON.parse(whole), null, 2);
    assert.equal((await readWhole(ENGINE, indented.slice(0, -40), 'saved-copy')).status, 'damaged');
    for (const length of [40, 100, whole.length - 1]) assert.equal((await readWhole(ENGINE, whole.slice(0, length), 'saved-copy')).status, 'damaged');
    assert.equal((await readWhole(ENGINE, `\uFEFF${whole}\r\n`, 'saved-copy')).status, 'read', 'a mail program may put these round it');
  });

  it('is refused as newer, or as another file, for what it is', async () => {
    const { text: whole } = await lock(ENGINE, 'saved-copy', CONTENT, CODE);
    assert.equal((await readWhole(ENGINE, whole.replace('"v":1', '"v":2'), 'saved-copy')).status, 'newer');
    for (const other of ['', 'Dear all', '[]', '{}', '{"file":"study-export","v":1}', '7', 'null']) assert.equal((await readWhole(ENGINE, other, 'saved-copy')).status, 'other', other);
  });

  it('is not stretched as often as a file may ask, but only so far', async () => {
    const { text: whole } = await lock(ENGINE, 'saved-copy', CONTENT, CODE);
    for (const rounds of ['1', '99999999999']) assert.equal((await readWhole(ENGINE, whole.replace('600000', rounds), 'saved-copy')).status, 'damaged');
  });
});

async function newStudyKey(): Promise<{ readonly key: StudyKey; readonly publicLine: string; readonly pkcs8: Buffer }> {
  const code = newCode(ENGINE);
  const { file, publicLine } = await makeStudyKey(ENGINE, code);
  const opened = await openStudyKey(ENGINE, file.text, code);
  assert.ok(opened?.status === 'read');
  return { key: opened.value, publicLine, pkcs8: from64(text(secondProgramOpensLocked(file.text, code), 'pkcs8')) };
}

describe("the study's file", () => {
  it('opens with either of the keys it was made for, here and in a second program, and with no other', async () => {
    const [hers, spare, someone] = [await newStudyKey(), await newStudyKey(), await newStudyKey()];
    const content: StudyExport = studyExport();
    const { text: whole, check } = await sealStudyFile(ENGINE, content, [hers.publicLine, spare.publicLine]);
    for (const { key, pkcs8 } of [hers, spare]) {
      const opened = await openStudyFile(ENGINE, whole, key);
      assert.ok(opened.status === 'read');
      assert.deepEqual(opened.value.content, content);
      assert.equal(checkNumber(opened.value.sum), check, 'the phone and the reader show the same number');
      assert.equal(canonicalJson(secondProgramOpensStudy(whole, pkcs8)), canonicalJson(content));
    }
    assert.match(check, /^\d{8}$/u);
    assert.equal((await openStudyFile(ENGINE, whole, someone.key)).status, 'not-yours');
    assert.ok(!whole.includes(content.code), 'the code is not to be read');
  });

  it("is refused when changed, cut or newer, and when a key's wrapping is moved from another file", async () => {
    const { key, publicLine } = await newStudyKey();
    const one = await sealStudyFile(ENGINE, studyExport(), [publicLine]);
    const two = await sealStudyFile(ENGINE, studyExport({ code: 'TKR-013' }), [publicLine]);
    assert.equal((await openStudyFile(ENGINE, one.text.slice(0, -40), key)).status, 'damaged');
    assert.equal((await openStudyFile(ENGINE, one.text.replace('"v":1', '"v":3'), key)).status, 'newer');
    // A forger can put a sum of their own over a changed file: it still does not open.
    const mixed: Record<string, unknown> = { ...parsed(one.text), keys: parsed(two.text)['keys'] };
    mixed['sum'] = createHash('sha256').update(headOf(mixed, 'sum')).digest('hex');
    assert.equal((await openStudyFile(ENGINE, canonicalJson(mixed), key)).status, 'damaged');
  });

  it('is refused when what it says it counts is not what is in it', async () => {
    const { key, publicLine } = await newStudyKey();
    const { text: whole } = await sealStudyFile(ENGINE, { ...studyExport(), count: 9 }, [publicLine]);
    assert.equal((await openStudyFile(ENGINE, whole, key)).status, 'damaged');
  });
});

describe('bytes in a file', () => {
  it('come back as they were, however many', () => {
    for (const length of [0, 1, 2, 3, 0x8000, 0x8001, 100_000]) {
      const some = new Uint8Array(length).map((_, at) => (at * 7) % 256);
      assert.deepEqual(fromBase64(toBase64(some)), some);
      assert.equal(toBase64(some), Buffer.from(some).toString('base64'));
    }
    assert.equal(hexOf(utf8('é')), 'c3a9');
  });
});

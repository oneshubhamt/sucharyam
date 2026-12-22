import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PRODUCTION_LIMITS } from '../../contracts/production-limits.ts';
import { readWorkerMessage } from './worker-message.ts';

describe('a message to the service worker', () => {
  it('is read when it is exactly one the app sends', () => {
    assert.deepEqual(readWorkerMessage({ ask: 'activate' }), { ask: 'activate' });
    assert.deepEqual(readWorkerMessage({ ask: 'keep', paths: ['/assets/a.woff2'] }), { ask: 'keep', paths: ['/assets/a.woff2'] });
    assert.deepEqual(readWorkerMessage({ ask: 'keep', paths: [] }), { ask: 'keep', paths: [] });
  });

  it('is ignored when it is anything else', () => {
    const tooMany = Array.from({ length: PRODUCTION_LIMITS.workerKeepMaxPaths + 1 }, () => '/');
    for (const other of [null, undefined, 'activate', 7, [], {}, { ask: 'delete' }, { ask: 'keep' }, { ask: 'keep', paths: '/' }, { ask: 'keep', paths: ['/', 3] }, { ask: 'keep', paths: tooMany }]) {
      assert.equal(readWorkerMessage(other), null, JSON.stringify(other));
    }
  });
});

/**
 * The early boot script as it ships (BUILD §2): the very bytes the build inlines into the page, run in
 * a sandbox that holds only a stand-in for localStorage and for the page's root element. Study
 * Director tests its early script the same way. The sandbox has nothing else, so the script is also
 * shown to touch nothing but its one word and the root element's `data-theme`.
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { runInNewContext } from 'node:vm';
import { LOCAL_STORAGE_KEYS } from '../contracts/canonical-identities.ts';
import { buildBoot } from '../tools/build-app.ts';

const boot = await buildBoot();

interface Run {
  /** The root element's `data-*` attributes, which the page's HTML starts as `auto`. */
  readonly dataset: Readonly<Record<string, string>>;
  readonly asked: readonly string[];
}

/** Runs the boot script with `getItem` standing in for localStorage's. */
function runBoot(getItem: (key: string) => string | null): Run {
  const dataset: Record<string, string> = { theme: 'auto' };
  const asked: string[] = [];
  runInNewContext(boot, {
    localStorage: {
      getItem: (key: string): string | null => {
        asked.push(key);
        return getItem(key);
      },
    },
    document: { documentElement: { dataset } },
  });
  return { dataset, asked };
}

function blocked(): never {
  throw new Error('SecurityError: storage is blocked');
}

describe('the early boot script, as shipped', () => {
  it('asks for its one word, by its canonical key, and nothing else', () => {
    assert.deepEqual(runBoot(() => null).asked, [LOCAL_STORAGE_KEYS.theme]);
  });

  it('puts the light or dark that was chosen onto the page before anything else runs', () => {
    for (const theme of ['light', 'dark']) assert.deepEqual(runBoot(() => theme).dataset, { theme });
  });

  it('leaves the page as the device has it when there is no word, or any other', () => {
    for (const word of [null, '', 'auto', 'Dark', 'sepia', '{"theme":"dark"}']) {
      assert.deepEqual(runBoot(() => word).dataset, { theme: 'auto' }, String(word));
    }
  });

  it('carries on when storage cannot be read, or reached at all', () => {
    assert.deepEqual(runBoot(blocked).dataset, { theme: 'auto' });
    const dataset = { theme: 'auto' };
    runInNewContext(boot, {
      get localStorage(): never {
        return blocked();
      },
      document: { documentElement: { dataset } },
    });
    assert.deepEqual(dataset, { theme: 'auto' });
  });
});

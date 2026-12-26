/** The files a phone makes and takes back (`FilesPort`): saved copies, and the study's file. */

import { readSavedPerson } from '../../domain/saved-person.ts';
import type { AnyKind } from '../../domain/kinds.ts';
import type { FilesPort } from '../../domain/store.ts';
import { lock, newCode, unlock } from './locked-file.ts';
import { readWhole, type Engine } from './sealed-file.ts';
import { sealStudyFile } from './study-file.ts';

export function filesOver(engine: Engine, kinds: readonly AnyKind[]): FilesPort {
  return {
    newCode: () => newCode(engine),
    lockCopy: async (person, code) => lock(engine, 'saved-copy', person, code),
    readCopy: async (text) => {
      const file = await readWhole(engine, text, 'saved-copy');
      if (file.status !== 'read') return file;
      return {
        status: 'read',
        value: {
          open: async (code) => {
            const opened = await unlock(engine, file.value, code);
            return opened === null ? null : readSavedPerson(opened.content, kinds);
          },
        },
      };
    },
    sealExport: async (content, keys) => sealStudyFile(engine, content, keys),
  };
}

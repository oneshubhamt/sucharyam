/**
 * Works out the figure's movements on each person, from how they are written in `content/movements/`, and
 * writes them for the app to play (tools/figure/).
 *
 * - npm run figure:movements                     every movement
 * - npm run figure:movements -- bridge quad-set  the ones named
 */

import fs from 'node:fs';
import path from 'node:path';
import { INDEX_FILE, MOVEMENT_NAMES, fileOf, indexFile, movementFile } from '../tools/figure/write.ts';
import { ROOT } from '../tools/repo.ts';

const named = process.argv.slice(2);
const write = (file: string, text: string): void => {
  fs.writeFileSync(path.join(ROOT, 'content', 'figure', file), text, 'utf8');
  console.log(`content/figure/${file}`);
};

for (const name of named.length === 0 ? MOVEMENT_NAMES : named) write(fileOf(name), movementFile(name));
write(INDEX_FILE, indexFile());

/** npm run sounds: writes the app's list of the sounds there are, and says what is still to be made (`tools/sounds.ts`). It makes and buys nothing. */

import fs from 'node:fs';
import { LANGUAGES } from '../source/domain/choices.ts';
import { indexFile, made, nearlyAlike, SOUND_INDEX, wordings } from '../tools/sounds.ts';

fs.writeFileSync(SOUND_INDEX, indexFile(), 'utf8');
for (const lang of LANGUAGES) {
  const [wanted, have] = [wordings(lang), new Set(made(lang))];
  const missing = [...wanted].filter(([key]) => !have.has(key)).map(([, words]) => words);
  const unused = [...have].filter((key) => !wanted.has(key));
  console.log(`${lang}: ${String(wanted.size)} different steps, ${String(missing.length)} without a sound (${String(missing.join('').length)} characters)${unused.length === 0 ? '' : `. No step uses: ${unused.join(', ')}`}`);
}
const alike = nearlyAlike([...wordings('en').values()]);
if (alike.length > 0) console.log(`Perhaps one step, worded twice:\n${alike.map(([one, other]) => `  "${one}"  "${other}"`).join('\n')}`);

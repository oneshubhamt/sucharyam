/**
 * npm run reader: builds the study's reader into dist/reader/, one HTML file for the researcher to keep on her own computer
 * (SECURITY §4). She makes her key with it, and opens the patients' files.
 */

import { buildReader } from '../tools/build-reader.ts';
import { ROOT, relativeTo } from '../tools/repo.ts';

const { file } = await buildReader({ outDir: 'dist/reader' });
console.log(`The study's reader: ${relativeTo(ROOT, file)}. Give the researcher this one file; it opens in Chrome, Edge or Firefox, with no internet.`);

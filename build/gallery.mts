/**
 * Builds the development-only kit gallery into .tmp/gallery/ and serves it from 127.0.0.1 until
 * stopped (BUILD §2). The address chooses the look: `?theme=dark&lang=hi&scale=1.375`.
 */

import { buildGallery } from '../tools/build-gallery.ts';
import { serveFolder } from '../tools/serve.ts';

const built = await buildGallery({ outDir: '.tmp/gallery' });
const served = await serveFolder(built.outDir);
console.log(`The kit gallery: ${served.origin}/  (try ${served.origin}/?theme=dark&lang=hi&scale=1.375). Stop with Ctrl+C.`);

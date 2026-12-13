/**
 * Builds the kit gallery (PLAN §12; BUILD §2): a development-only page that shows every component and
 * chart, in either theme, either language and at any text size, from the address. It is never part of
 * the app: it is built only into a scratch folder under `.tmp/`, never into `dist/`, and the app's
 * build is tested to leave it out.
 */

import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import { KIT_BUNDLING, STYLES_ENTRY, invariant } from './build-app.ts';
import { ROOT, relativeTo } from './repo.ts';

export const GALLERY_ENTRY = 'source/gallery.ts';

export interface GalleryBuild {
  readonly outDir: string;
  /** The page, relative to the output directory. */
  readonly page: string;
  /** Every source file the gallery bundled. */
  readonly inputs: readonly string[];
}

export async function buildGallery({ root = ROOT, outDir }: { readonly root?: string; readonly outDir: string }): Promise<GalleryBuild> {
  const out = path.resolve(root, outDir);
  const place = relativeTo(root, out);
  invariant(place.startsWith('.tmp/'), `Refusing to build the gallery into ${place}: it is built only under .tmp/.`);
  fs.rmSync(out, { recursive: true, force: true });
  const result = await build({
    ...KIT_BUNDLING,
    absWorkingDir: root,
    entryPoints: { gallery: GALLERY_ENTRY, base: STYLES_ENTRY },
    outdir: path.join(out, 'assets'),
    entryNames: '[name]',
  });
  const page = [
    '<!doctype html>',
    '<html lang="en" data-theme="light">',
    '<head>',
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    '<title>Kit gallery</title>',
    '<link rel="stylesheet" href="assets/base.css" />',
    '<script type="module" src="assets/gallery.js"></script>',
    '</head>',
    '<body><div id="app"></div></body>',
    '</html>',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(out, 'index.html'), page, 'utf8');
  return { outDir: out, page: 'index.html', inputs: Object.keys(result.metafile.inputs).sort() };
}

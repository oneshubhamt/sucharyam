/**
 * The kit gallery's entry (PLAN §12): a development-only page, built only under `.tmp/` by
 * `npm run gallery` and the gallery's browser checks, never into the app. The address chooses the look.
 */

import { applyLook, drawGallery, readLook } from './ui/kit/gallery.ts';

const look = readLook(location.search);
applyLook(document.documentElement, look);
const app = document.getElementById('app');
if (app !== null) drawGallery(app, look);

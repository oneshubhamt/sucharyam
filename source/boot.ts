/**
 * The early boot script (BUILD §2). The build inlines it in the page's head, so it runs before the
 * first paint and before anything opens storage. If the person chose light or dark, it puts that onto the
 * page's root element, and stops: everything else about the page comes from their database.
 * It must stay small (`PRODUCTION_LIMITS.bootScriptMaxBytes`).
 */

import { readStartupTheme } from './data/startup-theme.ts';

const theme = readStartupTheme();
if (theme !== null) document.documentElement.dataset['theme'] = theme;

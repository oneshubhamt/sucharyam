/**
 * An accessibility audit run inside a page (PLAN §12, §13; WCAG 2.1 AA), for the kit gallery and the
 * app's screens: every control and image has a name, every touch target is at least 44 CSS pixels and
 * buttons grow with the text size, all text meets its contrast against what is actually behind it, and
 * nothing scrolls sideways or runs off the side of the screen.
 *
 * This module runs in the page: `audit-run.ts` bundles it and adds it to the page, where it sets
 * `window.kitAudit`. The tests import only its types.
 */

export interface Finding {
  readonly check: 'name' | 'target' | 'contrast' | 'overflow';
  readonly where: string;
  readonly detail: string;
}

export interface AuditOptions {
  /** The smallest touch target, in CSS pixels (PLAN §12: 44). */
  readonly minTarget: number;
  /** The text size the page is drawn at; a button's height must grow with it. */
  readonly scale: number;
  /** The contrast normal text needs, and large text (WCAG 2.1 AA: 4.5 and 3). */
  readonly textContrast: number;
  readonly largeTextContrast: number;
}

type Rgba = readonly [number, number, number, number];

/** An element as a person debugging would name it: its tag, id, classes and the start of its text. */
function describeNode(node: Element): string {
  const id = node.id === '' ? '' : `#${node.id}`;
  const classes = typeof node.className === 'string' && node.className !== '' ? `.${node.className.trim().split(/\s+/u).join('.')}` : '';
  const text = node.textContent.trim().slice(0, 30);
  return `${node.tagName.toLowerCase()}${id}${classes}${text === '' ? '' : ` "${text}"`}`;
}

function parse(colour: string): Rgba | null {
  const match = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/u.exec(colour);
  if (match === null) return null;
  const alphaText = match[4];
  const alpha = alphaText === undefined ? 1 : alphaText.endsWith('%') ? Number.parseFloat(alphaText) / 100 : Number.parseFloat(alphaText);
  return [Number(match[1]), Number(match[2]), Number(match[3]), alpha];
}

function over(top: Rgba, bottom: Rgba): Rgba {
  const a = top[3];
  return [top[0] * a + bottom[0] * (1 - a), top[1] * a + bottom[1] * (1 - a), top[2] * a + bottom[2] * (1 - a), 1];
}

function luminance(colour: Rgba): number {
  const [r, g, b] = [colour[0], colour[1], colour[2]].map((part) => {
    const channel = part / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function ratio(one: Rgba, two: Rgba): number {
  const [light, dark] = [luminance(one), luminance(two)].sort((a, b) => b - a);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

/** What is behind an element: its own background and its ancestors', laid over one another. */
function behind(node: Element): Rgba | null {
  const layers: Rgba[] = [];
  for (let at: Element | null = node; at !== null; at = at.parentElement) {
    const colour = parse(getComputedStyle(at).backgroundColor);
    if (colour === null) return null;
    if (colour[3] > 0) layers.push(colour);
    if (colour[3] >= 1) break;
  }
  // Laid from the outermost (the last found) inwards, over white where nothing is opaque.
  return layers.reduceRight<Rgba>((under, layer) => over(layer, under), [255, 255, 255, 1]);
}

/** How see-through an element is, all its ancestors' opacity together. */
function opacityOf(node: Element): number {
  let product = 1;
  for (let at: Element | null = node; at !== null; at = at.parentElement) product *= Number.parseFloat(getComputedStyle(at).opacity);
  return product;
}

function shown(node: Element): boolean {
  return node.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true }) && node.closest('dialog:not([open])') === null;
}

function nameOf(node: Element): string {
  const labelledBy = node.getAttribute('aria-labelledby');
  if (labelledBy !== null) return labelledBy.split(/\s+/u).map((id) => document.getElementById(id)?.textContent ?? '').join(' ').trim();
  const label = node.getAttribute('aria-label');
  if (label !== null && label.trim() !== '') return label.trim();
  if (node instanceof HTMLInputElement || node instanceof HTMLSelectElement || node instanceof HTMLTextAreaElement) {
    return [...(node.labels ?? [])].map((one) => one.textContent).join(' ').trim();
  }
  if (node instanceof HTMLFieldSetElement) return node.querySelector('legend')?.textContent.trim() ?? '';
  return node.textContent.trim();
}

export function auditPage(options: AuditOptions): Finding[] {
  const findings: Finding[] = [];
  // Names: every control, group and image.
  const named = 'a[href], button, input, select, textarea, [role="switch"], [role="group"], fieldset, svg[role="img"], [role="img"], nav, dialog';
  for (const node of document.querySelectorAll(named)) {
    if (!shown(node) && !(node instanceof HTMLDialogElement)) continue;
    if (nameOf(node) === '') findings.push({ check: 'name', where: describeNode(node), detail: 'has no name' });
  }

  // Touch targets: at least the minimum, and a button grows with the text size.
  for (const node of document.querySelectorAll('a[href], button, input, select, textarea')) {
    if (!shown(node)) continue;
    if (node instanceof HTMLAnchorElement && node.parentElement?.tagName === 'P') continue; // a link inside a sentence
    const label = node instanceof HTMLInputElement ? node.labels?.[0] : undefined;
    const box = (label !== undefined && label.contains(node) ? label : node).getBoundingClientRect();
    // The steps of a number line touch each other, and what is picked counts only once it is saved: WCAG 2.2's 24 px (2.5.8) across.
    const across = node.closest('.number-line .steps-line') === null ? options.minTarget : 24;
    if (box.width < across - 0.5 || box.height < options.minTarget - 0.5) {
      findings.push({ check: 'target', where: describeNode(node), detail: `${box.width.toFixed(1)} × ${box.height.toFixed(1)} px` });
    }
    if (node.classList.contains('button') && box.height < options.minTarget * options.scale - 1) {
      findings.push({ check: 'target', where: describeNode(node), detail: `${box.height.toFixed(1)} px tall at ${String(options.scale)} times the text size` });
    }
  }

  // Contrast: every piece of text against what is behind it, in HTML and in charts.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let text = walker.nextNode(); text !== null; text = walker.nextNode()) {
    const parent = text.parentElement;
    if (parent === null || (text.textContent ?? '').trim() === '' || !shown(parent)) continue;
    if (parent.closest(':disabled, [data-specimen], .option:has(input:disabled), style, script') !== null) continue;
    const style = getComputedStyle(parent);
    const isSvg = parent instanceof SVGElement;
    const ink = parse(isSvg ? style.fill : style.color);
    const back = behind(isSvg ? (parent.closest('svg')?.parentElement ?? parent) : parent);
    if (ink === null || back === null) {
      findings.push({ check: 'contrast', where: describeNode(parent), detail: `cannot read ${isSvg ? style.fill : style.color} or its background` });
      continue;
    }
    const seen = over([ink[0], ink[1], ink[2], ink[3] * opacityOf(parent)], back);
    const size = Number.parseFloat(style.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number.parseInt(style.fontWeight, 10) >= 700);
    const needs = large ? options.largeTextContrast : options.textContrast;
    const measured = ratio(seen, back);
    if (measured < needs) findings.push({ check: 'contrast', where: describeNode(parent), detail: `${measured.toFixed(2)} : 1, needs ${String(needs)}` });
  }

  // Nothing scrolls sideways.
  const extra = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (extra > 0) findings.push({ check: 'overflow', where: 'page', detail: `${String(extra)} px wider than the screen` });
  // What is fixed to the screen (the tab bar, the undo line) is cut off without making the page any wider.
  const width = document.documentElement.clientWidth;
  const past = (box: DOMRect): number => (box.width === 0 ? 0 : Math.max(box.right - width, -box.left));
  for (const node of document.querySelectorAll('a[href], button, input, select, textarea, svg')) {
    const by = shown(node) ? past(node.getBoundingClientRect()) : 0;
    if (by > 0.5) findings.push({ check: 'overflow', where: describeNode(node), detail: `${by.toFixed(1)} px past the side of the screen` });
  }
  const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let text = words.nextNode(); text !== null; text = words.nextNode()) {
    const parent = text.parentElement;
    if (parent === null || (text.textContent ?? '').trim() === '' || !shown(parent) || parent.closest('style, script, .spoken') !== null) continue;
    range.selectNodeContents(text);
    const by = past(range.getBoundingClientRect());
    if (by > 0.5) findings.push({ check: 'overflow', where: describeNode(parent), detail: `its words run ${by.toFixed(1)} px past the side of the screen` });
  }

  return findings;
}

/** Whether the focused element shows a ring: its own outline, or its field's when it sits in one. */
export function focusRing(): string | null {
  const focused = document.activeElement;
  if (!(focused instanceof HTMLElement || focused instanceof SVGElement) || focused === document.body) return null;
  for (let at: Element | null = focused, depth = 0; at !== null && depth < 2; at = at.parentElement, depth += 1) {
    const style = getComputedStyle(at);
    if (style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) >= 2) return `outline ${style.outlineWidth}`;
    if (at !== focused && style.boxShadow !== 'none') return 'shadow';
  }
  return 'none';
}

export interface KitAudit {
  readonly auditPage: typeof auditPage;
  readonly focusRing: typeof focusRing;
}

declare global {
  interface Window {
    /** Only where `audit-run.ts` has added this module to the page. */
    readonly kitAudit: KitAudit;
  }
}

Reflect.set(window, 'kitAudit', { auditPage, focusRing } satisfies KitAudit);

/** A table as text that a spreadsheet opens. */

export type Cell = string | number | null;

/**
 * No cell can start a formula (SECURITY §4): what a spreadsheet would run starts with one of these, so it is given an
 * apostrophe, which spreadsheets take for text. Some take the wide signs of East Asian letters for the same, and pass over
 * signs that do not show. A number is written as a number.
 */
function cellText(cell: Cell): string {
  if (cell === null) return '';
  if (typeof cell === 'number') return String(cell);
  const safe = /^[\s\p{Cc}\p{Cf}]*[=+\-@|%]/u.test(cell.normalize('NFKC')) || /^[\t\r\n]/u.test(cell) ? `'${cell}` : cell;
  return `"${safe.replaceAll('"', '""')}"`;
}

/** The mark at the start tells Excel that the letters are UTF-8. */
export function csvText(head: readonly string[], rows: readonly (readonly Cell[])[]): string {
  return `\uFEFF${[head, ...rows].map((row) => row.map(cellText).join(',')).join('\r\n')}\r\n`;
}

/**
 * The words of the study's reader (SECURITY §4), a page of its own on the researcher's computer. It is in English only, as
 * her spreadsheet is; nobody else ever sees it.
 */

import { EDITION } from '../../../domain/edition.ts';

const counted = (n: number, one: string, many: string): string => (n === 1 ? `1 ${one}` : `${String(n)} ${many}`);

export const READER = {
  title: `${EDITION.name}: open the study's files`,
  about: 'Everything here stays on this computer. Nothing is sent anywhere, and nothing is kept once this page is closed.',
  unsupported: 'This browser cannot open the files. Use an up-to-date Chrome, Edge or Firefox.',

  key: '1. Your key',
  'key.line': 'The key file and its 20-digit code open the files. Each is useless without the other, so keep them in two places.',
  'key.choose': 'Choose the key file',
  'key.code': 'The code of the key file',
  'key.code.short': 'The code has 20 digits.',
  'key.open': 'Open the key',
  'key.wrong': 'This code does not open the key file.',
  'key.opened': (id: string) => `The key ${id} is open until this page is closed.`,
  'key.new': 'Make a new key',
  'key.new.line':
    'Only once, before the study begins: one key for you and one as a spare. Every file made for a lost key is lost with it.',
  'key.new.code': 'The code of the new key file. Write it down now: it is not shown again.',
  'key.new.save': 'Save the key file',
  'key.new.public': 'The public line. It is not a secret: it goes into the app, in release.config.ts.',

  files: "2. The patients' files",
  'files.line': 'Choose all the files you have, the earlier ones too: they are compared with each other.',
  'files.choose': 'Choose files',
  'files.none': 'None of these files could be opened.',
  'file.opened': (code: string, check: string) => `${code}: check number ${check}`,
  'file.holds': (answers: number, days: string, made: string) => `${counted(answers, 'answer', 'answers')}${days === '' ? '' : `, ${days}`}. Made ${made}.`,
  'file.other': 'This is not a study file.',
  'file.unreadable': 'This computer could not read this file. Copy it to this computer first, then choose it again.',
  'file.newer': 'A newer version of the app made this file. Get the newest reader.',
  'file.damaged': 'This file is damaged. Ask for it again.',
  'file.not-yours': 'This file was made for another key.',

  look: 'Look into this first',
  'warn.another-phone': (code: string) => `${code} came from more than one phone. Was the phone changed, or was a code given twice?`,
  'warn.another-code': (codes: string, now: string) => `One phone sent the same answers as ${codes}. In the spreadsheet they all stand under ${now}. Was the code corrected?`,
  'warn.shared-phone': (codes: string) => `One phone was set up more than once, as ${codes}. Was it given to someone else?`,
  'warn.began-again': (code: string) => `${code}: the phone was set up again from nothing, as when its data is cleared. The answers from before and after are both in the spreadsheet.`,
  'warn.out-of-order': (code: string) => `${code}: the dates and the numbers of its files do not agree. The phone's clock was wrong, or it went back to older data.`,
  'warn.changed': (code: string, n: number) => `${code}: ${counted(n, 'answer has', 'answers have')} changed since an earlier file, for days that were already over.`,
  'warn.unread': (code: string, n: number) => `${code}: the phone could not read ${counted(n, 'entry', 'entries')} of its own, and left them out.`,
  'warn.no-plan': (code: string, n: number) => `${code}: what the plan had asked for is not known for ${counted(n, 'answer', 'answers')}, so those cells are empty.`,

  table: '3. The spreadsheet',
  'table.line': 'One row for each answer, from the last file of each phone. It is not encrypted: keep it where your protocol says.',
  'table.save': 'Save the spreadsheet',
} as const;

/**
 * Production limits: caps on counts and sizes, each with its reason.
 *
 * This file is the authority (BUILD §2). Product thresholds (what the app judges or shows) live in
 * `source/core/rules.ts`; engineering caps and budgets live in `contracts/`.
 *
 * As in `rules.ts`, the values and their notes are separate so that only the values ship; the notes'
 * type has every key, so a cap without its reason is a compile error.
 */

export const PRODUCTION_LIMITS = {
  bootScriptMaxBytes: 1000,
  diagnosticsErrors: 200,
  profileNameMaxChars: 40,
  profileNameMaxBytes: 480,
  versionVectorMaxDevices: 32,
  occurrenceKeyMaxChars: 120,
  libraryIdMaxChars: 64,
  libraryVersionMax: 9999,
  exerciseNameMaxChars: 120,
  planLevelsMax: 20,
  sessionSetsMax: 100,
  sessionEachMax: 100_000,
  studyCodeMaxChars: 12,
  studyCodeMaxDigits: 6,
  studyLogsMax: 20,
  localMarkerMaxChars: 8192,
  storageHealthMaxProfiles: 32,
  sealedStepBytes: 256,
  sealedNonceBytes: 12,
  sealedTagBytes: 16,
  codeBytes: 12,
  keyBits: 256,
  copyCodeDigits: 20,
  codeRounds: 600_000,
  codeRoundsMax: 10_000_000,
  codeSaltBytes: 16,
  checkNumberDigits: 8,
  fileMaxBytes: 100_000_000,
  fileEntriesMax: 1_000_000,
  downloadAddressMs: 60_000,
  savedCounterMax: 1_000_000_000_000,
  studyKeysMax: 4,
  keptDatabasesMax: 100,
  databaseOpenTimeoutMs: 2500,
  tapAfterLiftMs: 1000,
  databaseOpenAttempts: 2,
  workerKeepMaxPaths: 500,
  updateCheckMinMs: 3_600_000,
} as const;

export type LimitId = keyof typeof PRODUCTION_LIMITS;

export interface LimitNote {
  readonly unit: 'chars' | 'digits' | 'bits' | 'bytes' | 'entries' | 'count' | 'milliseconds' | 'attempts';
  readonly reason: string;
}

export const LIMIT_NOTES: { readonly [K in LimitId]: LimitNote } = {
  bootScriptMaxBytes: {
    unit: 'bytes',
    reason:
      'The early boot script is inlined in the page and runs before the first paint on every start. ' +
      'It reads one word and sets one attribute; anything larger means it has pulled in code it should not.',
  },
  diagnosticsErrors: {
    unit: 'entries',
    reason: 'Copy diagnostics holds the last 200 errors (BUILD §2): enough to see a pattern, small enough to paste.',
  },
  profileNameMaxChars: {
    unit: 'chars',
    reason:
      'A profile name is a first name or a word like "Maa", shown in a list. Forty characters fit any real name ' +
      'and keep a mistaken paste out of their database.',
  },
  profileNameMaxBytes: {
    unit: 'bytes',
    reason:
      'Accents can be piled on one letter without end, so counting characters alone caps nothing. Forty full Devanagari ' +
      'syllables of twelve bytes fit, and every name is stored at the length of the longest (SECURITY §3).',
  },
  versionVectorMaxDevices: {
    unit: 'entries',
    reason:
      "Every record carries one counter per device that changed it (DATA §2). A family uses two or three devices per " +
      "person, and the sync engine drops devices dead for 30 days, so a vector longer than this was not written by this app.",
  },
  occurrenceKeyMaxChars: {
    unit: 'chars',
    reason:
      'An occurrence key is a plan item, a day and a slot joined by colons (PLAN §9): two ids of at most a few dozen ' +
      'characters and a date. A longer one was not written by this app.',
  },
  libraryIdMaxChars: {
    unit: 'chars',
    reason: 'The id of a measure, an exercise or a plan is a few plain words joined by hyphens. A longer one was not written by this app.',
  },
  libraryVersionMax: {
    unit: 'count',
    reason: 'A checked exercise or plan gets a new version when it changes, a handful of times in its life. A larger number was not written by this app.',
  },
  exerciseNameMaxChars: {
    unit: 'chars',
    reason: "In the study's file, for the spreadsheet: three times the longest name in the library. Anything longer was not written by this app.",
  },
  planLevelsMax: {
    unit: 'count',
    reason: 'A programme moves on through a handful of levels (RESEARCH §2). A higher one was not written by this app.',
  },
  sessionSetsMax: {
    unit: 'count',
    reason: 'A programme asks for a few sets of an exercise. A hundred leaves room for any plan and refuses a slip of the finger.',
  },
  sessionEachMax: {
    unit: 'count',
    reason:
      "How much each set held, in the exercise's own unit: repetitions, seconds or metres. A hundred thousand covers a day's " +
      'walk in metres or in seconds; more is a slip of the finger.',
  },
  studyCodeMaxChars: {
    unit: 'chars',
    reason:
      'A study code is a few letters and a number, such as TKR-012. Twelve characters fit a prefix, a year and a number, ' +
      'and leave little room for a name.',
  },
  studyCodeMaxDigits: {
    unit: 'digits',
    reason:
      'The patient\'s phone holds nothing that says who they are (RESEARCH §3). A mobile number has ten digits and an ' +
      'Aadhaar number twelve, so a code with more than six is refused as one of those typed by mistake.',
  },
  studyLogsMax: {
    unit: 'entries',
    reason: 'A setup turns on a few optional logs (weekly steps first); a longer list was not written by this app.',
  },
  localMarkerMaxChars: {
    unit: 'chars',
    reason:
      'The storage-health marker is small JSON in localStorage. A longer value was not written by this app, so it is ' +
      'held unread rather than parsed.',
  },
  storageHealthMaxProfiles: {
    unit: 'entries',
    reason: 'The storage-health marker keeps one line per profile on the device; a family has a handful.',
  },
  sealedStepBytes: {
    unit: 'bytes',
    reason:
      'An encrypted content is padded to a multiple of this, so its length does not tell what is in it (SECURITY §3). A ' +
      'measurement and a session fit in two steps; a larger step would take a heavy year past the budget for a person\'s data.',
  },
  sealedNonceBytes: {
    unit: 'bytes',
    reason:
      'The length of nonce AES-GCM is made for (NIST SP 800-38D, §8.2.2). It is random and new for every write; at that ' +
      'length one key is good for four thousand million writes, more than any person makes.',
  },
  sealedTagBytes: {
    unit: 'bytes',
    reason: "AES-GCM's full tag, 128 bits: what shows that a content, or anything bound to it, was changed.",
  },
  codeBytes: {
    unit: 'bytes',
    reason:
      'A keyed code stands in for a kind, a day or an occurrence: HMAC-SHA-256 cut to 96 bits. The chance that any two of a ' +
      'million codes are the same is under one in 10^17. Each is stored twice, in the entry and in its index, so a byte more ' +
      "costs a heavy year 66 KB of the budget for a person's data.",
  },
  keyBits: {
    unit: 'bits',
    reason: 'AES-256 (owner, 22 Dec 2026: strong encryption at rest).',
  },
  copyCodeDigits: {
    unit: 'digits',
    reason:
      'The code that opens a saved copy (SECURITY §4): twenty random digits, in five groups of four. That is 66 bits, which, stretched as ' +
      'below, nobody can try through; and digits are the same on every keyboard and in every language.',
  },
  codeRounds: {
    unit: 'count',
    reason:
      'How often PBKDF2-SHA-256 stretches a code: what OWASP asks for. A phone takes a second or so, once for each file; whoever ' +
      'guesses pays it for every guess.',
  },
  codeRoundsMax: {
    unit: 'count',
    reason: 'A later version may stretch more, and its files still open here. More than this was not written by the app, and would hold the phone up for minutes.',
  },
  codeSaltBytes: {
    unit: 'bytes',
    reason: 'A random salt for each file, 128 bits as NIST SP 800-132 asks, so that nothing worked out for one file helps with another.',
  },
  checkNumberDigits: {
    unit: 'digits',
    reason:
      "The check number of a study file (SECURITY §4), written by hand on the patient's form. Eight digits tell any two of a " +
      "study's files apart but for one chance in a hundred million, and are short enough to copy without a slip.",
  },
  fileMaxBytes: {
    unit: 'bytes',
    reason: 'A heavy year in a file is about 6 MB. One of more than 100 MB was not written by this app, and reading it could stop a phone.',
  },
  downloadAddressMs: {
    unit: 'milliseconds',
    reason: 'The browser reads a file it saves after the tap, and a slow phone takes a while over a large one; then its memory is given back.',
  },
  savedCounterMax: {
    unit: 'count',
    reason: 'A saved copy whose counters stand higher was not written by this app: a thousand saves a day for a million years are fewer. Near the last whole number there is, a person brought back could save nothing more.',
  },
  fileEntriesMax: {
    unit: 'entries',
    reason: 'A heavy year is about 11,000 entries (`tools/budgets.ts`), so a million is more than a lifetime. A longer list was not written by this app.',
  },
  studyKeysMax: {
    unit: 'entries',
    reason: "A study file opens with the researcher's key and a spare (SECURITY §4). Room for two more, should another researcher join.",
  },
  keptDatabasesMax: {
    unit: 'entries',
    reason: 'Each time a saved copy is put back, what was there before is kept (DATA §2). That happens a few times in a life; a longer list was not written by this app.',
  },
  tapAfterLiftMs: {
    unit: 'milliseconds',
    reason:
      'After a finger lifts, nothing is drawn anew until its tap has arrived, or for this long where none comes. A busy ' +
      'phone sends the tap later than the lift (0.3 seconds were seen), and a button drawn anew in between never gets it.',
  },
  databaseOpenTimeoutMs: {
    unit: 'milliseconds',
    reason:
      'Opening IndexedDB can hang when another tab holds an old connection or the browser is busy. After this long ' +
      "the attempt is given up and tried once more, so start-up says what is wrong instead of waiting (Study Director's persistence).",
  },
  databaseOpenAttempts: {
    unit: 'attempts',
    reason: 'One retry clears a slow first open after the browser wakes; a second failure is reported, not hidden.',
  },
  workerKeepMaxPaths: {
    unit: 'entries',
    reason:
      'The page tells the service worker which files it fetched before the worker was there. The app has a few dozen files; ' +
      'a longer list was not sent by this app, so it is ignored.',
  },
  updateCheckMinMs: {
    unit: 'milliseconds',
    reason:
      'A browser looks for a new version when the app is opened, but an installed app can stay open for days. Coming back to ' +
      'it looks again, at most once an hour, so a new version is found the same day without a request on every return.',
  },
};

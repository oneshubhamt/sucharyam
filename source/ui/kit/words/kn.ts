/**
 * Every word the app shows, in Kannada (BUILD §1, rule 7), for the owner's sister's patients in Udupi
 * (owner, 16 Dec 2026). Everyday spoken Kannada, the words a person would say aloud (PLAN §6), addressing
 * them respectfully. Typed as `WordList`, so a key missing from here, or one that English
 * does not have, is a compile error.
 *
 * DRAFT (package S.1): written by an AI session and not yet read by a native reader. The owner arranges
 * that review; until it is done, no patient is to be given the app in Kannada. The shared words: ಸೇವ್ for
 * save, ಮಾಹಿತಿ for data, ಆವೃತ್ತಿ for version, ಸೆಟ್ಟಿಂಗ್ಸ್, ಒತ್ತು for tap, ಮೊದಲಿನಂತೆ ಮಾಡಿ for undo, ಅಧ್ಯಯನ for a
 * study, ಫಿಸಿಯೋ for a physiotherapist, ಆ್ಯಪ್ for app.
 */

import type { WordList } from './words.ts';

export const kn: WordList = {
  'app.name': 'Sucharyam',
  'app.description': 'ಊಟ, ವ್ಯಾಯಾಮ ಮತ್ತು ದಿನದ ಯೋಜನೆ, ಕುಟುಂಬದ ಪ್ರತಿಯೊಬ್ಬರಿಗೂ. ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆಯೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',

  'language.hi': 'हिंदी',
  'language.en': 'English',
  'language.kn': 'ಕನ್ನಡ',

  'firstRun.who': 'ಇದು ಯಾರಿಗಾಗಿ?',
  'firstRun.back': 'ಹಿಂದೆ',
  'firstRun.saving': 'ಸಿದ್ಧವಾಗುತ್ತಿದೆ',
  'firstRun.failed': 'ಇಲ್ಲಿ ಸೇವ್ ಮಾಡಲು ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'profile.defaultName': 'ನಾನು',

  'presentation.gym': 'ಜಿಮ್',
  'presentation.gym.line': 'ಸೆಟ್‌ಗಳನ್ನು ಬೇಗ ಬರೆದಿಡಿ, ನಿಮ್ಮ ಪ್ರಗತಿ ನೋಡಿ.',
  'presentation.everything': 'ಎಲ್ಲವೂ',
  'presentation.everything.line': 'ಊಟ, ವ್ಯಾಯಾಮ ಮತ್ತು ಪೋಷಕಾಂಶಗಳು, ಪೂರ್ತಿ ವಿವರಗಳೊಂದಿಗೆ.',
  'presentation.simple': 'ಸರಳ',
  'presentation.simple.line': 'ತುಂಬಾ ದೊಡ್ಡ ಅಕ್ಷರಗಳು, ಪ್ರತಿ ಕೆಲಸಕ್ಕೂ ಒಮ್ಮೆ ಒತ್ತಿದರೆ ಸಾಕು.',

  'place.tabs': 'ಪುಟಗಳು',
  'place.today': 'ಇಂದು',
  'place.food': 'ಊಟ',
  'place.training': 'ವ್ಯಾಯಾಮ',
  'place.lifts': 'ಎಕ್ಸರ್‌ಸೈಜ್',
  'place.body': 'ದೇಹ',
  'place.more': 'ಇನ್ನಷ್ಟು',
  'place.food.line': 'ನಿಮ್ಮ ಊಟದ ಸಮಯಗಳು, ನಿಮ್ಮ ಆಯ್ಕೆಗಳು ಮತ್ತು ಆಹಾರಗಳ ಪಟ್ಟಿ ಇಲ್ಲಿರುತ್ತವೆ.',
  'place.training.line': 'ನಿಮ್ಮ ಎಕ್ಸರ್‌ಸೈಜ್‌ಗಳು ಮತ್ತು ಅವುಗಳ ಚಾರ್ಟ್‌ಗಳು ಇಲ್ಲಿರುತ್ತವೆ.',
  'place.body.line': 'ನಿಮ್ಮ ತೂಕ ಮತ್ತು ಅಳತೆಗಳು ಇಲ್ಲಿರುತ್ತವೆ.',
  'place.more.settings': 'ಸೆಟ್ಟಿಂಗ್ಸ್',

  'section.slots': 'ನಿಮ್ಮ ದಿನ',
  'section.slots.line': 'ನಿಮ್ಮ ದಿನದ ಕೆಲಸಗಳು ಇಲ್ಲಿರುತ್ತವೆ, ಈಗ ಮಾಡಬೇಕಾದದ್ದು ಮೊದಲು.',
  'section.workout': 'ವ್ಯಾಯಾಮ',
  'section.workout.line': 'ನಿಮ್ಮ ವ್ಯಾಯಾಮ ಇಲ್ಲಿರುತ್ತದೆ: ಸೆಟ್ ಬರೆಯಿರಿ, ಹಿಂದಿನದನ್ನು ಮತ್ತೆ ಸೇರಿಸಿ, ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
  'section.muscle-map': 'ಸ್ನಾಯುಗಳು',
  'section.muscle-map.line': 'ಈ ವಾರ ವ್ಯಾಯಾಮ ಮಾಡಿದ ಸ್ನಾಯುಗಳು ಇಲ್ಲಿ ಕಾಣುತ್ತವೆ.',
  'section.week-plan': 'ಈ ವಾರ',
  'section.week-plan.line': 'ವಾರದ ಯೋಜನೆ, ಸ್ನಾಯುಗಳ ಪ್ರಕಾರ, ಇಲ್ಲಿರುತ್ತದೆ.',
  'section.nutrients': 'ಪೋಷಕಾಂಶಗಳು',
  'section.nutrients.line': 'ಇಂದಿನ ಮತ್ತು ಈ ವಾರದ ಪೋಷಕಾಂಶಗಳು ಇಲ್ಲಿರುತ್ತವೆ.',

  'simple.today': 'ಇಂದು',
  'simple.day-strip': 'ನನ್ನ ದಿನ',
  'simple.day-cards': 'ಈಗ',
  'simple.day-cards.line': 'ಶೀಘ್ರದಲ್ಲೇ ಬರುತ್ತದೆ',
  'simple.done': 'ಆಯಿತು',
  'simple.partly': 'ಸ್ವಲ್ಪ ಆಯಿತು',
  'simple.not-today': 'ಇಂದು ಬೇಡ',
  'simple.to-come': 'ಇನ್ನೂ ಬಾಕಿ ಇದೆ',
  'simple.family': 'ಕುಟುಂಬದವರಿಗೆ',
  'simple.study-door': 'ಫಿಸಿಯೋ ಅವರಿಗೆ',
  'simple.door.line': 'ಇದರಿಂದ ಆ್ಯಪ್ ಬದಲಾಗುತ್ತದೆ',
  'simple.door.back': 'ನನ್ನ ದಿನಕ್ಕೆ ಹಿಂತಿರುಗಿ',
  'simple.door.open': 'ಸೆಟ್ಟಿಂಗ್ಸ್ ತೆರೆಯಿರಿ',

  'settings.title': 'ಸೆಟ್ಟಿಂಗ್ಸ್',
  'settings.back': 'ಹಿಂದೆ',
  'settings.language': 'ಭಾಷೆ',
  'settings.theme': 'ಪರದೆಯ ಬಣ್ಣ',
  'theme.auto': 'ಫೋನ್‌ನಲ್ಲಿರುವಂತೆ',
  'theme.light': 'ತಿಳಿ',
  'theme.dark': 'ಗಾಢ',
  'settings.size': 'ಅಕ್ಷರಗಳ ಗಾತ್ರ',
  'settings.smaller': 'ಚಿಕ್ಕದಾಗಿ ಮಾಡಿ',
  'settings.larger': 'ದೊಡ್ಡದಾಗಿ ಮಾಡಿ',
  'settings.who': 'ಯಾರಿಗಾಗಿ',
  'settings.who.line': 'ಇದರಿಂದ ಪುಟಗಳು, ‘ಇಂದು’ ಪುಟ ಮತ್ತು ಅಕ್ಷರಗಳ ಗಾತ್ರ ಬದಲಾಗುತ್ತವೆ.',
  'settings.readOnly': 'ಇವರ ಮಾಹಿತಿಯನ್ನು Sucharyam ನ ಹೊಸ ಆವೃತ್ತಿ ಸೇವ್ ಮಾಡಿದೆ. ಸೆಟ್ಟಿಂಗ್ಸ್ ಬದಲಿಸಲು ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ.',

  'setup.title': 'ಬೇರೆಯವರಿಗಾಗಿ ಸಿದ್ಧಪಡಿಸಿ',
  'setup.row.line': 'ಅಧ್ಯಯನಕ್ಕಾಗಿ: ಅದರ ಕೋಡ್, ಆಪರೇಷನ್ ದಿನಾಂಕ ಮತ್ತು ಏನೇನು ಬರೆದಿಡಬೇಕು.',
  'setup.study': 'ಅಧ್ಯಯನಕ್ಕಾಗಿ',
  'setup.code': 'ಅಧ್ಯಯನದ ಕೋಡ್',
  'setup.code.hint': 'ಅಧ್ಯಯನದ ಕೋಡ್ ಮಾತ್ರ. ಹೆಸರು, ಫೋನ್ ನಂಬರ್ ಅಥವಾ ಆಸ್ಪತ್ರೆಯ ನಂಬರ್ ಬರೆಯಬೇಡಿ.',
  'setup.code.wrong': 'ಕೋಡ್ ಅನ್ನು ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರಗಳು ಮತ್ತು ಸಂಖ್ಯೆಯಲ್ಲಿ ಬರೆಯಿರಿ, ಉದಾಹರಣೆಗೆ TKR-012. ಹೆಚ್ಚೆಂದರೆ ಆರು ಅಂಕಿಗಳಿರಲಿ.',
  'setup.operation': 'ಆಪರೇಷನ್ ದಿನಾಂಕ',
  'setup.operation.hint': 'ವ್ಯಾಯಾಮಗಳು ಈ ದಿನಾಂಕಕ್ಕೆ ತಕ್ಕಂತೆ ಇದ್ದರೆ ಮಾತ್ರ.',
  'setup.operation.wrong': 'ಇಂದಿನಿಂದ ಒಂದು ವರ್ಷದ ಒಳಗಿನ ದಿನಾಂಕ ಆರಿಸಿ, ಅಥವಾ ಖಾಲಿ ಬಿಡಿ.',
  'setup.logs': 'ಇನ್ನೇನು ಬರೆದಿಡಬೇಕು',
  'setup.save': 'ಸೇವ್ ಮಾಡಿ',
  'setup.change': 'ಬದಲಿಸಿ',
  'setup.remove': 'ಅಧ್ಯಯನಕ್ಕಾಗಿ ಅಲ್ಲ',
  'setup.handover': 'ಫೋನ್ ಅವರಿಗೆ ಕೊಡಿ',
  'setup.none': 'ಏನೂ ಇಲ್ಲ',
  'setup.held': 'ಈ ಸಿದ್ಧತೆಯನ್ನು Sucharyam ನ ಹೊಸ ಆವೃತ್ತಿ ಸೇವ್ ಮಾಡಿದೆ. ನೋಡಲು ಅಥವಾ ಬದಲಿಸಲು ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ.',
  'log.weekly-steps': 'ಪ್ರತಿ ವಾರದ ಹೆಜ್ಜೆಗಳು',

  'undo.button': 'ಮೊದಲಿನಂತೆ ಮಾಡಿ',
  'undo.lang': 'ಭಾಷೆ ಬದಲಾಗಿದೆ.',
  'undo.theme': 'ಪರದೆಯ ಬಣ್ಣ ಬದಲಾಗಿದೆ.',
  'undo.scale': 'ಅಕ್ಷರಗಳ ಗಾತ್ರ ಬದಲಾಗಿದೆ.',
  'undo.presentation': 'ಪುಟಗಳು ಬದಲಾಗಿವೆ.',
  'undo.setup': 'ಅಧ್ಯಯನದ ಸಿದ್ಧತೆ ಸೇವ್ ಆಗಿದೆ.',
  'undo.setup-removed': 'ಅಧ್ಯಯನದ ಸಿದ್ಧತೆ ತೆಗೆದುಹಾಕಲಾಗಿದೆ.',
  'undo.failed': 'ಮೊದಲಿನಂತೆ ಮಾಡಲು ಆಗಲಿಲ್ಲ: ಅಷ್ಟರಲ್ಲಿ ಇದು ಬದಲಾಗಿತ್ತು.',
  'save.failed': 'ಸೇವ್ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',

  'start.choose': 'Sucharyam ಅನ್ನು ಯಾರು ಬಳಸುತ್ತಿದ್ದೀರಿ?',
  'start.cleared': 'ಬ್ರೌಸರ್ ಇಲ್ಲಿ ಸೇವ್ ಆಗಿದ್ದ ಮಾಹಿತಿಯನ್ನು ಅಳಿಸಿದೆ',
  'start.cleared.line':
    'ಇಲ್ಲಿ ಬರೆದಿದ್ದೆಲ್ಲ ಹೋಗಿದೆ, ಅದರ ಪ್ರತಿ ಈಗ ಇಲ್ಲ. ಕುಟುಂಬದವರು ಬರೆದ ಯೋಜನೆಗಳು ಆ್ಯಪ್ ಜೊತೆಗೆ ಮತ್ತೆ ಬರುತ್ತವೆ.',
  'start.again': 'ಮತ್ತೆ ಶುರು ಮಾಡಿ',
  'start.stopped': 'Sucharyam ಗೆ ತನ್ನ ಮಾಹಿತಿ ತೆರೆಯಲು ಆಗುತ್ತಿಲ್ಲ',
  'start.stopped.damaged': 'ಸೇವ್ ಆಗಿದ್ದ ಮಾಹಿತಿ ಹಾಳಾಗಿದೆ. ಏನನ್ನೂ ಬದಲಿಸಿಲ್ಲ.',
  'start.stopped.old-layout': 'ಸೇವ್ ಆಗಿರುವ ಮಾಹಿತಿಯನ್ನು ಈ ಆವೃತ್ತಿಗೆ ಓದಲು ಆಗುವುದಿಲ್ಲ. ಏನನ್ನೂ ಬದಲಿಸಿಲ್ಲ.',
  'start.stopped.blocked': 'Sucharyam ಇನ್ನೊಂದು ಟ್ಯಾಬ್‌ನಲ್ಲೂ ತೆರೆದಿದೆ, ಮಾಹಿತಿ ಅದರ ಬಳಿ ಇದೆ. ಅದನ್ನು ಮುಚ್ಚಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'start.stopped.unavailable': 'ಈ ಬ್ರೌಸರ್ ಇಲ್ಲಿ ಏನನ್ನೂ ಸೇವ್ ಮಾಡಲು Sucharyam ಗೆ ಬಿಡುತ್ತಿಲ್ಲ, ಪ್ರೈವೇಟ್ ವಿಂಡೋದಲ್ಲಿ ಆಗುವಂತೆ.',
  'start.stopped.missing': 'ಸೇವ್ ಆಗಿದ್ದ ಮಾಹಿತಿ ಇಲ್ಲಿ ಇಲ್ಲ.',
  'start.error': 'Sucharyam ಶುರುವಾಗುವಾಗ ಏನೋ ತೊಂದರೆ ಆಯಿತು.',
  'start.retry': 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
  'start.held': 'ಈ ಸೆಟ್ಟಿಂಗ್ಸ್ ಅನ್ನು Sucharyam ನ ಹೊಸ ಆವೃತ್ತಿ ಸೇವ್ ಮಾಡಿದೆ. ತೆರೆಯಲು ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ.',
  'start.incomplete': 'ಇವುಗಳಲ್ಲಿ ಕೆಲವು ಸೆಟ್ಟಿಂಗ್ಸ್ ಸಿಗಲಿಲ್ಲ, ಆದ್ದರಿಂದ Sucharyam ಗೆ ಇವನ್ನು ತೋರಿಸಲು ಆಗುವುದಿಲ್ಲ.',

  'notice.read-only': 'ಈ ಮಾಹಿತಿಯನ್ನು Sucharyam ನ ಹೊಸ ಆವೃತ್ತಿ ಸೇವ್ ಮಾಡಿದೆ. ಬದಲಾವಣೆ ಮಾಡಲು ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ.',
  'notice.device-read-only': 'ಇಲ್ಲಿನ ಜನರ ಪಟ್ಟಿಯನ್ನು Sucharyam ನ ಹೊಸ ಆವೃತ್ತಿ ಸೇವ್ ಮಾಡಿದೆ. ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ.',
  'notice.behind': 'ಇಲ್ಲಿರುವ ಮಾಹಿತಿ ಕೊನೆಯ ಬಾರಿ ಸೇವ್ ಆದದ್ದಕ್ಕಿಂತ ಹಳೆಯದು: ಬ್ರೌಸರ್ ಹಳೆಯ ಪ್ರತಿಯನ್ನು ಮರಳಿ ತಂದಿರಬಹುದು.',
  'notice.persistence': 'ಜಾಗ ಕಡಿಮೆಯಾದರೆ ಬ್ರೌಸರ್ Sucharyam ನ ಮಾಹಿತಿಯನ್ನು ಅಳಿಸಬಹುದು.',
  'notice.close': 'ಮುಚ್ಚಿ',
  'notice.update': 'ಹೊಸ ಆವೃತ್ತಿ ಸಿದ್ಧವಾಗಿದೆ.',
  'notice.update.apply': 'ಅಪ್‌ಡೇಟ್ ಮಾಡಿ',
  'notice.updating': 'ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತಿದೆ…',

  'kit.less': 'ಕಡಿಮೆ',
  'kit.more': 'ಹೆಚ್ಚು',
  'kit.close': 'ಮುಚ್ಚಿ',
  'kit.search': 'ಹುಡುಕಿ',

  'unsupported.title': 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ Sucharyam ನಡೆಯುವುದಿಲ್ಲ',
  'unsupported.missing': (names: string) => `ಇದರಲ್ಲಿ ${names} ಇಲ್ಲ.`,
  'unsupported.update': 'ಬ್ರೌಸರ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ, ಅಥವಾ Sucharyam ಅನ್ನು ಬೇರೆ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ.',
};

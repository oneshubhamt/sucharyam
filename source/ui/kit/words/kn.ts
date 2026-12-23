/**
 * Every word the app shows, in Kannada (BUILD §1, rule 7), for the owner's sister's patients in Udupi
 * (owner, 16 Dec 2026). Everyday spoken Kannada, the words a person would say aloud (PLAN §6), addressing
 * them respectfully. Typed as `WordList`, so a key missing from here, or one that English
 * does not have, is a compile error.
 *
 * Every line added or edited goes through the blind review (docs/LANGUAGE.md); all of them did on
 * 22 Dec 2026. NO NATIVE READER HAS BEEN THROUGH THEM YET: the owner arranges it, and until it is done
 * no patient is to be given the app in Kannada. One word for one idea: ಸೇವ್ for save (ಉಳಿಸು can be heard as
 * saving a life), ಮಾಹಿತಿ for data, ಆವೃತ್ತಿ for version, ಸೆಟ್ಟಿಂಗ್ಸ್, ಇವತ್ತು for today, ಪುಟ for a page of the app
 * and ಸ್ಕ್ರೀನ್ for the display, ವ್ಯಾಯಾಮ for exercise, ವೇಟ್ಸ್ for lifts, ಸಂಶೋಧನೆ for the study (ಅಧ್ಯಯನ reads as
 * schoolwork), ವಿವರಗಳು for its setup, ಕುಟುಂಬದವರು for family, ಫಿಸಿಯೋ, ಒತ್ತು for tap, ಮೊದಲಿನಂತೆ ಮಾಡಿ for undo, ಆ್ಯಪ್.
 * A case ending never hangs on the app's Latin name: Sucharyam ಆ್ಯಪ್‌ಗೆ, not Sucharyam ಗೆ.
 */

import type { WordList } from './words.ts';

export const kn: WordList = {
  'app.name': 'Sucharyam',
  'app.description': 'ಕುಟುಂಬದ ಪ್ರತಿಯೊಬ್ಬರಿಗೂ ಊಟ-ತಿಂಡಿ, ವ್ಯಾಯಾಮ ಮತ್ತು ದಿನದ ಯೋಜನೆ. ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆಯೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',

  'language.hi': 'हिंदी',
  'language.en': 'English',
  'language.kn': 'ಕನ್ನಡ',

  'firstRun.who': 'ಈ ಆ್ಯಪ್ ಯಾರಿಗಾಗಿ?',
  'firstRun.back': 'ಹಿಂದಕ್ಕೆ',
  'firstRun.saving': 'ಸಿದ್ಧವಾಗುತ್ತಿದೆ',
  'firstRun.failed': 'ಇಲ್ಲಿ ಸೇವ್ ಮಾಡಲು ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'profile.defaultName': 'ನಾನು',

  'presentation.gym': 'ಜಿಮ್',
  'presentation.gym.line': 'ಸೆಟ್‌ಗಳನ್ನು ಬೇಗ ಬರೆದಿಡಿ, ನಿಮ್ಮ ಪ್ರಗತಿ ನೋಡಿ.',
  'presentation.everything': 'ಎಲ್ಲವೂ',
  'presentation.everything.line': 'ಆಹಾರ, ವ್ಯಾಯಾಮ ಮತ್ತು ಪೋಷಕಾಂಶಗಳ ಪೂರ್ತಿ ವಿವರ.',
  'presentation.simple': 'ಸರಳ',
  'presentation.simple.line': 'ತುಂಬಾ ದೊಡ್ಡ ಅಕ್ಷರಗಳು. ಪ್ರತಿ ಕೆಲಸಕ್ಕೂ ಒಮ್ಮೆ ಒತ್ತಿದರೆ ಸಾಕು.',

  'place.tabs': 'ಪುಟಗಳು',
  'place.today': 'ಇವತ್ತು',
  'place.food': 'ಆಹಾರ',
  'place.training': 'ವ್ಯಾಯಾಮ',
  'place.lifts': 'ವೇಟ್ಸ್',
  'place.body': 'ದೇಹ',
  'place.more': 'ಇತರೆ',
  'place.food.line': 'ಊಟ-ತಿಂಡಿಯ ಸಮಯಗಳು, ನಿಮ್ಮ ಆಯ್ಕೆಗಳು ಮತ್ತು ಆಹಾರಗಳ ಪಟ್ಟಿ ಇಲ್ಲಿ ಬರಲಿವೆ.',
  'place.training.line': 'ನಿಮ್ಮ ವೇಟ್ಸ್ ವ್ಯಾಯಾಮಗಳು ಮತ್ತು ಅವುಗಳ ಚಾರ್ಟ್‌ಗಳು ಇಲ್ಲಿ ಬರಲಿವೆ.',
  'place.body.line': 'ನಿಮ್ಮ ತೂಕ ಮತ್ತು ದೇಹದ ಅಳತೆಗಳು ಇಲ್ಲಿ ಬರಲಿವೆ.',
  'place.more.settings': 'ಸೆಟ್ಟಿಂಗ್ಸ್',

  'section.slots': 'ನಿಮ್ಮ ದಿನ',
  'section.slots.line': 'ಯಾವ ಸಮಯಕ್ಕೆ ಏನು ತಿನ್ನಬೇಕು, ಏನು ಮಾಡಬೇಕು ಎಂಬುದು ಇಲ್ಲಿ ಬರಲಿದೆ. ಈಗಿನದು ಮೊದಲು ಕಾಣುತ್ತದೆ.',
  'section.workout': 'ವ್ಯಾಯಾಮ',
  'section.workout.line': 'ನಿಮ್ಮ ವ್ಯಾಯಾಮ ಇಲ್ಲಿ ಬರಲಿದೆ: ಸೆಟ್ ಬರೆದಿಡಬಹುದು, ಹಿಂದಿನ ಸೆಟ್ ಅನ್ನೇ ಮತ್ತೆ ಸೇರಿಸಬಹುದು ಅಥವಾ ಟೈಪ್ ಮಾಡಬಹುದು.',
  'section.muscle-map': 'ಸ್ನಾಯುಗಳು',
  'section.muscle-map.line': 'ಈ ವಾರ ಯಾವ ಸ್ನಾಯುಗಳಿಗೆ ವ್ಯಾಯಾಮ ಆಗಿದೆ ಎಂಬುದು ಇಲ್ಲಿ ಬರಲಿದೆ.',
  'section.week-plan': 'ಈ ವಾರ',
  'section.week-plan.line': 'ಯಾವ ಸ್ನಾಯುವಿಗೆ ಯಾವ ವ್ಯಾಯಾಮ ಎಂಬ ಈ ವಾರದ ಯೋಜನೆ ಇಲ್ಲಿ ಬರಲಿದೆ.',
  'section.nutrients': 'ಪೋಷಕಾಂಶಗಳು',
  'section.nutrients.line': 'ಇವತ್ತಿನ ಮತ್ತು ಈ ವಾರದ ಪೋಷಕಾಂಶಗಳ ವಿವರ ಇಲ್ಲಿ ಬರಲಿದೆ.',

  'simple.today': 'ಇವತ್ತು',
  'simple.day-strip': 'ನನ್ನ ದಿನ',
  'simple.day-cards': 'ಈಗ',
  'simple.day-cards.line': 'ವ್ಯಾಯಾಮಗಳು ಸದ್ಯದಲ್ಲೇ ಬರಲಿವೆ',
  'simple.done': 'ಆಯಿತು',
  'simple.partly': 'ಸ್ವಲ್ಪ ಆಯಿತು',
  'simple.not-today': 'ಇದು ಇವತ್ತು ಬೇಡ',
  'simple.to-come': 'ಆಮೇಲೆ',
  'simple.family': 'ಕುಟುಂಬದವರಿಗೆ',
  'simple.study-door': 'ಫಿಸಿಯೋ ಅವರಿಗೆ',
  'simple.door.line': 'ಇದರಿಂದ ಆ್ಯಪ್ ಬದಲಾಗುತ್ತದೆ',
  'simple.door.back': 'ನನ್ನ ದಿನಕ್ಕೆ ವಾಪಸ್',
  'simple.door.open': 'ಸೆಟ್ಟಿಂಗ್ಸ್ ತೆರೆಯಿರಿ',

  'settings.title': 'ಸೆಟ್ಟಿಂಗ್ಸ್',
  'settings.back': 'ಹಿಂದಕ್ಕೆ',
  'settings.language': 'ಭಾಷೆ',
  'settings.theme': 'ಸ್ಕ್ರೀನ್ ಬಣ್ಣ',
  'theme.auto': 'ಫೋನ್‌ನಲ್ಲಿರುವಂತೆ',
  'theme.light': 'ಬಿಳಿ',
  'theme.dark': 'ಕಪ್ಪು',
  'settings.size': 'ಅಕ್ಷರಗಳ ಗಾತ್ರ',
  'settings.smaller': 'ಅಕ್ಷರ ಚಿಕ್ಕದು ಮಾಡಿ',
  'settings.larger': 'ಅಕ್ಷರ ದೊಡ್ಡದು ಮಾಡಿ',
  'settings.who': 'ಈ ಆ್ಯಪ್ ಯಾರಿಗಾಗಿ',
  'settings.who.line': 'ಇದನ್ನು ಬದಲಿಸಿದರೆ ಪುಟಗಳು, ‘ಇವತ್ತು’ ಪುಟ ಮತ್ತು ಅಕ್ಷರಗಳ ಗಾತ್ರ ಬದಲಾಗುತ್ತವೆ.',
  'settings.readOnly': 'ಇವರ ಮಾಹಿತಿ ಇದಕ್ಕಿಂತ ಹೊಸ Sucharyam ಆವೃತ್ತಿಯಲ್ಲಿ ಸೇವ್ ಆಗಿದೆ. ಸೆಟ್ಟಿಂಗ್ಸ್ ಬದಲಿಸಲು ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ.',

  'setup.title': 'ಇನ್ನೊಬ್ಬರಿಗಾಗಿ ಆ್ಯಪ್ ಸಿದ್ಧ ಮಾಡಿ',
  'setup.row.line': 'ಸಂಶೋಧನೆಗಾಗಿ: ಅದರ ಕೋಡ್, ಆಪರೇಷನ್ ದಿನಾಂಕ ಮತ್ತು ಏನೇನು ಬರೆದಿಡಬೇಕು ಎಂಬುದು.',
  'setup.study': 'ಸಂಶೋಧನೆಗಾಗಿ',
  'setup.code': 'ಸಂಶೋಧನೆಯ ಕೋಡ್',
  'setup.code.hint': 'ಸಂಶೋಧನೆಯಲ್ಲಿ ಬಳಸುವ ಕೋಡ್ ಮಾತ್ರ ಬರೆಯಿರಿ. ಹೆಸರು, ಫೋನ್ ನಂಬರ್ ಅಥವಾ ಆಸ್ಪತ್ರೆ ಕೊಟ್ಟ ನಂಬರ್ ಬರೆಯಬೇಡಿ.',
  'setup.code.wrong': 'ಕೋಡ್ ಅನ್ನು ಇಂಗ್ಲಿಷ್ ದೊಡ್ಡ ಅಕ್ಷರಗಳು ಮತ್ತು ಅಂಕಿಗಳಲ್ಲಿ ಬರೆಯಿರಿ, ಉದಾಹರಣೆಗೆ TKR-012. ಹೆಚ್ಚೆಂದರೆ ಆರು ಅಂಕಿಗಳು ಇರಬಹುದು.',
  'setup.operation': 'ಆಪರೇಷನ್ ದಿನಾಂಕ',
  'setup.operation.hint': 'ವ್ಯಾಯಾಮಗಳನ್ನು ಆಪರೇಷನ್ ದಿನಕ್ಕೆ ಹೊಂದಿಸಿದ್ದರೆ ಮಾತ್ರ ಬರೆಯಿರಿ.',
  'setup.operation.wrong': 'ಇವತ್ತಿನಿಂದ ಹಿಂದಿನ ಅಥವಾ ಮುಂದಿನ ಒಂದು ವರ್ಷದೊಳಗಿನ ದಿನಾಂಕ ಆರಿಸಿ, ಇಲ್ಲವೇ ಖಾಲಿ ಬಿಡಿ.',
  'setup.logs': 'ಇನ್ನೂ ಏನೇನು ಬರೆದಿಡಬೇಕು',
  'setup.save': 'ಸೇವ್ ಮಾಡಿ',
  'setup.change': 'ಬದಲಿಸಿ',
  'setup.remove': 'ಸಂಶೋಧನೆಯ ವಿವರಗಳನ್ನು ತೆಗೆಯಿರಿ',
  'setup.before': 'ಫೋನ್ ಕೊಡುವ ಮೊದಲು',
  'setup.lock': 'ಫೋನ್‌ಗೆ ಸ್ಕ್ರೀನ್ ಲಾಕ್ ಇದೆ',
  'setup.lock.why': 'ಸ್ಕ್ರೀನ್ ಲಾಕ್ ಇಲ್ಲದಿದ್ದರೆ, ಫೋನ್ ಯಾರ ಕೈಗೆ ಸಿಕ್ಕಿದರೂ ಅವರು ಇಲ್ಲಿ ಸೇವ್ ಆಗಿರುವ ಮಾಹಿತಿಯನ್ನು ಓದಬಹುದು.',
  'setup.icon': 'ಆ್ಯಪ್ ಹೋಮ್ ಸ್ಕ್ರೀನ್ ಐಕಾನ್‌ನಿಂದ ತೆರೆದಿದೆ',
  'setup.icon.why': 'ಆ್ಯಪ್ ಅನ್ನು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಬಳಸಿದರೆ, ಸೇವ್ ಆಗಿರುವ ಮಾಹಿತಿಯನ್ನು ಮುಂದೆ ಬ್ರೌಸರ್ ಅಳಿಸಬಹುದು.',
  'setup.handover': 'ಫೋನ್ ಅವರಿಗೆ ಕೊಡಿ',
  'setup.none': 'ಯಾವುದೂ ಇಲ್ಲ',
  'setup.held': 'ಈ ವಿವರಗಳು ಇದಕ್ಕಿಂತ ಹೊಸ Sucharyam ಆವೃತ್ತಿಯಲ್ಲಿ ಸೇವ್ ಆಗಿವೆ. ನೋಡಲು ಅಥವಾ ಬದಲಿಸಲು ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ.',
  'log.weekly-steps': 'ವಾರದಲ್ಲಿ ನಡೆದ ಹೆಜ್ಜೆಗಳು',

  'undo.button': 'ಮೊದಲಿನಂತೆ ಮಾಡಿ',
  'undo.lang': 'ಭಾಷೆ ಬದಲಾಗಿದೆ.',
  'undo.theme': 'ಸ್ಕ್ರೀನ್ ಬಣ್ಣ ಬದಲಾಗಿದೆ.',
  'undo.scale': 'ಅಕ್ಷರಗಳ ಗಾತ್ರ ಬದಲಾಗಿದೆ.',
  'undo.presentation': 'ಪುಟಗಳು ಬದಲಾಗಿವೆ.',
  'undo.setup': 'ಸಂಶೋಧನೆಯ ವಿವರಗಳು ಸೇವ್ ಆಗಿವೆ.',
  'undo.setup-removed': 'ಸಂಶೋಧನೆಯ ವಿವರಗಳನ್ನು ತೆಗೆಯಲಾಗಿದೆ.',
  'undo.failed': 'ಮೊದಲಿನಂತೆ ಮಾಡಲು ಆಗಲಿಲ್ಲ: ಅಷ್ಟರಲ್ಲಿ ಅದು ಮತ್ತೆ ಬದಲಾಗಿದೆ.',
  'save.failed': 'ಸೇವ್ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',

  'start.choose': 'ನಿಮ್ಮ ಹೆಸರು ಆರಿಸಿ',
  'start.cleared': 'ಇಲ್ಲಿ ಸೇವ್ ಆಗಿದ್ದ ಮಾಹಿತಿಯನ್ನು ಬ್ರೌಸರ್ ಅಳಿಸಿದೆ',
  'start.cleared.line':
    'ಇಲ್ಲಿ ಬರೆದಿಟ್ಟದ್ದು ಅಳಿಸಿಹೋಗಿದೆ. ಅದನ್ನು ಮರಳಿ ತರಲು ಬೇರೆ ಪ್ರತಿ ಸದ್ಯಕ್ಕೆ ಇಲ್ಲ. ಕುಟುಂಬದವರು ಬರೆದ ಯೋಜನೆಗಳು ಆ್ಯಪ್ ಜೊತೆಗೆ ಮತ್ತೆ ಬರುತ್ತವೆ.',
  'start.again': 'ಹೊಸದಾಗಿ ಶುರು ಮಾಡಿ',
  'start.stopped': 'Sucharyam ಆ್ಯಪ್‌ಗೆ ಮಾಹಿತಿ ತೆರೆಯಲು ಆಗುತ್ತಿಲ್ಲ',
  'start.stopped.damaged': 'ಸೇವ್ ಆಗಿರುವ ಮಾಹಿತಿ ಹಾಳಾಗಿದೆ. ಆ್ಯಪ್ ಏನನ್ನೂ ಬದಲಿಸಿಲ್ಲ.',
  'start.stopped.old-layout': 'ಸೇವ್ ಆಗಿರುವ ಮಾಹಿತಿ ಬೇರೆ ರೀತಿಯಲ್ಲಿದೆ. ಆ್ಯಪ್‌ನ ಈ ಆವೃತ್ತಿಗೆ ಅದನ್ನು ಓದಲು ಆಗುವುದಿಲ್ಲ. ಆ್ಯಪ್ ಏನನ್ನೂ ಬದಲಿಸಿಲ್ಲ.',
  'start.stopped.blocked': 'Sucharyam ಇನ್ನೊಂದು ಟ್ಯಾಬ್‌ನಲ್ಲಿ ತೆರೆದಿದೆ. ಆ ಟ್ಯಾಬ್ ಮುಚ್ಚಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  'start.stopped.unavailable': 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ Sucharyam ಆ್ಯಪ್‌ಗೆ ಏನನ್ನೂ ಸೇವ್ ಮಾಡಲು ಆಗುತ್ತಿಲ್ಲ. ಪ್ರೈವೇಟ್ ವಿಂಡೋದಲ್ಲಿ ಹೀಗಾಗುತ್ತದೆ.',
  'start.stopped.missing': 'ಸೇವ್ ಆಗಿದ್ದ ಮಾಹಿತಿ ಸಿಗುತ್ತಿಲ್ಲ.',
  'start.error': 'Sucharyam ಶುರುವಾಗುವಾಗ ಏನೋ ತೊಂದರೆಯಾಯಿತು.',
  'start.retry': 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
  'start.held': 'ಈ ಸೆಟ್ಟಿಂಗ್ಸ್ ಇದಕ್ಕಿಂತ ಹೊಸ Sucharyam ಆವೃತ್ತಿಯಲ್ಲಿ ಸೇವ್ ಆಗಿವೆ. ತೆರೆಯಲು ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ.',
  'start.incomplete': 'ಈ ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಕೆಲವು ಸಿಗುತ್ತಿಲ್ಲ, ಹಾಗಾಗಿ ಇವನ್ನು ತೋರಿಸಲು Sucharyam ಆ್ಯಪ್‌ಗೆ ಆಗುತ್ತಿಲ್ಲ.',

  'notice.read-only': 'ಈ ಮಾಹಿತಿ ಇದಕ್ಕಿಂತ ಹೊಸ Sucharyam ಆವೃತ್ತಿಯಲ್ಲಿ ಸೇವ್ ಆಗಿದೆ. ಬದಲಾವಣೆ ಮಾಡಲು ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ.',
  'notice.device-read-only': 'ಇಲ್ಲಿ ಆ್ಯಪ್ ಬಳಸುವವರ ಪಟ್ಟಿ ಇದಕ್ಕಿಂತ ಹೊಸ Sucharyam ಆವೃತ್ತಿಯಲ್ಲಿ ಸೇವ್ ಆಗಿದೆ. ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ.',
  'notice.behind': 'ಇಲ್ಲಿರುವ ಮಾಹಿತಿ ಕೊನೆಯ ಬಾರಿ ಸೇವ್ ಆದದ್ದಕ್ಕಿಂತ ಹಳೆಯದು: ಬ್ರೌಸರ್ ಹಳೆಯ ಪ್ರತಿಯನ್ನು ಮರಳಿ ತಂದಿರಬಹುದು.',
  'notice.persistence': 'ಫೋನ್‌ನಲ್ಲಿ ಜಾಗ ಕಡಿಮೆಯಾದರೆ ಬ್ರೌಸರ್ Sucharyam ಆ್ಯಪ್‌ನ ಮಾಹಿತಿಯನ್ನು ಅಳಿಸಬಹುದು.',
  'notice.close': 'ಮುಚ್ಚಿ',
  'notice.update': 'ಆ್ಯಪ್‌ನ ಹೊಸ ಆವೃತ್ತಿ ಸಿದ್ಧವಾಗಿದೆ.',
  'notice.update.apply': 'ಅಪ್‌ಡೇಟ್ ಮಾಡಿ',
  'notice.updating': 'ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತಿದೆ…',

  'kit.less': 'ಕಡಿಮೆ ಮಾಡಿ',
  'kit.more': 'ಹೆಚ್ಚು ಮಾಡಿ',
  'kit.close': 'ಮುಚ್ಚಿ',
  'kit.search': 'ಹುಡುಕಿ',

  'unsupported.title': 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ Sucharyam ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ',
  'unsupported.missing': (names: string) => `ಇದರಲ್ಲಿ ${names} ಇಲ್ಲ.`,
  'unsupported.update': 'ಬ್ರೌಸರ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ, ಅಥವಾ ಬೇರೆ ಬ್ರೌಸರ್‌ನಲ್ಲಿ Sucharyam ತೆರೆಯಿರಿ.',
};

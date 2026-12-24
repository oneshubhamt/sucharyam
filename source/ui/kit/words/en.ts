/**
 * Every word the app shows, in English (BUILD §1, rule 7). `hi.ts` and `kn.ts` must have every key here.
 *
 * Keys starting with `simple.` are labels of the Simple presentation and are held to its word limit
 * (`RULES.simpleLabelMaxWords`). Plain words, a fact first; no exclamation marks (PLAN §4).
 *
 * The lines that say "will be here" stand in for screens that later packages build (1.5–1.6 and phases
 * 2–3); each goes when its screen arrives.
 */

export const en = {
  /** The app's name: the same for everyone and in every language (DECISIONS, 7 Dec 2026). */
  'app.name': 'Sucharyam',
  // Shown by the browser when it offers to install the app.
  'app.description': 'Meals, exercise and the day’s plan, for each person in the family. Works offline.',

  // Each language is named in its own script, wherever it is offered.
  'language.hi': 'हिंदी',
  'language.en': 'English',
  'language.kn': 'ಕನ್ನಡ',

  // First run (PLAN §5).
  'firstRun.who': 'Who is this for?',
  'firstRun.back': 'Back',
  'firstRun.saving': 'Getting ready',
  'firstRun.failed': 'This device could not save that. Try again.',
  /** The profile's name until the person gives one; a name is never asked for before first use (PLAN §4). */
  'profile.defaultName': 'Me',

  // The presentations, as first run and settings offer them.
  'presentation.gym': 'Gym',
  'presentation.gym.line': 'Log sets fast and see your progress.',
  'presentation.everything': 'Everything',
  'presentation.everything.line': 'Food, training and nutrients, in full.',
  'presentation.simple': 'Simple · सरल',
  'presentation.simple.line': 'Very large text, and one tap for each thing.',

  // Places, and what each will hold.
  'place.tabs': 'Screens',
  'place.today': 'Today',
  'place.food': 'Food',
  'place.training': 'Training',
  'place.lifts': 'Lifts',
  'place.body': 'Body',
  'place.more': 'More',
  'place.food.line': 'Your slots, your choices and the food library will be here.',
  'place.training.line': 'Your lifts and their charts will be here.',
  'place.body.line': 'Your measurements will be here.',
  'place.more.settings': 'Settings',

  // Today's sections, and what each will hold.
  'section.slots': 'Your day',
  'section.slots.line': 'Your slots will be here, the one due now first.',
  'section.workout': 'Workout',
  'section.workout.line': 'Your workout will be here: log a set, repeat the last one, or type it.',
  'section.muscle-map': 'Muscles',
  'section.muscle-map.line': 'The muscles you trained this week will be shown here.',
  'section.week-plan': 'This week',
  'section.week-plan.line': 'Your plan for the week, by muscle, will be here.',
  'section.nutrients': 'Nutrients',
  'section.nutrients.line': "Today's and this week's nutrients will be here.",

  // The Simple presentation (PLAN §6): at most four words, no numbers.
  'simple.today': 'Today',
  'simple.day-strip': 'My day',
  'simple.day-cards': 'Now',
  'simple.day-cards.line': 'Coming soon',
  // What happened to one thing in the day: never "missed" (PLAN §4).
  'simple.done': 'Done',
  'simple.partly': 'Did some',
  'simple.not-today': 'Not today',
  // A day of a programme: one exercise at a time, what was said of each, the pain, and the level.
  'simple.day.how': 'How to do it',
  'simple.day.did': 'Did you do it?',
  'simple.day.next': 'Next exercise',
  'simple.day.how-many': 'How many sets?',
  'simple.day.finished': 'That is all today',
  'simple.day.rest': 'Rest day',
  'simple.day.rest.line': 'No exercises today',
  'simple.day.over': 'These exercises are finished',
  'simple.day.starts': 'They start on',
  'simple.day.change': 'Change',
  'simple.day.change.ask': 'How did it go?',
  'simple.day.chosen': 'Chosen',
  'simple.day.open': 'Still to do',
  'simple.pain.ask': 'How much pain today?',
  'simple.pain.today': 'Pain today',
  'simple.pain.none': 'No pain',
  'simple.pain.worst': 'Worst pain',
  'simple.pain.any': 'Any pain?',
  'simple.pain.some': 'Some pain',
  'simple.pain.lot': 'A lot of pain',
  'simple.pain.skip': 'Skip this',
  'simple.pain.read': 'Please read this',
  'simple.steps.last': 'Steps last week',
  'simple.level.title': 'My level',
  'simple.level.here': 'You are here',
  'simple.level.next': 'Comes next',
  'simple.level.before': 'Before',
  // The door at the foot of the day, and what stands behind it before the settings.
  'simple.family': 'For family',
  'simple.study-door': 'For the physio',
  'simple.door.line': 'This changes the app',
  'simple.door.back': 'Back to my day',
  'simple.door.open': 'Open settings',

  // Lines of the same day that take a value or say more than Simple's few words.
  'day.level': (n: string) => `Level ${n}`,
  'day.level.line': 'Your physio decides when you move on.',
  'day.held': 'A newer version of Sucharyam saved these exercises. Update the app to see them.',
  'day.steps.wrong': 'Write only the number, such as 21500.',
  'day.trial': 'Only to test the app, not for real use.',
  'dose.reps': (n: string) => `${n} times`,
  'dose.time': (n: string) => `${n} seconds`,
  'dose.minutes': (n: string) => (n === '1' ? `${n} minute` : `${n} minutes`),
  'dose.distance': (n: string) => `${n} metres`,
  'dose.sets': (n: string) => (n === '1' ? `${n} set` : `${n} sets`),
  'figure.play': 'Play',
  'figure.pause': 'Pause',
  'figure.credit': 'BodyParts3D, © The Database Center for Life Science, CC BY 4.0',

  // Settings.
  'settings.title': 'Settings',
  'settings.back': 'Back',
  'settings.language': 'Language',
  'settings.theme': 'Light or dark',
  'theme.auto': 'As the device',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'settings.size': 'Text size',
  'settings.smaller': 'Smaller',
  'settings.larger': 'Larger',
  'settings.who': 'Who it is for',
  'settings.who.line': 'This changes the screens, Today and the text size.',
  'settings.figure': 'Who shows the exercises',
  'figure.female-older': 'An older woman',
  'figure.male-older': 'An older man',
  'figure.female': 'A younger woman',
  'figure.male': 'A younger man',
  'settings.credit': 'How the muscles lie is made from',
  'settings.readOnly': "A newer version of Sucharyam saved this person's data. Update the app to change settings.",

  // Set up for someone else (PLAN §5), with the study's own fields (RESEARCH §2).
  'setup.title': 'Set up for someone else',
  'setup.row.line': 'For a study: its code, the operation date and what to record.',
  'setup.programme': 'Exercise programme',
  'setup.programme.none': 'None can be given yet: a physiotherapist has to check the exercises first.',
  'setup.programme.give': 'Start',
  'setup.programme.level': 'Level',
  'setup.programme.from': 'Started on',
  'setup.programme.with': "I was with them for today's exercises",
  'setup.programme.with.line': 'You can say so once an exercise has been answered.',
  'setup.programme.remove': 'Take this programme away',
  'setup.study': 'For a study',
  'setup.code': 'Study code',
  'setup.code.hint': 'Only the code the study uses. Never a name, a phone number or a hospital number.',
  'setup.code.wrong': 'Write the code with letters and a number, such as TKR-012. It has at most six digits.',
  'setup.operation': 'Operation date',
  'setup.operation.hint': 'Only if the exercises are timed to it.',
  'setup.operation.wrong': 'Choose a date within a year of today, or leave it empty.',
  'setup.logs': 'What else to record',
  'setup.save': 'Save',
  'setup.change': 'Change',
  'setup.remove': 'Not for a study',
  'setup.before': 'Before you hand it over',
  'setup.lock': 'The phone has a screen lock',
  'setup.lock.why': 'Without one, anyone who picks up the phone can read what is saved here.',
  'setup.icon': 'Opened from its icon on the home screen',
  'setup.icon.why': 'When the app is used in a browser, the browser may later delete what is saved.',
  'setup.pictures': 'The exercise pictures are saved on this phone',
  'setup.pictures.saving': 'Saving the exercise pictures on this phone. Stay connected to the internet.',
  'setup.handover': 'Hand over the phone',
  'setup.none': 'None',
  'setup.held': 'A newer version of Sucharyam saved this setup. Update the app to see it or change it.',
  'log.weekly-steps': 'Steps each week',

  // The undo line at the foot of the screen (DATA §1).
  'undo.button': 'Undo',
  'undo.lang': 'Language changed.',
  'undo.theme': 'Light or dark changed.',
  'undo.scale': 'Text size changed.',
  'undo.presentation': 'Screens changed.',
  'undo.setup': 'Study setup saved.',
  'undo.setup-removed': 'Study setup removed.',
  'undo.figure': 'Figure changed.',
  'undo.programme': 'Programme started.',
  'undo.level': 'Level changed.',
  'undo.programme-removed': 'Programme taken away.',
  'undo.failed': 'Not undone: it changed since.',
  'save.failed': 'Not saved. Try again.',

  // What start-up found (DATA §2).
  'start.choose': 'Who is using Sucharyam?',
  'start.cleared': 'The browser removed the data saved here',
  'start.cleared.line':
    'What was recorded on this device is gone, and there is no copy to bring back yet. Plans written by family come back with the app.',
  'start.again': 'Start again',
  'start.stopped': 'Sucharyam cannot open its data',
  'start.stopped.damaged': 'The saved data is damaged. Nothing was changed.',
  'start.stopped.old-layout': 'The saved data is laid out in a way this version cannot read. Nothing was changed.',
  'start.stopped.blocked': 'Another Sucharyam tab is holding the data. Close it, then try again.',
  'start.stopped.unavailable': 'This browser does not let Sucharyam save anything here, as in a private window.',
  'start.stopped.missing': 'The saved data is not there.',
  'start.error': 'Something went wrong while Sucharyam was starting.',
  'start.retry': 'Try again',
  'start.held': 'A newer version of Sucharyam saved these settings. Update the app to open them.',
  'start.incomplete': 'Some of these settings are missing, so Sucharyam cannot show them.',

  // Lines at the top of the screen, while what they say holds.
  'notice.read-only': 'A newer version of Sucharyam saved this data. Update the app to make changes.',
  'notice.device-read-only': "A newer version of Sucharyam saved this device's list of people. Update the app.",
  'notice.behind': 'This device holds older data than it last saved: the browser may have put back an old copy.',
  'notice.persistence': "The browser may clear Sucharyam's data when the device runs short of space.",
  'notice.close': 'Close',
  'notice.update': 'A new version is ready.',
  'notice.update.apply': 'Update',
  'notice.updating': 'Updating…',

  // The design kit's own words: controls that every screen shares.
  'kit.less': 'Less',
  'kit.more': 'More',
  'kit.close': 'Close',
  'kit.search': 'Search',

  // The start-up capability check (BUILD §2).
  'unsupported.title': 'This browser cannot run Sucharyam',
  'unsupported.missing': (names: string) => `It lacks ${names}.`,
  'unsupported.update': 'Update the browser, or open Sucharyam in another one.',
} as const;

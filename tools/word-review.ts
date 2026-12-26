/**
 * The review every Hindi and Kannada line goes through (docs/LANGUAGE.md): what a reviewer is told about
 * each line, and the ledger of which wording was reviewed.
 *
 * The ledger (`contracts/word-reviews.json`) holds the English and the translation as they were when
 * reviewed. A line whose English or translation has changed since is unreviewed again, for every round,
 * and `tests/word-review.test.ts` fails until the blind review has seen it.
 */

import fs from 'node:fs';
import path from 'node:path';
import { EXERCISES } from '../content/exercises.ts';
import { PLANS } from '../content/plans.ts';
import { HOSTING_TARGETS, RELEASE_CONFIG } from '../release.config.ts';
import { EDITION } from '../source/domain/edition.ts';
import type { Words } from '../source/domain/exercise.ts';
import { en } from '../source/ui/kit/words/en.ts';
import { hi } from '../source/ui/kit/words/hi.ts';
import { kn } from '../source/ui/kit/words/kn.ts';
import { ROOT } from './repo.ts';

export const REVIEWED_LANGUAGES = ['hi', 'kn'] as const;
export type ReviewedLanguage = (typeof REVIEWED_LANGUAGES)[number];

/** `blind`: independent AI reviewers. `reader`: a native reader. `listeners`: older speakers, on the screens. */
export const ROUNDS = ['blind', 'reader', 'listeners'] as const;
export type Round = (typeof ROUNDS)[number];

/** How a line shows the app's name, whichever address it is at. */
const NAMES = `{${HOSTING_TARGETS.map((target) => RELEASE_CONFIG.editions[target].name).join(' | ')}}`;

export const LEDGER_FILE = 'contracts/word-reviews.json';

/** One line as it is now, with a value shown as `{…}`. */
export interface Line {
  readonly key: string;
  readonly en: string;
  readonly text: string;
  /** Which exercise it is of, for a line of the library. */
  readonly of?: string;
}

export type Entry = { readonly en: string; readonly text: string } & { readonly [K in Round]?: string };
export type LanguageLedger = Readonly<Record<string, Entry>>;
export type Ledger = { readonly [K in ReviewedLanguage]: LanguageLedger };

/**
 * Where a line shows and who reads it, by the longest prefix of its key. A new family of lines needs an
 * entry here: a reviewer cannot judge a line without knowing this.
 */
const CONTEXTS: Readonly<Record<string, string>> = {
  'app.description': 'Shown by the browser when it offers to install the app. Anyone in the family.',
  'firstRun.': 'The first screens anyone sees, before anything is set up. Any age; perhaps the first app they have set up.',
  'firstRun.who': 'Heading of the first-run screen, over three choices (Gym, Everything, Simple). It asks which kind of person will use this app on this device.',
  'firstRun.back': 'Button back to the step before.',
  'firstRun.saving': 'Status line for a moment after a choice, while the app sets itself up.',
  'profile.defaultName': "The person's name in the app until they give one: the user, speaking of themselves. It stands alone, as a name in a list of people.",
  'presentation.': 'A choice of how the app looks, in first run and settings: a short name, and a line under it (.line).',
  'presentation.gym': 'Name of the choice for someone who lifts weights at a gym.',
  'presentation.gym.line': 'Line under "Gym". A "set" is a set of repetitions; gym-goers say the English word.',
  'presentation.everything': 'Name of the choice that shows every part of the app.',
  'presentation.simple': 'Name of the choice for an older person who struggles with technology. Each language shows only its own word.',
  'presentation.simple.line': 'Line under "Simple": what makes it easy.',
  'place.': 'Name of a screen, on a narrow tab at the foot of the phone and as its heading: one or two short words.',
  'place.tabs': 'Read aloud by a screen reader only: the name of the row of tabs.',
  'place.lifts': 'Tab for the exercises done at the gym with weights, for a gym-goer.',
  'place.body': 'Tab for body weight and body measurements.',
  'place.more': 'The last tab: everything else, such as settings. "More" as in further things, not a larger amount.',
  'place.food.line': 'A line on a screen not built yet, saying what will be there. A "slot" is a time of day for eating (breakfast, lunch).',
  'place.training.line': 'A line on a screen not built yet, saying what will be there.',
  'place.body.line': 'A line on a screen not built yet: body weight and measurements such as the waist.',
  'section.': 'Heading of a part of the Today screen, for a gym-goer or someone who uses every part of the app.',
  'section.slots.line': 'A line under "Your day", not built yet. A "slot" is a time of day with things to do or eat; the one due now is shown first.',
  'section.workout.line': 'A line under "Workout", not built yet: ways to record a set of an exercise.',
  'section.muscle-map.line': 'A line under "Muscles", not built yet: a drawing of the body with the worked muscles coloured.',
  'section.week-plan.line': "A line under \"This week\", not built yet: the week's exercise plan, arranged by muscle.",
  'section.nutrients.line': 'A line under "Nutrients", not built yet: protein, vitamins and so on.',
  'simple.': 'In very large letters, for an older person who struggles with technology or a patient over 60 before a knee operation. AT MOST FOUR WORDS, no digits. The words they would say aloud.',
  'simple.today': 'Heading of the one screen they see, with the date under it.',
  'simple.day-cards': 'Heading over the one thing to do now.',
  'simple.day-cards.line': 'In place of the exercises, as long as this person has been given none. AT MOST FOUR WORDS.',
  'simple.done': 'Big button they press after doing an exercise, or after eating; then the mark beside that thing. AT MOST FOUR WORDS.',
  'simple.partly': 'A mark beside a thing they did only in part. Never a reproach. AT MOST FOUR WORDS.',
  'simple.not-today': 'Button they press to say they will not do this one today, and the mark beside it. No blame, and it must not sound as if today itself were unwanted. AT MOST FOUR WORDS.',
  'simple.family': 'Small link at the foot of the screen, to the settings: for the family member who looks after the phone, not for the person reading. AT MOST FOUR WORDS.',
  'simple.study-door': 'The same small link on a patient’s phone: for their physiotherapist, not for the patient. Respectful. AT MOST FOUR WORDS.',
  'simple.door.line': 'On the page behind that link, a gentle warning to whoever pressed it by mistake. AT MOST FOUR WORDS.',
  'simple.door.back': 'The big button on that page, to go back. The person speaks: my day. AT MOST FOUR WORDS.',
  'simple.door.open': 'The quiet button on that page, for the family member or physiotherapist. AT MOST FOUR WORDS.',
  'settings.': 'The settings screen: a label or a button. Read by a grown-up of any age, often a son or daughter setting up a parent’s phone.',
  'settings.theme': 'Label over three choices: as the device, light, dark. It is about the screen’s colours.',
  'theme.auto': 'One of three choices for the screen’s colours: follow whatever the phone or computer is set to.',
  'theme.light': 'One of three choices for the screen’s colours: a light background.',
  'theme.dark': 'One of three choices for the screen’s colours: a dark background.',
  'settings.smaller': 'Button that makes the text smaller; shown as a minus sign, its words read aloud by a screen reader.',
  'settings.larger': 'Button that makes the text larger; shown as a plus sign, its words read aloud by a screen reader.',
  'settings.who': 'Label over the three choices Gym, Everything, Simple: which kind of person the app is for.',
  'settings.who.line': 'A line under those choices: what changing them does. "Today" is the name of the app’s first screen.',
  'settings.readOnly': 'A line shown when an older copy of the app meets data saved by a newer one. The name in braces is the app’s.',
  'setup.': 'The screen where a physiotherapist, or family, sets up the app on someone else’s phone. The study is a research study of patients before a knee operation. The reader is a busy professional, or a grown-up child.',
  'setup.title': 'Heading of that screen, and the link to it.',
  'setup.row.line': 'A line under the link to that screen: what is filled in there.',
  'setup.study': 'Heading of the study’s part of that screen.',
  'setup.code': 'Label of a text field: the code the study gives this patient in place of their name.',
  'setup.code.wrong': 'Shown when the code is not in the right form. The letters are English capitals.',
  'setup.operation': 'Label of a date field: the day of the knee operation.',
  'setup.operation.hint': 'Under the date field: fill it in only if the exercises are planned around that day.',
  'setup.logs': 'Label over switches for optional things the patient will write down, such as steps each week.',
  'setup.change': 'Button: change what was filled in.',
  'setup.remove': 'Quiet button that takes the study’s details off this phone: this phone is not for a study.',
  'setup.before': 'Heading over two switches the physiotherapist turns on, one for each thing they have checked, just before giving the phone back to the patient.',
  'setup.lock': 'Label of the first switch, a statement that is true once checked: the phone asks for a code, a fingerprint or a face before it opens.',
  'setup.lock.why': 'A line under that switch: why it matters. "Saved here" is what the patient records in the app.',
  'setup.icon': 'Label of the second switch, a statement that is true once checked: the app was opened by its icon on the phone’s home screen, not from inside the browser.',
  'setup.icon.why': 'A line under that switch: why it matters. A browser can delete what a web page has saved.',
  'setup.pictures': 'Beside a tick, under those switches: the app itself has made sure that the moving pictures of the exercises are on the phone and show without internet.',
  'setup.pictures.saving': 'In place of that line until they are: the physiotherapist waits a moment before giving the phone back.',
  'setup.handover': 'The big last button, pressed by the physiotherapist when done; the phone then shows the patient’s day and is given back to the patient. An instruction to the physiotherapist.',
  'setup.none': 'In place of a value that was left empty (no date, nothing to record).',
  'setup.held': 'A line shown when an older copy of the app meets a setup saved by a newer one.',
  'log.weekly-steps': 'Label of a switch, and later of a number: how many steps the patient walked that week.',
  'simple.day-strip': "Name of the list of the day's things, a link to it, and its heading: my day.",
  'simple.day.': 'The screens of a day of exercises. AT MOST FOUR WORDS.',
  'simple.day.listen': 'The name, for a screen reader, of a button that shows only a loudspeaker, on the picture of an exercise. Pressed, a voice reads the steps aloud, one after another: how to do the exercise. AT MOST FOUR WORDS.',
  'simple.day.listen.stop': 'The same button while the voice speaks. Pressed, the voice stops; pressed once more, it goes on from the step it was at. AT MOST FOUR WORDS.',
  'simple.teaching.title': 'A row at the foot of the patient’s own day, and the large heading of the page it opens: a few short pages to read about the coming knee operation. AT MOST FOUR WORDS.',
  'simple.teaching.listen': 'The name, for a screen reader, of a button that shows only a loudspeaker, beside the heading of a page about the operation. Pressed, a voice reads the page aloud: the person listens, and asks nothing. AT MOST FOUR WORDS.',
  'simple.day.how': 'Read aloud by a screen reader only: the name of the numbered steps of an exercise.',
  'simple.day.did': 'A small question over three buttons (Done, Did some, Not today), under an exercise being shown. AT MOST FOUR WORDS.',
  'simple.day.next': 'The big button that goes on to the next exercise, and the small heading over that exercise’s name. AT MOST FOUR WORDS.',
  'simple.day.how-many': 'Asked after "Did some": how many sets of the exercise they did. Under it are numbers to press. A "set" is one round of repetitions; choose the word a physiotherapist would say to a patient. AT MOST FOUR WORDS.',
  'simple.day.finished': 'Calm heading once everything of the day has been answered, some of it perhaps with "Not today". Never praise, never blame. AT MOST FOUR WORDS.',
  'simple.day.rest': 'Heading on a day without exercises: rest is part of the programme. AT MOST FOUR WORDS.',
  'simple.day.rest.line': 'A line under "Rest day". AT MOST FOUR WORDS.',
  'simple.day.over': 'Heading once the time for these exercises has passed: the operation has been done. Not "you failed to finish", nor "used up". AT MOST FOUR WORDS.',
  'simple.day.starts': 'Heading over a date: the day on which the exercises begin. AT MOST FOUR WORDS.',
  'simple.day.change': 'A small word beside an exercise already answered: press here to change what you said. AT MOST FOUR WORDS.',
  'simple.day.change.ask': 'Heading of the page where they change what they said of one exercise; under it the answers Done, Did some, Not today, Still to do. AT MOST FOUR WORDS.',
  'simple.day.chosen': 'A small word beside the answer that is chosen now. AT MOST FOUR WORDS.',
  'simple.day.open': 'One of those answers: they have not done it yet, but mean to, today. Also the mark beside each exercise whose turn has not come; it must not sound overdue. AT MOST FOUR WORDS.',
  'simple.pain.': 'About pain, for a patient over 60 with a bad knee or an older person after an exercise. Plain and kind. AT MOST FOUR WORDS.',
  'simple.pain.today': 'Label beside the number they gave today, and a heading. AT MOST FOUR WORDS.',
  'simple.pain.none': 'Under the number 0 of a pain scale printed as a band from 0 to 10, and the button with a smiling face. AT MOST FOUR WORDS.',
  'simple.pain.moderate': 'Under the number 5, the middle of the pain scale: neither slight nor severe. It must sound like more than "some pain" and less than "a lot of pain". AT MOST FOUR WORDS.',
  'simple.pain.worst': 'Under the number 10, the end of the pain scale: the worst pain there could be, not the worst they have had. AT MOST FOUR WORDS.',
  'simple.pain.any': 'Asked after an exercise, over three faces to press: no pain, some pain, a lot of pain. AT MOST FOUR WORDS.',
  'simple.pain.some': 'Button with a plain face. AT MOST FOUR WORDS.',
  'simple.pain.lot': 'Button with a face in pain. AT MOST FOUR WORDS.',
  'simple.pain.skip': 'Quiet button under the pain question: go on without answering it. AT MOST FOUR WORDS.',
  'simple.pain.read': 'Heading over the physiotherapist’s message, shown when the pain is bad: what to do now and whom to call. Serious, not frightening. AT MOST FOUR WORDS.',
  'simple.steps.last': 'Label beside a number, and the heading of the page where they write it: how many steps they walked in the week that ended last Sunday. Walking, not the steps of an exercise. AT MOST FOUR WORDS.',
  'simple.level.': 'The page that shows the levels of the exercises: the physiotherapist moves the patient on from one to the next, harder, one. AT MOST FOUR WORDS.',
  'simple.level.title': 'Heading of that page. AT MOST FOUR WORDS.',
  'simple.level.here': 'Under the level the patient is on now. AT MOST FOUR WORDS.',
  'simple.level.next': 'Under the level that comes after it. AT MOST FOUR WORDS.',
  'simple.level.before': 'Under a level already behind them. AT MOST FOUR WORDS.',
  'library.': 'A heading in a list of all the exercises in the app, over the exercises of one kind. The physiotherapist looks through the list to check each exercise; patients of hers before a knee operation, over 60, may hear her say the same word to them.',
  'library.title': 'Heading of that list, and the link to it from the settings and from each exercise. It stands alone.',
  'library.mobility': 'Heading over ankle pumps, a heel slide and a knee bend: exercises that keep a joint moving through all of its movement.',
  'library.strength': 'Heading over exercises that make the muscles stronger, such as standing up from a chair.',
  'library.balance': 'Heading over exercises for standing steadily, such as one foot in front of the other.',
  'library.breathing': 'Heading over deep breathing: slow, gentle breaths with a hand on the belly.',
  'library.cardio': 'Heading over walking: exercise that makes the heart and the breath work a little harder for some minutes.',
  'library.stretch': 'Heading over two stretches, of the back of the thigh and of the calf, held still.',
  'files.': 'The screen from which files leave this phone. For the physiotherapist who looks after a patient’s phone, or a grown-up of any age, often a son or daughter looking after a parent’s phone.',
  'files.copy': 'Heading of that screen for a family, and the link to it from the settings: a file that holds a copy of everything the person recorded, in case the phone is lost or broken.',
  'files.copy.line': 'A line under that link: what can be done there. "Bring one back": put what is in a saved copy on this phone again.',
  'files.study': 'Heading of that screen on a patient’s phone, and the link to it: a file with what the patient recorded, which the physiotherapist sends to the researcher.',
  'files.study.line': 'A line under that link.',
  'files.make': 'Big button that makes the file.',
  'files.working': 'In place of a button’s words for a second or two, while the app works. Please wait.',
  'files.send': 'Big button once the file is made: the phone then asks where to send it or keep it (WhatsApp, email, Drive).',
  'files.failed': 'A line when making the file did not work.',
  'files.newer': 'A line when an older copy of the app meets things saved by a newer one, so that no file can be made. The name in braces is the app’s.',
  'files.left-out': 'A line under a file that was made: some of what is saved could not be read, so the file lacks it. {…} is a number. "Thing" is anything recorded, such as an answer.',
  'export.': 'On that screen, about the file for the study. The reader is the physiotherapist who collects it from a patient’s phone.',
  'export.line': 'A line above the button, on what is in the file. "It" is the file; the study code stands for the patient.',
  'export.check': 'Label over a number of 8 digits, made from the file. If the file changes on its way, the researcher sees another number.',
  'export.check.line': 'Under that number. The "study form" is the paper form that the researcher keeps for each patient.',
  'export.answers': 'Label beside a number: how many exercises the patient has answered (Done, Did some, Not today).',
  'export.days': 'Label beside the first and the last day that the file covers.',
  'export.no-key': 'In place of the button, in a copy of the app that was built without the researcher’s key (what lets only the researcher open the file).',
  'export.no-setup': 'In place of the button, when the study’s details have not been filled in on this phone.',
  'copy.': 'On that screen, about saving a copy of everything a person recorded, or bringing one back. A grown-up of any age, often a son or daughter; perhaps on a new phone after the old one was lost.',
  'copy.save': 'Heading over making the file, and a button that leads there from a line which says that the browser may delete the app’s data.',
  'copy.save.line': 'Under that heading. "Its code" is a number of 20 digits that the app gives.',
  'copy.code': 'Label over that number.',
  'copy.code.line': 'Under that number. "Keep it safe": somewhere it will be found again, and away from the file.',
  'copy.code.show': 'Quiet button that shows the number again, when a copy was already saved before.',
  'copy.bring': 'Heading, and a button at the first run: put what is in a saved copy on this phone.',
  'copy.choose': 'Button that opens the phone’s own list of files, to pick the saved copy.',
  'copy.enter': 'Label of a text field for the 20-digit number.',
  'copy.enter.line': 'Under that field: which number is meant.',
  'copy.enter.wrong': 'Beside that field, when too few or too many digits were typed.',
  'copy.open': 'Button after the number is typed. It opens the file, and shows whose it is.',
  'copy.not-opened': 'Beside that field, when the number has 20 digits but is not the one for this file.',
  'copy.other': 'A line when the chosen file is something else. The name in braces is the app’s.',
  'copy.newer': 'A line when the file was made by a newer version of the app than this one. The name in braces is the app’s.',
  'copy.unreadable': 'Said when the phone could not read the chosen file at all, for example because it is still in the cloud and not yet on the phone.',
  'copy.damaged': 'A line when part of the file is missing or changed. The second sentence reassures: what is on this phone is as it was.',
  'copy.name': 'Label beside the name of the person whose copy it is.',
  'copy.saved': 'Label beside the date and time at which the copy was made.',
  'copy.replaces': 'A line above the last button, when this phone already has something recorded. "It" is the copy.',
  'copy.put': 'The last button: everything in the copy is now put on this phone.',
  'copy.put.failed': 'A line when that did not work. The second sentence reassures.',
  'copy.kept': 'Heading over what was on this phone before a copy took its place.',
  'copy.kept.on': 'Under that heading, beside the button to go back to it. {…} is a date and time: when a copy took its place.',
  'copy.kept.go': 'That button. What is on the phone now is kept in the same way.',
  'reminders.': 'A card where family, or a physiotherapist, sets daily reminders for a patient or a parent. The phone’s own calendar app does the ringing, not this app.',
  'reminders.title': 'Heading of that card.',
  'reminders.line': 'Under that heading. It shows only the app’s name so that nobody who sees the phone learns of the exercises.',
  'reminders.any-time': 'Label of a field for a time of day, when there is one reminder a day.',
  'reminders.morning': 'Label of a field for a time of day: the reminder for the morning.',
  'reminders.afternoon': 'Label of a field for a time of day: the reminder for the afternoon.',
  'reminders.evening': 'Label of a field for a time of day: the reminder for the evening.',
  'reminders.add': 'Button that opens the phone’s calendar with the reminder filled in; the person still has to save it there.',
  'reminders.given': 'A line once that button was pressed.',
  'reminders.changed': 'A line once the time was changed after the reminder had been put in the calendar: that one does not change by itself.',
  'reminders.google': 'A line on Android phones only. Google Calendar is an app.',
  'reminders.over': 'A line when the person no longer has exercises, but the reminder is still in the calendar.',
  'reminders.deleted': 'Button under that line: the reader says that they have deleted the reminder in the calendar.',
  'day.': 'A line on the same large screens, for the same readers.',
  'day.level': 'The name of a level, with its number: a link and a heading.',
  'day.level.line': 'A line under the levels. "Physio" is their physiotherapist, spoken of with respect.',
  'day.held': 'A line in place of the day, shown when an older copy of the app meets exercises saved by a newer one. The name in braces is the app’s.',
  'day.unchecked': 'A small line above the name of an exercise which is being shown, until a physiotherapist has checked it: read by the person exercising, and by the physiotherapist who goes through them. Plain, not alarming.',
  'day.pain.ask': 'The heading over a pain scale, asked once each day: a physiotherapist\'s own question to her patients, over 60 with a bad knee. Under it is a band with the numbers 0 to 10, one of which they press. It is read aloud as one natural question.',
  'day.pain.unwritten': 'In a card headed "Read this", shown when the pain is bad, in place of the physiotherapist’s own words, which are still to come. "This" is those words. To call: by phone.',
  'day.teaching.unwritten': 'On a page about the coming operation, in place of its text, until the physiotherapist has written it.',
  'day.steps.wrong': 'Under the field for the steps they walked last week, when what was written there is not a number.',
  'dose.': 'How much of an exercise to do, in large type under its name; {…} is a number. As a physiotherapist would say it.',
  'dose.reps': 'How many times to repeat the movement.',
  'dose.minutes': 'For how many minutes to walk.',
  'dose.sets': 'How many sets, after the repetitions: "10 times, 3 sets". Also after "Did some:". The same word for "set" as in "How many sets?".',
  'figure.': 'About the moving picture of a person who shows the exercise.',
  'figure.play': 'Read aloud by a screen reader only: the button that starts the moving picture.',
  'figure.pause': 'Read aloud by a screen reader only: the button that stops the moving picture.',
  'figure.female-older': 'One of four people to choose from in the settings, who shows the exercises. Respectful.',
  'figure.male-older': 'One of four people to choose from in the settings, who shows the exercises. Respectful.',
  'figure.female': 'One of four people to choose from in the settings, who shows the exercises.',
  'figure.male': 'One of four people to choose from in the settings, who shows the exercises.',
  'settings.figure': 'Label over a choice of four drawn people (an older woman, an older man, a younger woman, a younger man): which of them shows the exercises.',
  'settings.credit': 'A small line at the foot of the settings, followed by the English name of a library of anatomy: where the shapes and places of the muscles were taken from.',
  'setup.programme': 'Heading of a card: the set of exercises given to this person.',
  'setup.programme.give': 'Button under the name of a set of exercises: this person begins it today.',
  'setup.programme.level': 'Label over a number with minus and plus buttons: which level of the exercises this person is on.',
  'setup.programme.from': 'Label beside a date: the day this person began.',
  'setup.programme.with': 'Label of a switch: the physiotherapist (or family member) speaks. They were present while this person did today’s exercises, and supervised them.',
  'setup.programme.with.line': 'Under that switch while it cannot be used, since no exercise of today has been answered yet.',
  'setup.programme.remove': 'Quiet button: this person no longer has this set of exercises. What they recorded stays.',
  'lesson.title.': 'The name of a short page about the coming knee operation, in a list of such pages and as its large heading. Read by a patient over 60 who waits for it: plain, calm, nothing frightening.',
  'lesson.text.': 'A paragraph of a short page about the coming knee operation, read at home by a patient over 60 who waits for it, or heard. In the words of the physiotherapist: say exactly the same.',
  'plan.name.': 'The name of a set of exercises, for patients waiting for a knee operation. Read by the physiotherapist who gives it.',
  'exercise.name.': 'The name of an exercise, in very large letters over a moving picture of it, and in a list. For an older person or a patient over 60: short, saying what the body does, in words they would say. Not the medical name, and not the English one unless people really say it.',
  'exercise.description.': 'Read aloud by a screen reader in place of the moving picture: what the person in it is doing. Not an instruction.',
  'exercise.step.': 'One of the numbered steps under the moving picture: an instruction to an older person or a patient over 60, who reads it at home, alone, before doing it. It must say exactly the same movement and be impossible to misread, as a wrong movement could hurt. "Hold for 3" means count to three while staying still.',
  'undo.': 'A line at the foot of the screen just after a change, beside the Undo button.',
  'undo.button': 'The button that takes back the last change.',
  'undo.failed': 'Shown when a change could not be taken back, because the same thing was changed again meanwhile.',
  'undo.presentation': 'After changing whom the app is for: other screens are now shown.',
  'save.failed': 'A line at the foot of the screen when something could not be saved.',
  'start.': 'A whole screen shown when the app cannot open as usual. The reader may be worried about losing what they wrote. Calm, exact, no blame. The name in braces is the app’s.',
  'start.choose': 'Heading over a list of the family members who use the app on this device: press your name.',
  'start.cleared': 'Heading: the browser itself deleted what was saved on this device.',
  'start.copy.line': 'A line on that screen: the reader may have saved a copy of everything in a file before.',
  'start.again': 'Button: begin afresh.',
  'start.again.line': 'Under a heading that says the saved data cannot be opened, above the button "Start again". Nothing is deleted.',
  'start.stopped.no-key': 'What was saved is locked with a key that this browser held, and the key is gone. No key in the everyday sense, and nothing the reader did wrong.',
  'start.stopped.blocked': 'The app is open in another browser tab, which has to be closed first.',
  'start.stopped.missing': 'What was saved cannot be found.',
  'start.retry': 'Button.',
  'notice.': 'A line at the top of the screen while what it says holds. The name in braces is the app’s.',
  'notice.persistence': 'A line telling whoever looks after the phone that the browser may delete the app’s data when space runs low.',
  'notice.close': 'Small button that closes that line.',
  'notice.update': 'A line with a button: a new version of the app has arrived.',
  'notice.update.apply': 'Button that changes to the new version now.',
  'notice.updating': 'In place of that button for a moment.',
  'kit.less': 'Button that lowers a number, such as how many sets; read aloud by a screen reader.',
  'kit.more': 'Button that raises a number, such as how many sets; read aloud by a screen reader.',
  'kit.close': 'Button that closes a panel.',
  'kit.search': 'Label of a search field.',
  'unsupported.': 'A whole screen shown when the browser is too old for the app.',
  'unsupported.missing': 'Under that heading. {…} is one or more technical names in English.',
};

/** The same in every language: the app's name, a library's, and each language's name in its own script. */
function isName(key: string): boolean {
  return key === 'app.name' || key === 'figure.credit' || key.startsWith('language.');
}

/** What a reviewer is told about a line, or undefined where nobody has written it yet. */
export function contextOf(key: string): string | undefined {
  let best: string | undefined;
  for (const prefix of Object.keys(CONTEXTS)) {
    const fits = prefix.endsWith('.') ? key.startsWith(prefix) : key === prefix;
    if (fits && prefix.length > (best?.length ?? 0)) best = prefix;
  }
  return best === undefined ? undefined : CONTEXTS[best];
}

/** A line that stands for one thing in other words than for several shows both. The app has one name at each address, so a line that holds it shows both names. */
function shown(word: string | ((value: string) => string)): string {
  const text = ((): string => {
    if (typeof word === 'string') return word;
    const [one, any] = [word('1'), word('{…}')];
    return one === any.replaceAll('{…}', '1') ? any : `${one} / ${any}`;
  })();
  return text.replaceAll(EDITION.name, NAMES);
}

/**
 * What people read of the library: the latest version of each exercise and plan. A line is known by its English, so that
 * "Hold for 3." is one line however many exercises say it, and has one translation.
 */
function libraryLines(lang: ReviewedLanguage): Line[] {
  const lines = new Map<string, Line>();
  const add = (family: string, words: Words, of?: string): void => {
    const text = words[lang];
    if (text === undefined) return;
    const key = `${family}.${words.en}`;
    const before = lines.get(key);
    if (before !== undefined && before.text !== text) throw new Error(`"${words.en}" is said in two ways in ${lang}.`);
    if (before === undefined) lines.set(key, { key, en: words.en, text, ...(of === undefined ? {} : { of }) });
  };
  for (const { name, teaching } of PLANS.flatMap((versions) => versions.slice(-1))) {
    add('plan.name', name);
    for (const { title, text } of teaching) {
      add('lesson.title', title);
      for (const paragraph of text?.paragraphs ?? []) add('lesson.text', paragraph, title.en);
    }
  }
  for (const { name, description, steps } of EXERCISES.flatMap((versions) => versions.slice(-1))) {
    add('exercise.name', name);
    add('exercise.description', description, name.en);
    for (const step of steps) add('exercise.step', step, name.en);
  }
  return [...lines.values()];
}

/** Every line of a language that is reviewed, as the app has it now. */
export function currentLines(lang: ReviewedLanguage): Line[] {
  const translated = new Map(Object.entries({ hi, kn }[lang]));
  const listed = Object.entries(en).flatMap(([key, english]) => {
    const word = translated.get(key);
    return isName(key) || word === undefined ? [] : [{ key, en: shown(english), text: shown(word) }];
  });
  return [...listed, ...libraryLines(lang)];
}

/** The lines whose present wording a round has not seen. */
export function unreviewed(lines: readonly Line[], ledger: LanguageLedger, round: Round): Line[] {
  return lines.filter((line) => {
    const entry = ledger[line.key];
    return entry?.[round] === undefined || entry.en !== line.en || entry.text !== line.text;
  });
}

/** The ledger once a round has seen `lines`: an unchanged line keeps its other rounds, a changed one starts again. */
export function withReview(ledger: LanguageLedger, all: readonly Line[], seen: readonly Line[], round: Round, date: string): LanguageLedger {
  if (!/^\d{4}-\d{2}-\d{2}$/u.test(date)) throw new Error(`Give the date as 2026-12-22, not ${date}.`);
  const now = new Set(seen.map((line) => line.key));
  const entries: [string, Entry][] = [];
  for (const { key, en: english, text } of all) {
    const old = ledger[key];
    const kept = old?.en === english && old.text === text ? old : { en: english, text };
    if (now.has(key)) entries.push([key, { ...kept, [round]: date }]);
    else if (old !== undefined) entries.push([key, old]);
  }
  return Object.fromEntries(entries);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readEntry(raw: unknown, where: string): Entry {
  if (!isRecord(raw) || typeof raw['en'] !== 'string' || typeof raw['text'] !== 'string') throw new Error(`${where} is not a review.`);
  const rounds = ROUNDS.flatMap((round) => {
    const date = raw[round];
    if (date === undefined) return [];
    if (typeof date !== 'string') throw new Error(`${where} has a ${round} review without a date.`);
    return [[round, date] as const];
  });
  return { en: raw['en'], text: raw['text'], ...Object.fromEntries(rounds) };
}

export function parseLedger(text: string): Ledger {
  const raw: unknown = JSON.parse(text);
  const read = (lang: ReviewedLanguage): LanguageLedger => {
    const entries = isRecord(raw) ? raw[lang] : undefined;
    if (!isRecord(entries)) throw new Error(`${LEDGER_FILE} has no ${lang}.`);
    return Object.fromEntries(Object.entries(entries).map(([key, entry]) => [key, readEntry(entry, `${lang} ${key}`)]));
  };
  return { hi: read('hi'), kn: read('kn') };
}

export function readLedger(): Ledger {
  return parseLedger(fs.readFileSync(path.join(ROOT, LEDGER_FILE), 'utf8'));
}

export function writeLedger(ledger: Ledger): void {
  fs.writeFileSync(path.join(ROOT, LEDGER_FILE), `${JSON.stringify(ledger, null, 2)}\n`, 'utf8');
}

/** The English without the Hindi name that "Simple · सरल" carries beside it, which would give the answer away. */
function englishOnly(text: string): string {
  return text.replace(/ · \p{Script=Devanagari}+/u, '');
}

function described(line: Line): string {
  return `## ${line.key}\nEnglish: ${englishOnly(line.en)}\nWhere and who: ${contextOf(line.key) ?? ''}${line.of === undefined ? '' : ` The exercise: "${line.of}".`}\n`;
}

/** What a blind writer is given: the English, where it shows and who reads it. Never our translation. */
export function briefFor(lines: readonly Line[]): string {
  return lines.map(described).join('\n');
}

/** What a critic is given: all of it, our translation included. */
export function fullFor(lines: readonly Line[]): string {
  return lines.map((line) => `${described(line)}Ours: ${line.text}\n`).join('\n');
}

/** What a blind back-translator is given: our translation and a number, with neither the English nor the key. */
export function bareFor(lines: readonly Line[]): string {
  return lines.map((line, at) => `${String(at + 1)}. ${line.text}`).join('\n');
}

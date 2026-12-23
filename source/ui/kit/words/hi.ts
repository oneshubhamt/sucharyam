/**
 * Every word the app shows, in Hindi (BUILD §1, rule 7). Everyday spoken Hindi, the words a person
 * would say aloud (PLAN §6). Typed as `WordList`, so a key missing from here, or one that English does
 * not have, is a compile error.
 *
 * Every line added or edited goes through the blind review (docs/LANGUAGE.md); all of them did on
 * 22 Dec 2026. No native reader has been through them yet. One word for one idea: सेव for save, जानकारी
 * for data (डेटा reads as an internet pack), वर्ज़न for version, सेटिंग, कसरत for exercise, मसल्स, वेट्स
 * for lifts (लिफ़्ट is an elevator), साइज़, लिस्ट, रिसर्च for the study (अध्ययन reads as schoolwork),
 * घरवाले for family, दबाना for tap, पहले जैसा करें for undo, प्लान for a plan. "This device" is यहाँ, or
 * फ़ोन या कंप्यूटर where यहाँ would point at nothing. The Simple presentation is सरल (owner).
 */

import type { WordList } from './words.ts';

export const hi: WordList = {
  'app.name': 'Sucharyam',
  'app.description': 'खाना, कसरत और दिन का प्लान, घर में सबके लिए। बिना इंटरनेट के भी चलता है।',

  'language.hi': 'हिंदी',
  'language.en': 'English',
  'language.kn': 'ಕನ್ನಡ',

  'firstRun.who': 'यह ऐप किसके लिए है?',
  'firstRun.back': 'वापस',
  'firstRun.saving': 'ऐप तैयार हो रहा है',
  'firstRun.failed': 'आपकी पसंद सेव नहीं हो पाई। फिर से कोशिश करें।',
  'profile.defaultName': 'मैं',

  'presentation.gym': 'जिम',
  'presentation.gym.line': 'सेट जल्दी लिखें और अपनी तरक़्क़ी देखें।',
  'presentation.everything': 'सब कुछ',
  'presentation.everything.line': 'खाना, कसरत और पोषण, पूरी जानकारी के साथ।',
  'presentation.simple': 'सरल',
  'presentation.simple.line': 'बहुत बड़े अक्षर, और हर काम बस एक बार दबाने से।',

  'place.tabs': 'ऐप की स्क्रीनें',
  'place.today': 'आज',
  'place.food': 'खाना',
  'place.training': 'कसरत',
  'place.lifts': 'वेट्स',
  'place.body': 'शरीर',
  'place.more': 'और भी',
  'place.food.line': 'आपके खाने के समय, आपकी पसंद और खाने की चीज़ों की लिस्ट यहाँ दिखेगी।',
  'place.training.line': 'आपकी वेट्स वाली कसरत और उसके चार्ट यहाँ दिखेंगे।',
  'place.body.line': 'आपका वज़न और शरीर के नाप यहाँ दिखेंगे।',
  'place.more.settings': 'सेटिंग',

  'section.slots': 'आपका दिन',
  'section.slots.line': 'दिन में कब क्या करना या खाना है, यहाँ दिखेगा। जिसका समय अभी है, वह सबसे पहले।',
  'section.workout': 'कसरत',
  'section.workout.line': 'आपकी कसरत यहाँ दिखेगी: सेट लिखें, पिछला सेट दोहराएँ, या टाइप करें।',
  'section.muscle-map': 'मसल्स',
  'section.muscle-map.line': 'इस हफ़्ते जिन मसल्स की कसरत हुई, वे यहाँ दिखेंगी।',
  'section.week-plan': 'इस हफ़्ते',
  'section.week-plan.line': 'मसल्स के हिसाब से हफ़्ते भर की कसरत का प्लान यहाँ दिखेगा।',
  'section.nutrients': 'पोषण',
  'section.nutrients.line': 'आज का और इस हफ़्ते का पोषण यहाँ दिखेगा, जैसे प्रोटीन और विटामिन।',

  'simple.today': 'आज',
  'simple.day-strip': 'मेरा दिन',
  'simple.day-cards': 'अभी',
  'simple.day-cards.line': 'कसरत जल्द यहाँ दिखेगी',
  'simple.done': 'हो गया',
  'simple.partly': 'थोड़ा हो गया',
  'simple.not-today': 'आज नहीं',
  'simple.to-come': 'अभी समय नहीं हुआ',
  'simple.family': 'घरवालों के लिए',
  'simple.study-door': 'फ़िज़ियो के लिए',
  'simple.door.line': 'इससे ऐप बदल जाएगा',
  'simple.door.back': 'वापस मेरा दिन दिखाएँ',
  'simple.door.open': 'सेटिंग खोलें',

  'settings.title': 'सेटिंग',
  'settings.back': 'वापस',
  'settings.language': 'भाषा',
  'settings.theme': 'स्क्रीन का रंग',
  'theme.auto': 'फ़ोन या कंप्यूटर जैसा',
  'theme.light': 'हल्का',
  'theme.dark': 'गहरा',
  'settings.size': 'अक्षरों का साइज़',
  'settings.smaller': 'अक्षर छोटे करें',
  'settings.larger': 'अक्षर बड़े करें',
  'settings.who': 'ऐप किसके लिए है',
  'settings.who.line': 'इसे बदलने से ऐप की स्क्रीनें, ‘आज’ में दिखने वाली चीज़ें और अक्षरों का साइज़ बदल जाएँगे।',
  'settings.readOnly': 'यह जानकारी Sucharyam के नए वर्ज़न में सेव हुई है। सेटिंग बदलने के लिए ऐप अपडेट करें।',

  'setup.title': 'किसी और के लिए ऐप सेट करें',
  'setup.row.line': 'रिसर्च के लिए: कोड, ऑपरेशन की तारीख़ और क्या-क्या लिखना है।',
  'setup.study': 'रिसर्च के लिए',
  'setup.code': 'रिसर्च का कोड',
  'setup.code.hint': 'सिर्फ़ वही कोड लिखें जो रिसर्च में दिया गया है। नाम, फ़ोन नंबर या अस्पताल से मिला नंबर कभी न लिखें।',
  'setup.code.wrong': 'कोड TKR-012 की तरह लिखें: अंग्रेज़ी के बड़े अक्षर, फिर नंबर। नंबर में छह से ज़्यादा अंक न हों।',
  'setup.operation': 'ऑपरेशन की तारीख़',
  'setup.operation.hint': 'सिर्फ़ तब भरें जब कसरत का प्लान इसी तारीख़ के हिसाब से हो।',
  'setup.operation.wrong': 'आज से एक साल पहले और एक साल बाद के बीच की तारीख़ चुनें, या इसे ख़ाली छोड़ दें।',
  'setup.logs': 'और क्या-क्या लिखना है',
  'setup.save': 'सेव करें',
  'setup.change': 'बदलें',
  'setup.remove': 'रिसर्च की सेटिंग हटाएँ',
  'setup.before': 'फ़ोन देने से पहले',
  'setup.lock': 'फ़ोन में स्क्रीन लॉक लगा है',
  'setup.lock.why': 'स्क्रीन लॉक न हो, तो फ़ोन जिसके भी हाथ में आए, उसे यहाँ सेव की हुई जानकारी दिख सकती है।',
  'setup.icon': 'ऐप होम स्क्रीन के आइकन से खुला है',
  'setup.icon.why': 'ऐप को ब्राउज़र में इस्तेमाल करने पर, ब्राउज़र सेव की हुई जानकारी बाद में हटा सकता है।',
  'setup.handover': 'फ़ोन मरीज़ को दें',
  'setup.none': 'कुछ नहीं',
  'setup.held': 'यह सेटिंग Sucharyam के नए वर्ज़न में सेव हुई है। इसे देखने या बदलने के लिए ऐप अपडेट करें।',
  'log.weekly-steps': 'हफ़्ते भर के क़दम',

  'undo.button': 'पहले जैसा करें',
  'undo.lang': 'भाषा बदल गई।',
  'undo.theme': 'स्क्रीन का रंग बदल गया।',
  'undo.scale': 'अक्षरों का साइज़ बदल गया।',
  'undo.presentation': 'ऐप की स्क्रीनें बदल गईं।',
  'undo.setup': 'रिसर्च की सेटिंग सेव हो गई।',
  'undo.setup-removed': 'रिसर्च की सेटिंग हट गई।',
  'undo.failed': 'पहले जैसा नहीं हो पाया: इसे बाद में फिर बदला गया है।',
  'save.failed': 'सेव नहीं हो पाया। फिर से कोशिश करें।',

  'start.choose': 'अपना नाम चुनें',
  'start.cleared': 'ब्राउज़र ने यहाँ सेव की हुई जानकारी हटा दी है',
  'start.cleared.line':
    'इस फ़ोन या कंप्यूटर पर जो लिखा गया था, वह अब नहीं है। उसे वापस लाने के लिए अभी कोई कॉपी भी नहीं है। घरवालों के लिखे प्लान ऐप के साथ वापस आ जाएँगे।',
  'start.again': 'फिर से शुरू करें',
  'start.stopped': 'Sucharyam में सेव की हुई जानकारी नहीं खुल रही है',
  'start.stopped.damaged': 'सेव की हुई जानकारी ख़राब हो गई है। ऐप ने उसमें कुछ नहीं बदला है।',
  'start.stopped.old-layout': 'सेव की हुई जानकारी ऐसे ढंग से रखी है कि ऐप का यह वर्ज़न उसे पढ़ नहीं सकता। ऐप ने उसमें कुछ नहीं बदला है।',
  'start.stopped.blocked': 'Sucharyam एक और टैब में खुला है, इसलिए यहाँ नहीं खुल रहा। वह टैब बंद करके फिर से कोशिश करें।',
  'start.stopped.unavailable': 'यह ब्राउज़र Sucharyam को यहाँ कुछ सेव नहीं करने दे रहा। प्राइवेट विंडो में ऐसा होता है।',
  'start.stopped.missing': 'सेव की हुई जानकारी यहाँ नहीं मिली।',
  'start.error': 'Sucharyam शुरू होते समय कुछ गड़बड़ हो गई।',
  'start.retry': 'फिर से कोशिश करें',
  'start.held': 'यह सेटिंग Sucharyam के नए वर्ज़न में सेव हुई है। इसे खोलने के लिए ऐप अपडेट करें।',
  'start.incomplete': 'सेटिंग का कुछ हिस्सा नहीं मिला, इसलिए Sucharyam इसे नहीं दिखा सकता।',

  'notice.read-only': 'यह जानकारी Sucharyam के नए वर्ज़न में सेव हुई है। कुछ बदलने के लिए ऐप अपडेट करें।',
  'notice.device-read-only': 'इस फ़ोन या कंप्यूटर पर ऐप चलाने वालों की लिस्ट Sucharyam के नए वर्ज़न में सेव हुई है। ऐप अपडेट करें।',
  'notice.behind': 'यहाँ की जानकारी पुरानी है। पिछली बार इससे नई जानकारी सेव हुई थी। शायद ब्राउज़र ने पुरानी कॉपी वापस रख दी है।',
  'notice.persistence': 'फ़ोन या कंप्यूटर में जगह कम होने पर ब्राउज़र Sucharyam में सेव की हुई जानकारी हटा सकता है।',
  'notice.close': 'बंद करें',
  'notice.update': 'ऐप का नया वर्ज़न आ गया है।',
  'notice.update.apply': 'अपडेट करें',
  'notice.updating': 'अपडेट हो रहा है…',

  'kit.less': 'घटाएँ',
  'kit.more': 'बढ़ाएँ',
  'kit.close': 'बंद करें',
  'kit.search': 'ढूँढ़ें',

  'unsupported.title': 'इस ब्राउज़र में Sucharyam नहीं चल सकता',
  'unsupported.missing': (names: string) => `इसमें ${names} नहीं है।`,
  'unsupported.update': 'ब्राउज़र अपडेट करें, या Sucharyam किसी दूसरे ब्राउज़र में खोलें।',
};

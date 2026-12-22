/**
 * Every word the app shows, in Hindi (BUILD §1, rule 7). Everyday spoken Hindi, the words a person
 * would say aloud (PLAN §6). Typed as `WordList`, so a key missing from here, or one that English does
 * not have, is a compile error.
 *
 * Reviewed on 13 Dec 2026 by an independent reviewer who first wrote its own Hindi from the English
 * alone, then compared (DECISIONS). The shared words: सेव for save, जानकारी for data (डेटा reads as an
 * internet pack), वर्ज़न for version, सेटिंग्स, यहाँ in place of "this device" (right on a phone or a
 * laptop), दबाना for tap, पहले जैसा करें for undo, प्लान for a plan.
 */

import type { WordList } from './words.ts';

export const hi: WordList = {
  'app.name': 'Sucharyam',
  'app.description': 'खाना, व्यायाम और दिन का प्लान, परिवार के हर व्यक्ति के लिए। इंटरनेट के बिना भी चलता है।',

  'language.hi': 'हिंदी',
  'language.en': 'English',
  'language.kn': 'ಕನ್ನಡ',

  'firstRun.who': 'यह किसके लिए है?',
  'firstRun.back': 'वापस',
  'firstRun.saving': 'तैयार हो रहा है',
  'firstRun.failed': 'यहाँ सेव नहीं हो पाया। फिर से कोशिश करें।',
  'profile.defaultName': 'मैं',

  'presentation.gym': 'जिम',
  'presentation.gym.line': 'सेट जल्दी लिखें और अपनी तरक्की देखें।',
  'presentation.everything': 'सब कुछ',
  'presentation.everything.line': 'खाना, कसरत और पोषण, पूरे ब्योरे के साथ।',
  'presentation.simple': 'सरल',
  'presentation.simple.line': 'बहुत बड़े अक्षर, और हर काम बस एक बार दबाने से।',

  'place.tabs': 'स्क्रीन',
  'place.today': 'आज',
  'place.food': 'खाना',
  'place.training': 'कसरत',
  'place.lifts': 'एक्सरसाइज़',
  'place.body': 'शरीर',
  'place.more': 'और',
  'place.food.line': 'आपके खाने के समय, आपकी पसंद और खानों की सूची यहाँ होगी।',
  'place.training.line': 'आपकी एक्सरसाइज़ और उनके चार्ट यहाँ होंगे।',
  'place.body.line': 'आपका वज़न और नाप यहाँ होंगे।',
  'place.more.settings': 'सेटिंग्स',

  'section.slots': 'आपका दिन',
  'section.slots.line': 'आपके दिन भर के काम यहाँ होंगे, जो अभी करना है वह सबसे पहले।',
  'section.workout': 'कसरत',
  'section.workout.line': 'आपकी कसरत यहाँ होगी: सेट लिखें, पिछला दोहराएँ, या टाइप करें।',
  'section.muscle-map': 'मांसपेशियाँ',
  'section.muscle-map.line': 'इस हफ़्ते जिन मांसपेशियों की कसरत हुई, वे यहाँ दिखेंगी।',
  'section.week-plan': 'इस हफ़्ते',
  'section.week-plan.line': 'हफ़्ते का प्लान, मांसपेशियों के हिसाब से, यहाँ होगा।',
  'section.nutrients': 'पोषण',
  'section.nutrients.line': 'आज का और इस हफ़्ते का पोषण यहाँ होगा।',

  'simple.today': 'आज',
  'simple.day-strip': 'मेरा दिन',
  'simple.day-cards': 'अभी',
  'simple.day-cards.line': 'जल्दी आएगा',
  'simple.done': 'हो गया',
  'simple.partly': 'थोड़ा हुआ',
  'simple.not-today': 'आज नहीं',
  'simple.to-come': 'अभी बाक़ी है',
  'simple.family': 'परिवार के लिए',
  'simple.study-door': 'फ़िज़ियो के लिए',
  'simple.door.line': 'इससे ऐप बदलेगा',
  'simple.door.back': 'मेरे दिन पर वापस',
  'simple.door.open': 'सेटिंग्स खोलें',

  'settings.title': 'सेटिंग्स',
  'settings.back': 'वापस',
  'settings.language': 'भाषा',
  'settings.theme': 'स्क्रीन का रंग',
  'theme.auto': 'अपने-आप',
  'theme.light': 'हल्का',
  'theme.dark': 'गहरा',
  'settings.size': 'अक्षरों का आकार',
  'settings.smaller': 'छोटा करें',
  'settings.larger': 'बड़ा करें',
  'settings.who': 'किसके लिए',
  'settings.who.line': 'इससे स्क्रीन, ‘आज’ वाला पन्ना और अक्षरों का आकार बदल जाते हैं।',
  'settings.readOnly': 'इस व्यक्ति की जानकारी Sucharyam के नए वर्ज़न ने सेव की है। सेटिंग्स बदलने के लिए ऐप अपडेट करें।',

  'setup.title': 'किसी और के लिए तैयार करें',
  'setup.row.line': 'अध्ययन के लिए: उसका कोड, ऑपरेशन की तारीख़ और क्या-क्या लिखना है।',
  'setup.study': 'अध्ययन के लिए',
  'setup.code': 'अध्ययन का कोड',
  'setup.code.hint': 'सिर्फ़ अध्ययन का कोड। नाम, फ़ोन नंबर या अस्पताल का नंबर कभी नहीं।',
  'setup.code.wrong': 'कोड अंग्रेज़ी अक्षरों और नंबर से लिखें, जैसे TKR-012। इसमें ज़्यादा से ज़्यादा छह अंक हों।',
  'setup.operation': 'ऑपरेशन की तारीख़',
  'setup.operation.hint': 'तभी, जब व्यायाम इस तारीख़ के हिसाब से हों।',
  'setup.operation.wrong': 'आज से एक साल के अंदर की तारीख़ चुनें, या ख़ाली छोड़ दें।',
  'setup.logs': 'और क्या लिखना है',
  'setup.save': 'सेव करें',
  'setup.change': 'बदलें',
  'setup.remove': 'अध्ययन के लिए नहीं है',
  'setup.handover': 'फ़ोन उन्हें दे दें',
  'setup.none': 'कुछ नहीं',
  'setup.held': 'यह तैयारी Sucharyam के नए वर्ज़न ने सेव की है। इसे देखने या बदलने के लिए ऐप अपडेट करें।',
  'log.weekly-steps': 'हर हफ़्ते के क़दम',

  'undo.button': 'पहले जैसा करें',
  'undo.lang': 'भाषा बदल गई।',
  'undo.theme': 'स्क्रीन का रंग बदल गया।',
  'undo.scale': 'अक्षरों का आकार बदल गया।',
  'undo.presentation': 'स्क्रीन बदल गईं।',
  'undo.setup': 'अध्ययन की तैयारी सेव हो गई।',
  'undo.setup-removed': 'अध्ययन की तैयारी हटा दी गई।',
  'undo.failed': 'पहले जैसा नहीं हो सका: इस बीच यह बदल गया था।',
  'save.failed': 'सेव नहीं हुआ। फिर से कोशिश करें।',

  'start.choose': 'Sucharyam कौन इस्तेमाल कर रहा है?',
  'start.cleared': 'ब्राउज़र ने यहाँ सेव की हुई जानकारी हटा दी',
  'start.cleared.line':
    'यहाँ जो लिखा था, वह चला गया, और उसकी कोई कॉपी अभी नहीं है। परिवार के लिखे प्लान ऐप के साथ वापस आ जाते हैं।',
  'start.again': 'फिर से शुरू करें',
  'start.stopped': 'Sucharyam अपनी जानकारी नहीं खोल पा रहा',
  'start.stopped.damaged': 'सेव की हुई जानकारी ख़राब है। कुछ नहीं बदला गया।',
  'start.stopped.old-layout': 'सेव की हुई जानकारी ऐसे ढंग से रखी है कि यह वर्ज़न उसे पढ़ नहीं सकता। कुछ नहीं बदला गया।',
  'start.stopped.blocked': 'Sucharyam एक और टैब में भी खुला है, और जानकारी उसी के पास है। उसे बंद करके फिर से कोशिश करें।',
  'start.stopped.unavailable': 'यह ब्राउज़र Sucharyam को यहाँ कुछ सेव नहीं करने देता, जैसे प्राइवेट विंडो में।',
  'start.stopped.missing': 'सेव की हुई जानकारी यहाँ नहीं है।',
  'start.error': 'Sucharyam शुरू होते समय कुछ गड़बड़ हो गई।',
  'start.retry': 'फिर से कोशिश करें',
  'start.held': 'ये सेटिंग्स Sucharyam के नए वर्ज़न ने सेव की हैं। इन्हें खोलने के लिए ऐप अपडेट करें।',
  'start.incomplete': 'इनमें से कुछ सेटिंग्स नहीं मिलीं, इसलिए Sucharyam इन्हें नहीं दिखा सकता।',

  'notice.read-only': 'यह जानकारी Sucharyam के नए वर्ज़न ने सेव की है। बदलाव करने के लिए ऐप अपडेट करें।',
  'notice.device-read-only': 'यहाँ के लोगों की सूची Sucharyam के नए वर्ज़न ने सेव की है। ऐप अपडेट करें।',
  'notice.behind': 'यहाँ की जानकारी पिछली बार सेव की हुई जानकारी से पुरानी है: हो सकता है ब्राउज़र ने पुरानी कॉपी लौटा दी हो।',
  'notice.persistence': 'जगह कम होने पर ब्राउज़र Sucharyam की जानकारी हटा सकता है।',
  'notice.close': 'बंद करें',
  'notice.update': 'नया वर्ज़न तैयार है।',
  'notice.update.apply': 'अपडेट करें',
  'notice.updating': 'अपडेट हो रहा है…',

  'kit.less': 'कम',
  'kit.more': 'ज़्यादा',
  'kit.close': 'बंद करें',
  'kit.search': 'खोजें',

  'unsupported.title': 'यह ब्राउज़र Sucharyam नहीं चला सकता',
  'unsupported.missing': (names: string) => `इसमें ${names} नहीं है।`,
  'unsupported.update': 'ब्राउज़र अपडेट करें, या Sucharyam किसी दूसरे ब्राउज़र में खोलें।',
};

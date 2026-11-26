export type WorldRegion = 'Global' | 'Africa' | 'Middle East' | 'Asia Pacific' | 'Europe' | 'Americas';

export interface WorldLanguage {
  code: string;
  bcp47: string;
  nameEn: string;
  nativeName: string;
  flag: string;
  region: WorldRegion;
  dir: 'ltr' | 'rtl';
}

export const WORLD_LANGUAGES: WorldLanguage[] = [
  // Global & Primary Trade Languages
  { code: 'en', bcp47: 'en-US', nameEn: 'English', nativeName: 'English', flag: '🇺🇸', region: 'Global', dir: 'ltr' },
  { code: 'so', bcp47: 'so-SO', nameEn: 'Somali', nativeName: 'Af-Soomaali', flag: '🇸🇴', region: 'Africa', dir: 'ltr' },
  { code: 'ar', bcp47: 'ar-SA', nameEn: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', region: 'Middle East', dir: 'rtl' },
  { code: 'zh', bcp47: 'zh-CN', nameEn: 'Chinese (Simplified)', nativeName: '中文 (简体)', flag: '🇨🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'zh-TW', bcp47: 'zh-TW', nameEn: 'Chinese (Traditional)', nativeName: '中文 (繁體)', flag: '🇹🇼', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'es', bcp47: 'es-ES', nameEn: 'Spanish', nativeName: 'Español', flag: '🇪🇸', region: 'Global', dir: 'ltr' },
  { code: 'fr', bcp47: 'fr-FR', nameEn: 'French', nativeName: 'Français', flag: '🇫🇷', region: 'Global', dir: 'ltr' },
  { code: 'pt', bcp47: 'pt-PT', nameEn: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', region: 'Global', dir: 'ltr' },
  { code: 'hi', bcp47: 'hi-IN', nameEn: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'tr', bcp47: 'tr-TR', nameEn: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷', region: 'Middle East', dir: 'ltr' },
  { code: 'ru', bcp47: 'ru-RU', nameEn: 'Russian', nativeName: 'Русский', flag: '🇷🇺', region: 'Europe', dir: 'ltr' },
  { code: 'de', bcp47: 'de-DE', nameEn: 'German', nativeName: 'Deutsch', flag: '🇩🇪', region: 'Europe', dir: 'ltr' },
  { code: 'ja', bcp47: 'ja-JP', nameEn: 'Japanese', nativeName: '日本語', flag: '🇯🇵', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'ko', bcp47: 'ko-KR', nameEn: 'Korean', nativeName: '한국어', flag: '🇰🇷', region: 'Asia Pacific', dir: 'ltr' },

  // Africa
  { code: 'sw', bcp47: 'sw-KE', nameEn: 'Swahili', nativeName: 'Kiswahili', flag: '🇰🇪', region: 'Africa', dir: 'ltr' },
  { code: 'am', bcp47: 'am-ET', nameEn: 'Amharic', nativeName: 'አማርኛ', flag: '🇪🇹', region: 'Africa', dir: 'ltr' },
  { code: 'om', bcp47: 'om-ET', nameEn: 'Oromo', nativeName: 'Afaan Oromoo', flag: '🇪🇹', region: 'Africa', dir: 'ltr' },
  { code: 'ti', bcp47: 'ti-ER', nameEn: 'Tigrinya', nativeName: 'ትግርኛ', flag: '🇪🇷', region: 'Africa', dir: 'ltr' },
  { code: 'ha', bcp47: 'ha-NG', nameEn: 'Hausa', nativeName: 'Hausa', flag: '🇳🇬', region: 'Africa', dir: 'ltr' },
  { code: 'yo', bcp47: 'yo-NG', nameEn: 'Yoruba', nativeName: 'Yorùbá', flag: '🇳🇬', region: 'Africa', dir: 'ltr' },
  { code: 'ig', bcp47: 'ig-NG', nameEn: 'Igbo', nativeName: 'Igbo', flag: '🇳🇬', region: 'Africa', dir: 'ltr' },
  { code: 'zu', bcp47: 'zu-ZA', nameEn: 'Zulu', nativeName: 'isiZulu', flag: '🇿🇦', region: 'Africa', dir: 'ltr' },
  { code: 'xh', bcp47: 'xh-ZA', nameEn: 'Xhosa', nativeName: 'isiXhosa', flag: '🇿🇦', region: 'Africa', dir: 'ltr' },
  { code: 'af', bcp47: 'af-ZA', nameEn: 'Afrikaans', nativeName: 'Afrikaans', flag: '🇿🇦', region: 'Africa', dir: 'ltr' },
  { code: 'rw', bcp47: 'rw-RW', nameEn: 'Kinyarwanda', nativeName: 'Ikinyarwanda', flag: '🇷🇼', region: 'Africa', dir: 'ltr' },
  { code: 'lg', bcp47: 'lg-UG', nameEn: 'Luganda', nativeName: 'Luganda', flag: '🇺🇬', region: 'Africa', dir: 'ltr' },
  { code: 'sn', bcp47: 'sn-ZW', nameEn: 'Shona', nativeName: 'chiShona', flag: '🇿🇼', region: 'Africa', dir: 'ltr' },
  { code: 'ny', bcp47: 'ny-MW', nameEn: 'Chichewa', nativeName: 'Chichewa', flag: '🇲🇼', region: 'Africa', dir: 'ltr' },
  { code: 'mg', bcp47: 'mg-MG', nameEn: 'Malagasy', nativeName: 'Malagasy', flag: '🇲🇬', region: 'Africa', dir: 'ltr' },
  { code: 'wo', bcp47: 'wo-SN', nameEn: 'Wolof', nativeName: 'Wolof', flag: '🇸🇳', region: 'Africa', dir: 'ltr' },
  { code: 'ff', bcp47: 'ff-SN', nameEn: 'Fula / Fulani', nativeName: 'Fulfulde', flag: '🇬🇳', region: 'Africa', dir: 'ltr' },
  { code: 'st', bcp47: 'st-ZA', nameEn: 'Sesotho', nativeName: 'Sesotho', flag: '🇱🇸', region: 'Africa', dir: 'ltr' },
  { code: 'tn', bcp47: 'tn-BW', nameEn: 'Tswana', nativeName: 'Setswana', flag: '🇧🇼', region: 'Africa', dir: 'ltr' },
  { code: 'ln', bcp47: 'ln-CD', nameEn: 'Lingala', nativeName: 'Lingála', flag: '🇨🇩', region: 'Africa', dir: 'ltr' },
  { code: 'ak', bcp47: 'ak-GH', nameEn: 'Akan / Twi', nativeName: 'Akan', flag: '🇬🇭', region: 'Africa', dir: 'ltr' },
  { code: 'ee', bcp47: 'ee-GH', nameEn: 'Ewe', nativeName: 'Eʋegbe', flag: '🇹🇬', region: 'Africa', dir: 'ltr' },
  { code: 'bm', bcp47: 'bm-ML', nameEn: 'Bambara', nativeName: 'Bamanankan', flag: '🇲🇱', region: 'Africa', dir: 'ltr' },
  { code: 'rn', bcp47: 'rn-BI', nameEn: 'Kirundi', nativeName: 'Ikirundi', flag: '🇧🇮', region: 'Africa', dir: 'ltr' },

  // Middle East & Central Asia
  { code: 'fa', bcp47: 'fa-IR', nameEn: 'Persian (Farsi)', nativeName: 'فارسی', flag: '🇮🇷', region: 'Middle East', dir: 'rtl' },
  { code: 'ur', bcp47: 'ur-PK', nameEn: 'Urdu', nativeName: 'اردو', flag: '🇵🇰', region: 'Asia Pacific', dir: 'rtl' },
  { code: 'ku', bcp47: 'ku-IQ', nameEn: 'Kurdish', nativeName: 'کوردی / Kurdî', flag: '🇮🇶', region: 'Middle East', dir: 'rtl' },
  { code: 'ps', bcp47: 'ps-AF', nameEn: 'Pashto', nativeName: 'پښتو', flag: '🇦🇫', region: 'Middle East', dir: 'rtl' },
  { code: 'he', bcp47: 'he-IL', nameEn: 'Hebrew', nativeName: 'עברית', flag: '🇮🇱', region: 'Middle East', dir: 'rtl' },
  { code: 'az', bcp47: 'az-AZ', nameEn: 'Azerbaijani', nativeName: 'Azərbaycan dili', flag: '🇦🇿', region: 'Middle East', dir: 'ltr' },
  { code: 'uz', bcp47: 'uz-UZ', nameEn: 'Uzbek', nativeName: 'Oʻzbekcha', flag: '🇺🇿', region: 'Middle East', dir: 'ltr' },
  { code: 'kk', bcp47: 'kk-KZ', nameEn: 'Kazakh', nativeName: 'Қазақша', flag: '🇰🇿', region: 'Middle East', dir: 'ltr' },
  { code: 'tk', bcp47: 'tk-TM', nameEn: 'Turkmen', nativeName: 'Türkmençe', flag: '🇹🇲', region: 'Middle East', dir: 'ltr' },
  { code: 'ky', bcp47: 'ky-KG', nameEn: 'Kyrgyz', nativeName: 'Кыргызча', flag: '🇰🇬', region: 'Middle East', dir: 'ltr' },
  { code: 'tg', bcp47: 'tg-TJ', nameEn: 'Tajik', nativeName: 'Тоҷикӣ', flag: '🇹🇯', region: 'Middle East', dir: 'ltr' },
  { code: 'ka', bcp47: 'ka-GE', nameEn: 'Georgian', nativeName: 'ქართული', flag: '🇬🇪', region: 'Middle East', dir: 'ltr' },
  { code: 'hy', bcp47: 'hy-AM', nameEn: 'Armenian', nativeName: 'Հայերեն', flag: '🇦🇲', region: 'Middle East', dir: 'ltr' },

  // Asia Pacific
  { code: 'id', bcp47: 'id-ID', nameEn: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'ms', bcp47: 'ms-MY', nameEn: 'Malay', nativeName: 'Bahasa Melayu', flag: '🇲🇾', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'bn', bcp47: 'bn-BD', nameEn: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'pa', bcp47: 'pa-IN', nameEn: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🇮🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'ta', bcp47: 'ta-IN', nameEn: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'te', bcp47: 'te-IN', nameEn: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'mr', bcp47: 'mr-IN', nameEn: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'gu', bcp47: 'gu-IN', nameEn: 'Gujarati', nativeName: 'ગુજરાતી', flag: '🇮🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'kn', bcp47: 'kn-IN', nameEn: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'ml', bcp47: 'ml-IN', nameEn: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'or', bcp47: 'or-IN', nameEn: 'Odia (Oriya)', nativeName: 'ଓଡ଼ିଆ', flag: '🇮🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'as', bcp47: 'as-IN', nameEn: 'Assamese', nativeName: 'অসমীয়া', flag: '🇮🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'ne', bcp47: 'ne-NP', nameEn: 'Nepali', nativeName: 'नेपाली', flag: '🇳🇵', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'si', bcp47: 'si-LK', nameEn: 'Sinhala', nativeName: 'සිංහල', flag: '🇱🇰', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'vi', bcp47: 'vi-VN', nameEn: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'th', bcp47: 'th-TH', nameEn: 'Thai', nativeName: 'ไทย', flag: '🇹🇭', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'tl', bcp47: 'tl-PH', nameEn: 'Filipino / Tagalog', nativeName: 'Filipino', flag: '🇵🇭', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'my', bcp47: 'my-MM', nameEn: 'Burmese', nativeName: 'မြန်မာဘာသာ', flag: '🇲🇲', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'km', bcp47: 'km-KH', nameEn: 'Khmer', nativeName: 'ភាសាខ្មែរ', flag: '🇰🇭', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'lo', bcp47: 'lo-LA', nameEn: 'Lao', nativeName: 'ລາວ', flag: '🇱🇦', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'mn', bcp47: 'mn-MN', nameEn: 'Mongolian', nativeName: 'Монгол', flag: '🇲🇳', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'jv', bcp47: 'jv-ID', nameEn: 'Javanese', nativeName: 'Basa Jawa', flag: '🇮🇩', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'su', bcp47: 'su-ID', nameEn: 'Sundanese', nativeName: 'Basa Sunda', flag: '🇮🇩', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'sd', bcp47: 'sd-PK', nameEn: 'Sindhi', nativeName: 'سنڌي', flag: '🇵🇰', region: 'Asia Pacific', dir: 'rtl' },
  { code: 'ug', bcp47: 'ug-CN', nameEn: 'Uyghur', nativeName: 'ئۇيغۇرچە', flag: '🌐', region: 'Asia Pacific', dir: 'rtl' },
  { code: 'dv', bcp47: 'dv-MV', nameEn: 'Dhivehi', nativeName: 'ދިވެހި', flag: '🇲🇻', region: 'Asia Pacific', dir: 'rtl' },
  { code: 'mi', bcp47: 'mi-NZ', nameEn: 'Māori', nativeName: 'Te Reo Māori', flag: '🇳🇿', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'sm', bcp47: 'sm-WS', nameEn: 'Samoan', nativeName: 'Gagana Sāmoa', flag: '🇼🇸', region: 'Asia Pacific', dir: 'ltr' },
  { code: 'fj', bcp47: 'fj-FJ', nameEn: 'Fijian', nativeName: 'Na Vosa Vakaviti', flag: '🇫🇯', region: 'Asia Pacific', dir: 'ltr' },

  // Europe
  { code: 'it', bcp47: 'it-IT', nameEn: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', region: 'Europe', dir: 'ltr' },
  { code: 'nl', bcp47: 'nl-NL', nameEn: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', region: 'Europe', dir: 'ltr' },
  { code: 'pl', bcp47: 'pl-PL', nameEn: 'Polish', nativeName: 'Polski', flag: '🇵🇱', region: 'Europe', dir: 'ltr' },
  { code: 'uk', bcp47: 'uk-UA', nameEn: 'Ukrainian', nativeName: 'Українська', flag: '🇺🇦', region: 'Europe', dir: 'ltr' },
  { code: 'ro', bcp47: 'ro-RO', nameEn: 'Romanian', nativeName: 'Română', flag: '🇷🇴', region: 'Europe', dir: 'ltr' },
  { code: 'el', bcp47: 'el-GR', nameEn: 'Greek', nativeName: 'Ελληνικά', flag: '🇬🇷', region: 'Europe', dir: 'ltr' },
  { code: 'cs', bcp47: 'cs-CZ', nameEn: 'Czech', nativeName: 'Čeština', flag: '🇨🇿', region: 'Europe', dir: 'ltr' },
  { code: 'sk', bcp47: 'sk-SK', nameEn: 'Slovak', nativeName: 'Slovenčina', flag: '🇸🇰', region: 'Europe', dir: 'ltr' },
  { code: 'hu', bcp47: 'hu-HU', nameEn: 'Hungarian', nativeName: 'Magyar', flag: '🇭🇺', region: 'Europe', dir: 'ltr' },
  { code: 'bg', bcp47: 'bg-BG', nameEn: 'Bulgarian', nativeName: 'Български', flag: '🇧🇬', region: 'Europe', dir: 'ltr' },
  { code: 'sr', bcp47: 'sr-RS', nameEn: 'Serbian', nativeName: 'Српски', flag: '🇷🇸', region: 'Europe', dir: 'ltr' },
  { code: 'hr', bcp47: 'hr-HR', nameEn: 'Croatian', nativeName: 'Hrvatski', flag: '🇭🇷', region: 'Europe', dir: 'ltr' },
  { code: 'bs', bcp47: 'bs-BA', nameEn: 'Bosnian', nativeName: 'Bosanski', flag: '🇧🇦', region: 'Europe', dir: 'ltr' },
  { code: 'sl', bcp47: 'sl-SI', nameEn: 'Slovenian', nativeName: 'Slovenščina', flag: '🇸🇮', region: 'Europe', dir: 'ltr' },
  { code: 'sq', bcp47: 'sq-AL', nameEn: 'Albanian', nativeName: 'Shqip', flag: '🇦🇱', region: 'Europe', dir: 'ltr' },
  { code: 'mk', bcp47: 'mk-MK', nameEn: 'Macedonian', nativeName: 'Македонски', flag: '🇲🇰', region: 'Europe', dir: 'ltr' },
  { code: 'be', bcp47: 'be-BY', nameEn: 'Belarusian', nativeName: 'Беларуская', flag: '🇧🇾', region: 'Europe', dir: 'ltr' },
  { code: 'sv', bcp47: 'sv-SE', nameEn: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪', region: 'Europe', dir: 'ltr' },
  { code: 'no', bcp47: 'nb-NO', nameEn: 'Norwegian', nativeName: 'Norsk', flag: '🇳🇴', region: 'Europe', dir: 'ltr' },
  { code: 'da', bcp47: 'da-DK', nameEn: 'Danish', nativeName: 'Dansk', flag: '🇩🇰', region: 'Europe', dir: 'ltr' },
  { code: 'fi', bcp47: 'fi-FI', nameEn: 'Finnish', nativeName: 'Suomi', flag: '🇫🇮', region: 'Europe', dir: 'ltr' },
  { code: 'is', bcp47: 'is-IS', nameEn: 'Icelandic', nativeName: 'Íslenska', flag: '🇮🇸', region: 'Europe', dir: 'ltr' },
  { code: 'et', bcp47: 'et-EE', nameEn: 'Estonian', nativeName: 'Eesti', flag: '🇪🇪', region: 'Europe', dir: 'ltr' },
  { code: 'lv', bcp47: 'lv-LV', nameEn: 'Latvian', nativeName: 'Latviešu', flag: '🇱🇻', region: 'Europe', dir: 'ltr' },
  { code: 'lt', bcp47: 'lt-LT', nameEn: 'Lithuanian', nativeName: 'Lietuvių', flag: '🇱🇹', region: 'Europe', dir: 'ltr' },
  { code: 'ga', bcp47: 'ga-IE', nameEn: 'Irish', nativeName: 'Gaeilge', flag: '🇮🇪', region: 'Europe', dir: 'ltr' },
  { code: 'cy', bcp47: 'cy-GB', nameEn: 'Welsh', nativeName: 'Cymraeg', flag: '🏴󠁧󠁢󠁷󠁬󠁳󠁿', region: 'Europe', dir: 'ltr' },
  { code: 'gd', bcp47: 'gd-GB', nameEn: 'Scottish Gaelic', nativeName: 'Gàidhlig', flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', region: 'Europe', dir: 'ltr' },
  { code: 'mt', bcp47: 'mt-MT', nameEn: 'Maltese', nativeName: 'Malti', flag: '🇲🇹', region: 'Europe', dir: 'ltr' },
  { code: 'ca', bcp47: 'ca-ES', nameEn: 'Catalan', nativeName: 'Català', flag: '🇪🇸', region: 'Europe', dir: 'ltr' },
  { code: 'eu', bcp47: 'eu-ES', nameEn: 'Basque', nativeName: 'Euskara', flag: '🇪🇸', region: 'Europe', dir: 'ltr' },
  { code: 'gl', bcp47: 'gl-ES', nameEn: 'Galician', nativeName: 'Galego', flag: '🇪🇸', region: 'Europe', dir: 'ltr' },
  { code: 'lb', bcp47: 'lb-LU', nameEn: 'Luxembourgish', nativeName: 'Lëtzebuergesch', flag: '🇱🇺', region: 'Europe', dir: 'ltr' },
  { code: 'yi', bcp47: 'yi-001', nameEn: 'Yiddish', nativeName: 'ייִדיש', flag: '🌐', region: 'Europe', dir: 'rtl' },

  // Americas
  { code: 'ht', bcp47: 'ht-HT', nameEn: 'Haitian Creole', nativeName: 'Kreyòl Ayisyen', flag: '🇭🇹', region: 'Americas', dir: 'ltr' },
  { code: 'qu', bcp47: 'qu-PE', nameEn: 'Quechua', nativeName: 'Runasimi', flag: '🇵🇪', region: 'Americas', dir: 'ltr' },
  { code: 'gn', bcp47: 'gn-PY', nameEn: 'Guarani', nativeName: "Avañe'ẽ", flag: '🇵🇾', region: 'Americas', dir: 'ltr' },
  { code: 'ay', bcp47: 'ay-BO', nameEn: 'Aymara', nativeName: 'Aymar aru', flag: '🇧🇴', region: 'Americas', dir: 'ltr' },
];

export const getWorldLanguageByCode = (code: string): WorldLanguage => {
  return WORLD_LANGUAGES.find((l) => l.code.toLowerCase() === code.toLowerCase()) || WORLD_LANGUAGES[0];
};

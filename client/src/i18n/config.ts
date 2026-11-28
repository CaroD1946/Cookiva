import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation files
import enTranslation from './locales/en.json';
import viTranslation from './locales/vi.json';
import jaTranslation from './locales/ja.json';
import koTranslation from './locales/ko.json';
import zhCNTranslation from './locales/zh-CN.json';
import frTranslation from './locales/fr.json';
import esTranslation from './locales/es.json';
import thTranslation from './locales/th.json';

export const SUPPORTED_LANGUAGES = [
  { code: 'vi', name: 'Tiếng Việt', nativeName: 'Tiếng Việt' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'zh-CN', name: 'Simplified Chinese', nativeName: '简体中文' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย' },
] as const;

export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number]['code'];

const resources = {
  en: { translation: enTranslation },
  vi: { translation: viTranslation },
  ja: { translation: jaTranslation },
  ko: { translation: koTranslation },
  'zh-CN': { translation: zhCNTranslation },
  fr: { translation: frTranslation },
  es: { translation: esTranslation },
  th: { translation: thTranslation },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'vi',
    defaultNS: 'translation',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'carod_language',
    },
  });

export default i18n;

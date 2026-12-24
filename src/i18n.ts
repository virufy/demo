import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { registerLocale } from 'react-datepicker';
import {
  enUS, es, pt, fr, el, bn, th, tr, ja, hi, ar // <-- ADD 'ar' here
} from 'date-fns/locale';

// Locales
import { applyDocumentLanguage, languageData } from 'data/lang';
import * as locales from './locales';

registerLocale('en', enUS);
registerLocale('es', es);
registerLocale('pt', pt);
registerLocale('fr', fr);
registerLocale('el', el);
registerLocale('bn', bn);
registerLocale('th', th);
registerLocale('tr', tr);
registerLocale('ja', ja);
registerLocale('hi', hi);
registerLocale('ar', ar); // <-- REGISTER ARABIC locale here!

// Translations
i18n
  .use(LanguageDetector)
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources: locales,
    ns: ['main', 'setResult', 'footerReportProblems', 'predictionResult'],
    missingKeyHandler: false,

    supportedLngs: languageData.map(l => l.code),
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    fallbackLng: 'en',
    fallbackNS: 'main', // <-- This can stay 'main' if it's your primary fallback

    interpolation: {
      escapeValue: false,
    },
    debug: process.env.NODE_ENV === 'development',
  });

// Right-to-left layout and <html lang> follow the language
applyDocumentLanguage(i18n.language);
i18n.on('languageChanged', applyDocumentLanguage);

export default i18n;

export const languageData = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'pt', label: 'Português' },
  { code: 'fr', label: 'Français' },
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '简体中文' },
  { code: 'ko', label: '한국어' },
  { code: 'ar', label: 'العربية' },
  { code: 'tr', label: 'Türkçe' },
];

// Written to <html lang>, so browsers pick the right glyphs and voice.
const htmlLang: Record<string, string> = { zh: 'zh-Hans', pt: 'pt-BR' };
const rtlLanguages = ['ar'];

// Turns a browser tag ("pt-BR") or a code saved by an earlier version ("kr") into a language the app has.
export const toSupportedLanguage = (tag?: string | null): string => {
  const base = (tag || '').toLowerCase().split(/[-_]/)[0];
  const code = base === 'kr' ? 'ko' : base;
  return languageData.some(l => l.code === code) ? code : 'en';
};

export const applyDocumentLanguage = (tag?: string) => {
  const code = toSupportedLanguage(tag);
  document.documentElement.setAttribute('lang', htmlLang[code] || code);
  document.documentElement.setAttribute('dir', rtlLanguages.includes(code) ? 'rtl' : 'ltr');
};

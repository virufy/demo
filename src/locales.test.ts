import fs from 'fs';
import path from 'path';

import { languageData, toSupportedLanguage } from 'data/lang';
import * as locales from './locales';

type Tree = { [key: string]: string | Tree };

const flatten = (tree: Tree, prefix = ''): Record<string, string> => Object.entries(tree).reduce((all, [key, value]) => ({
  ...all,
  ...(typeof value === 'string' ? { [prefix + key]: value } : flatten(value, `${prefix}${key}.`)),
}), {});

const all = Object.fromEntries(Object.entries(locales).map(([code, tree]) => [code, flatten(tree as Tree)]));
const tags = (text: string) => (text.match(/<[^>]+>|{{[^}]+}}/g) || []).sort();
const others = languageData.map(l => l.code).filter(code => code !== 'en');

const sources = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
  const file = path.join(dir, entry.name);
  if (entry.isDirectory()) return sources(file);
  return /\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name) ? [file] : [];
});

test('every language in the menu has a translation file, and the other way round', () => {
  expect(Object.keys(all).sort()).toEqual(languageData.map(l => l.code).sort());
});

test.each(others)('%s has every text, translated, with the same markup as English', code => {
  expect(Object.keys(all[code]).sort()).toEqual(Object.keys(all.en).sort());
  Object.entries(all.en).forEach(([key, english]) => {
    expect(all[code][key].trim()).not.toBe('');
    expect([key, tags(all[code][key])]).toEqual([key, tags(english)]);
    if (key !== 'recordingsIntroduction.recordCough.title') expect([key, all[code][key]]).not.toEqual([key, english]);
  });
});

test('every text the app asks for exists', () => {
  const used = sources(path.resolve(process.cwd(), 'src')).flatMap(file => (
    fs.readFileSync(file, 'utf8').match(/\b(main|helpVirufy|setResult|recordingsIntroduction|micHelp|recordingsRecord|predictionResult|footerReportProblems):[A-Za-z0-9.]+/g) || []
  ));
  expect(used.length).toBeGreaterThan(20);
  used.filter(key => !key.endsWith('.')).forEach(key => expect(Object.keys(all.en)).toContain(key.replace(':', '.')));
});

test.each(Object.keys(all))('%s never shows a percentage or a condition name', code => {
  const screens = Object.entries(all[code]).filter(([key]) => key !== 'main.virufyInfo').map(([, text]) => text).join(' ');
  expect(screens).not.toMatch(/%|covid|asthma|rsv|\bflu\b/i);
});

test('browser tags and codes saved by earlier versions map to a language in the menu', () => {
  expect(['zh-CN', 'pt-BR', 'kr', 'ko-KR', 'de', undefined].map(toSupportedLanguage)).toEqual(['zh', 'pt', 'ko', 'ko', 'en', 'en']);
});

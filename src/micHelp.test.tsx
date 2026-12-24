import { readFileSync } from 'fs';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';

import MicHelp from 'components/MicHelp';
import { languageData } from 'data/lang';
import {
  explainMicError, getMicSteps, hasNoAddressBar, MicProblem, needsReloadToAskAgain,
} from 'helper/micAccess';
import { theme } from 'theme';
import i18n from './i18n';

const ua = {
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
  iphoneChrome: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1',
  iphoneLine: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/15.0.0',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15',
  android: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
  androidInstagram: 'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36 Instagram 300.0',
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  firefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:145.0) Gecko/20100101 Firefox/145.0',
};
const set = (target: object, key: string, value: unknown) => Object.defineProperty(target, key, { value, configurable: true });
const refused = { name: 'NotAllowedError' };

beforeEach(() => {
  window.scrollTo = jest.fn();
  set(window, 'isSecureContext', true);
  set(navigator, 'mediaDevices', { getUserMedia: jest.fn() });
  set(navigator, 'permissions', { query: () => Promise.resolve({ state: 'denied' }) });
  set(navigator, 'userAgent', ua.chrome);
});

test('steps match the browser', () => {
  expect([ua.iphone, ua.iphoneChrome, ua.android, ua.mac, ua.chrome, ua.firefox].map(agent => getMicSteps(agent, 0)))
    .toEqual(['iphone', 'iphoneApp', 'android', 'mac', 'desktop', 'desktop']);
  expect(getMicSteps(ua.mac, 5)).toBe('iphone'); // an iPad says it is a Mac
  expect([ua.iphone, ua.iphoneChrome, ua.android, ua.mac, ua.chrome].map(agent => hasNoAddressBar(agent, 0))).not.toContain(true);
  expect([ua.iphoneLine, ua.androidInstagram].map(agent => hasNoAddressBar(agent, 5))).toEqual([true, true]);
});

test.each([
  ['refused earlier', refused, 5, 'blocked'],
  ['refused now', refused, 2000, 'blocked'],
  ['no microphone', { name: 'NotFoundError' }, 5, 'none'],
  ['in use', { name: 'NotReadableError' }, 5, 'busy'],
  ['anything else', new Error('x'), 5, 'busy'],
])('%s', async (_, error, waited, expected) => {
  expect(await explainMicError(error, waited)).toBe(expected);
});

test('a question closed without an answer can be asked again', async () => {
  set(navigator, 'permissions', { query: () => Promise.resolve({ state: 'prompt' }) });
  expect(await explainMicError(refused, 2000)).toBe('ask');
  set(navigator, 'userAgent', ua.firefox); // Firefox keeps refusing until the block is removed
  expect(await explainMicError(refused, 2000)).toBe('blocked');
});

test('Safari can be asked again after a refusal, if needed by loading the page again', async () => {
  set(navigator, 'userAgent', ua.iphone);
  expect(await explainMicError(refused, 2000)).toBe('ask');
  expect(await explainMicError(refused, 5)).toBe('blocked');
  expect(needsReloadToAskAgain('blocked', 5)).toBe(true);
  set(navigator, 'userAgent', ua.chrome);
  expect(needsReloadToAskAgain('blocked', 5)).toBe(false);
});

test('pages where no microphone can work', async () => {
  set(navigator, 'userAgent', ua.iphoneLine);
  expect(await explainMicError(refused, 5)).toBe('page');
  set(navigator, 'mediaDevices', undefined);
  expect(await explainMicError(new Error('unsupported'), 5)).toBe('page');
  set(window, 'isSecureContext', false);
  expect(await explainMicError(new Error('unsupported'), 5)).toBe('page');
});

const problems: MicProblem[] = ['blocked', 'ask', 'waiting', 'none', 'busy', 'page', 'stopped'];
const agents = [ua.iphone, ua.iphoneChrome, ua.android, ua.mac, ua.chrome];

test.each(languageData.map(l => l.code))('%s: every message is complete and has a working button', async code => {
  await i18n.changeLanguage(code);
  problems.forEach(problem => (problem === 'blocked' ? agents : [ua.chrome]).forEach(agent => {
    set(navigator, 'userAgent', agent);
    const retry = jest.fn();
    const { unmount, container } = render(
      <ThemeProvider theme={theme}><MicHelp failure={{ kind: problem, stillFailing: true }} onRetry={retry} /></ThemeProvider>,
    );
    expect(screen.getByRole('heading')).toHaveFocus();
    expect(container.textContent).not.toMatch(/micHelp|steps\.|{{|}}/);
    expect(screen.queryAllByRole('listitem')).toHaveLength(problem === 'blocked' ? 3 : 0);
    expect(screen.queryAllByRole('link')).toHaveLength(problem === 'page' ? 1 : 0);
    fireEvent.click(screen.getByRole('button'));
    expect(retry).toHaveBeenCalledTimes(1);
    unmount();
  }));
});

test('nothing about a microphone problem is logged, saved or sent', () => {
  ['helper/micAccess.ts', 'components/MicHelp/MicHelp.tsx', 'components/MicRecorder/MicRecorder.tsx'].forEach(file => {
    expect(readFileSync(`${process.cwd()}/src/${file}`, 'utf8')).not.toMatch(/console\.|localStorage|sessionStorage|XMLHttpRequest|sendBeacon|axios/);
  });
});

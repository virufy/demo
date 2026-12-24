import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';

import PredictionResult from 'containers/SubmitSteps/Submission/PredictionResult';
import { languageData } from 'data/lang';
import { theme } from 'theme';
import i18n from './i18n';
import * as locales from './locales';

const show = async (code: string, stored: string | null) => {
  sessionStorage.clear();
  if (stored) sessionStorage.setItem('sampleResult', stored);
  await i18n.changeLanguage(code);
  render(<MemoryRouter><ThemeProvider theme={theme}><PredictionResult /></ThemeProvider></MemoryRouter>);
};

beforeAll(() => { window.scrollTo = jest.fn(); });

test.each(languageData.map(l => l.code))('%s: one outcome, marked as a sample and not a medical test', async code => {
  const text = (locales as any)[code].predictionResult;
  await show(code, 'positive');
  expect(screen.getAllByRole('heading')).toHaveLength(1);
  expect(screen.getByRole('heading').textContent).toBe(`${text.result} ${text.likelyPositive}`);
  expect(screen.getByRole('heading')).toHaveFocus();
  expect(document.body.textContent).not.toContain(text.likelyNegative);
  expect(screen.getByText(text.result)).toBeInTheDocument();
  expect(document.body.textContent).toContain(text.sampleNote.replace(/<[^>]+>/g, ''));
});

test.each([null, 'unknown', 'negative'])('stored choice %s shows the negative sample', async stored => {
  await show('en', stored);
  expect(screen.getByRole('heading').textContent).toBe('Demo: sample result Likely negative');
});

test('leaving the result forgets the choice', async () => {
  document.body.innerHTML = '<div id="wizard-buttons"></div>';
  await show('en', 'positive');
  fireEvent.click(screen.getByRole('button'));
  expect(sessionStorage.getItem('sampleResult')).toBeNull();
});

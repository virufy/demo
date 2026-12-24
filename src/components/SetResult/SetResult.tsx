import React from 'react';
import { useTranslation } from 'react-i18next';

import { getSampleResult, SampleResult, saveSampleResult } from 'data/sampleResult';

import { Fieldset, Legend, Option } from './style';

const options: ReadonlyArray<{ value: SampleResult; label: string }> = [
  { value: 'negative', label: 'predictionResult:likelyNegative' },
  { value: 'positive', label: 'predictionResult:likelyPositive' },
];

// Whoever runs the demo picks the sample shown at the end. Nothing is measured.
const SetResult = () => {
  const { t } = useTranslation();
  const [result, setResult] = React.useState<SampleResult>(getSampleResult);

  const choose = (value: SampleResult) => {
    setResult(value);
    saveSampleResult(value);
  };

  return (
    <Fieldset>
      <Legend>{t('setResult:selectResult')}</Legend>
      {options.map(({ value, label }) => (
        <Option key={value} selected={result === value}>
          <input
            type="radio"
            name="sampleResult"
            value={value}
            checked={result === value}
            onChange={() => choose(value)}
          />
          {t(label)}
        </Option>
      ))}
    </Fieldset>
  );
};

export default SetResult;

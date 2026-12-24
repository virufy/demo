// The demo analyses no audio. The result is whichever sample was picked on the first screen.
// Kept for this tab only, so a later visitor does not inherit the last choice.
export type SampleResult = 'negative' | 'positive';

const KEY = 'sampleResult';

export const getSampleResult = (): SampleResult => (
  sessionStorage.getItem(KEY) === 'positive' ? 'positive' : 'negative'
);

export const saveSampleResult = (result: SampleResult) => sessionStorage.setItem(KEY, result);

export const clearSampleResult = () => sessionStorage.removeItem(KEY);

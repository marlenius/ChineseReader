import { describe, expect, it } from 'vitest';
import { validateWordDetails } from '../utils/validators.js';
import { WORD_DETAIL_SENTINELS } from '../utils/wordDetailsDefaults.js';

const VALID_DETAILS = {
  partOfSpeech: 'noun',
  hskLevel: 1,
  strokeCount: 8,
  frequency: 'very common',
  definitions: ['China', 'Middle Kingdom'],
  examples: [
    {
      zh: '我来自中国。',
      pinyin: 'Wǒ lái zì Zhōngguó.',
      en: 'I am from China.',
    },
  ],
  mnemonic: '中 (middle) + 国 (country) = Middle Kingdom',
};

describe('validateWordDetails', () => {
  it('keeps valid dictionary JSON unchanged', () => {
    expect(validateWordDetails(VALID_DETAILS)).toEqual(VALID_DETAILS);
  });

  it('turns invalid hskLevel into null', () => {
    expect(validateWordDetails({ ...VALID_DETAILS, hskLevel: 10 }).hskLevel).toBe(
      null,
    );
  });

  it('turns empty definitions into No data', () => {
    expect(validateWordDetails({ ...VALID_DETAILS, definitions: [] }).definitions).toEqual([
      WORD_DETAIL_SENTINELS.noData,
    ]);
  });

  it('cuts extra examples down to two', () => {
    const examples = [
      { zh: '一', pinyin: 'yī', en: 'one' },
      { zh: '二', pinyin: 'èr', en: 'two' },
      { zh: '三', pinyin: 'sān', en: 'three' },
    ];

    expect(validateWordDetails({ ...VALID_DETAILS, examples }).examples).toHaveLength(2);
  });
});

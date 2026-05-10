import { describe, expect, it } from 'vitest';
import { analyseChineseText } from '../services/pinyinService.js';

function getTokens(text) {
  return analyseChineseText(text)
    .filter((block) => block.type === 'paragraph')
    .flatMap((block) => block.tokens);
}

describe('analyseChineseText', () => {
  it('returns one word with two chars for 中国', () => {
    const tokens = getTokens('中国');

    expect(tokens).toHaveLength(1);
    expect(tokens[0].type).toBe('word');
    expect(tokens[0].text).toBe('中国');
    expect(tokens[0].chars).toHaveLength(2);
  });

  it('keeps punctuation separate and non-clickable', () => {
    const tokens = getTokens('我来自中国。');
    const punctuation = tokens.find((token) => token.text === '。');

    expect(punctuation).toBeTruthy();
    expect(punctuation.type).toBe('punctuation');
  });

  it('keeps an empty line as lineBreak', () => {
    const blocks = analyseChineseText('你好\n\n中国');

    expect(blocks.map((block) => block.type)).toEqual([
      'paragraph',
      'lineBreak',
      'paragraph',
    ]);
  });

  it('returns per-character pinyin for 中国', () => {
    const token = getTokens('中国')[0];

    expect(token.chars.map((char) => char.pinyin)).toEqual(['zhōng', 'guó']);
  });
});

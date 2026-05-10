import { hasChineseChars } from './toneUtils.js';

export function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function roundToStep(value, step) {
  const rounded = Math.round(value / step) * step;
  return Number(rounded.toFixed(3));
}

export function collectUniqueCharacters(blocks) {
  const chars = [];

  for (const block of blocks) {
    if (block.type !== 'paragraph') continue;

    for (const token of block.tokens) {
      if (token.type !== 'word') continue;

      for (const item of token.chars) {
        if (item.char.length === 1 && hasChineseChars(item.char)) {
          chars.push(item.char);
        }
      }
    }
  }

  return Array.from(new Set(chars));
}

export function collectTopFrequentWords(blocks, topN = 3) {
  const frequencies = new Map();
  const wordTokens = new Map();

  for (const block of blocks) {
    if (block.type !== 'paragraph') continue;
    for (const token of block.tokens) {
      if (token.type !== 'word') continue;
      const count = frequencies.get(token.text) || 0;
      frequencies.set(token.text, count + 1);
      if (!wordTokens.has(token.text)) {
        wordTokens.set(token.text, token);
      }
    }
  }

  return Array.from(frequencies.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map((entry) => wordTokens.get(entry[0]));
}

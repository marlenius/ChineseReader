import { addDict, OutputFormat, segment } from 'pinyin-pro';
import CompleteDict from '@pinyin-pro/data/complete';
import {
  getToneNumberFromPinyin,
  hasChineseChars,
  isPunctuationToken,
} from '../utils/toneUtils.js';

addDict(CompleteDict);

const SEGMENT_OPTIONS = {
  format: OutputFormat.AllArray,
  toneType: 'symbol',
  segmentit: 2,
  toneSandhi: true,
  nonZh: 'consecutive',
  traditional: true,
};

const SENTENCE_BOUNDARIES = '。！？!?';

function getSentenceForRange(line, startIndex, endIndex) {
  let start = 0;
  let end = line.length;

  for (let index = startIndex - 1; index >= 0; index -= 1) {
    if (SENTENCE_BOUNDARIES.includes(line[index])) {
      start = index + 1;
      break;
    }
  }

  for (let index = endIndex; index < line.length; index += 1) {
    if (SENTENCE_BOUNDARIES.includes(line[index])) {
      end = index + 1;
      break;
    }
  }

  return line.slice(start, end).trim();
}

function classifyNonChinesePart(part) {
  if (/^\s+$/u.test(part)) return 'space';
  if (isPunctuationToken(part)) return 'punctuation';
  return 'space';
}

function splitNonChineseText(text) {
  if (!text) return [];

  const parts = [];
  let current = '';
  let currentType = null;

  for (const char of Array.from(text)) {
    const type = classifyNonChinesePart(char);

    if (currentType === null || type === currentType) {
      current += char;
      currentType = type;
    } else {
      parts.push({ type: currentType, text: current });
      current = char;
      currentType = type;
    }
  }

  if (current) {
    parts.push({ type: currentType, text: current });
  }

  return parts;
}

function createNonWordToken({ text, type, paragraphIndex, tokenIndex }) {
  return {
    id: `t-${paragraphIndex}-${tokenIndex}`,
    type,
    text,
    pinyin: '',
    chars: [],
    sentence: '',
    paragraphIndex,
    tokenIndex,
    hasStrokeOrder: false,
  };
}

function createWordToken({
  segmentItem,
  text,
  paragraphIndex,
  tokenIndex,
  sentence,
}) {
  const chars = segmentItem.flatMap((item, index) => {
    const originChars = Array.from(item.origin);

    return originChars.map((char, charIndex) => ({
      id: `t-${paragraphIndex}-${tokenIndex}-c-${index}-${charIndex}`,
      char,
      pinyin: hasChineseChars(char) ? item.result : '',
      tone: hasChineseChars(char) ? getToneNumberFromPinyin(item.result) : 0,
    }));
  });

  return {
    id: `t-${paragraphIndex}-${tokenIndex}`,
    type: 'word',
    text,
    pinyin: chars
      .map((char) => char.pinyin)
      .filter(Boolean)
      .join(' '),
    chars,
    sentence,
    paragraphIndex,
    tokenIndex,
    hasStrokeOrder: chars.some(
      (item) => item.char.length === 1 && hasChineseChars(item.char),
    ),
  };
}

export function analyseChineseText(text) {
  const normalizedText = text.replace(/\r\n/g, '\n');
  const lines = normalizedText.split('\n');

  return lines.map((line, paragraphIndex) => {
    if (line.length === 0) {
      return {
        id: `br-${paragraphIndex}`,
        type: 'lineBreak',
      };
    }

    const segments = segment(line, SEGMENT_OPTIONS);
    const tokens = [];
    let tokenIndex = 0;
    let cursor = 0;

    for (const segmentItem of segments) {
      const rawText = segmentItem.map((item) => item.origin).join('');
      const foundIndex = line.indexOf(rawText, cursor);
      const startIndex = foundIndex >= 0 ? foundIndex : cursor;
      const endIndex = startIndex + rawText.length;
      cursor = endIndex;

      if (!rawText) continue;

      if (!hasChineseChars(rawText)) {
        for (const part of splitNonChineseText(rawText)) {
          tokens.push(
            createNonWordToken({
              text: part.text,
              type: part.type,
              paragraphIndex,
              tokenIndex,
            }),
          );
          tokenIndex += 1;
        }
        continue;
      }

      tokens.push(
        createWordToken({
          segmentItem,
          text: rawText,
          paragraphIndex,
          tokenIndex,
          sentence: getSentenceForRange(line, startIndex, endIndex),
        }),
      );
      tokenIndex += 1;
    }

    return {
      id: `p-${paragraphIndex}`,
      type: 'paragraph',
      tokens,
    };
  });
}

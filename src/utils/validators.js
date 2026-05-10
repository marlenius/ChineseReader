import { WORD_DETAIL_SENTINELS } from './wordDetailsDefaults.js';

export function cleanJsonResponse(content = '') {
  return content
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

function stringOrDefault(value, fallback) {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function numberOrNull(value, isValid) {
  return typeof value === 'number' && Number.isFinite(value) && isValid(value)
    ? value
    : null;
}

export function validateWordDetails(value) {
  const source =
    value && typeof value === 'object' && !Array.isArray(value) ? value : {};

  const definitions = Array.isArray(source.definitions)
    ? source.definitions
        .filter((item) => typeof item === 'string' && item.trim())
        .map((item) => item.trim())
        .slice(0, 4)
    : [];

  const examples = Array.isArray(source.examples)
    ? source.examples
        .filter(
          (item) =>
            item &&
            typeof item === 'object' &&
            typeof item.zh === 'string' &&
            typeof item.pinyin === 'string' &&
            typeof item.en === 'string',
        )
        .map((item) => ({
          zh: item.zh.trim(),
          pinyin: item.pinyin.trim(),
          en: item.en.trim(),
        }))
        .filter((item) => item.zh && item.pinyin && item.en)
        .slice(0, 2)
    : [];

  return {
    partOfSpeech: stringOrDefault(
      source.partOfSpeech,
      WORD_DETAIL_SENTINELS.unknown,
    ),
    hskLevel: numberOrNull(
      source.hskLevel,
      (number) => number >= 1 && number <= 9,
    ),
    strokeCount: numberOrNull(source.strokeCount, (number) => number > 0),
    frequency: stringOrDefault(
      source.frequency,
      WORD_DETAIL_SENTINELS.unknown,
    ),
    definitions:
      definitions.length > 0 ? definitions : [WORD_DETAIL_SENTINELS.noData],
    examples,
    mnemonic:
      typeof source.mnemonic === 'string' ? source.mnemonic.trim() : '',
  };
}

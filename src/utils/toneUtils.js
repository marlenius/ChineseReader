const TONE_1 = /[āēīōūǖĀĒĪŌŪǕ]/;
const TONE_2 = /[áéíóúǘÁÉÍÓÚǗ]/;
const TONE_3 = /[ǎěǐǒǔǚǍĚǏǑǓǙ]/;
const TONE_4 = /[àèìòùǜÀÈÌÒÙǛ]/;
const CHINESE_CHARS = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u;
const PUNCTUATION =
  /^[，。！？、；：“”‘’（）《》〈〉…,.!?;:"'()[\]{}—-]+$/u;

export function getToneNumberFromPinyin(value = '') {
  if (TONE_1.test(value)) return 1;
  if (TONE_2.test(value)) return 2;
  if (TONE_3.test(value)) return 3;
  if (TONE_4.test(value)) return 4;
  return 0;
}

export function getToneClass(value = '') {
  return `tone-${getToneNumberFromPinyin(value)}`;
}

export function hasChineseChars(text = '') {
  return CHINESE_CHARS.test(text);
}

export function isPunctuationToken(text = '') {
  return PUNCTUATION.test(text);
}

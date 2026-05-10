function normalizeCachePart(value) {
  return String(value ?? '').trim().normalize('NFKC');
}

export function createWordDetailsCacheKey({
  model,
  word,
  pinyin = '',
  sentence = '',
  fullText = '',
}) {
  return [
    normalizeCachePart(model),
    normalizeCachePart(word),
    normalizeCachePart(pinyin).toLowerCase(),
    normalizeCachePart(sentence),
    normalizeCachePart(fullText),
  ].join('::');
}

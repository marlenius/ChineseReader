export const WORD_DETAIL_SENTINELS = {
  unknown: 'unknown',
  noData: 'No data',
};

export function isKnownWordDetail(value) {
  return (
    typeof value === 'string' &&
    value.trim() !== '' &&
    value !== WORD_DETAIL_SENTINELS.unknown &&
    value !== WORD_DETAIL_SENTINELS.noData
  );
}

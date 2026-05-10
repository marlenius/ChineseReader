export function createInitialQuizState(char) {
  return {
    char,
    mode: 'idle',
    actionId: 0,
    isLoading: false,
    loadError: null,
    totalMistakes: 0,
    strokesRemaining: null,
    completeMessage: '',
  };
}

export function getWriterKey(item, index) {
  return item.id ?? `${item.char}-${index}`;
}

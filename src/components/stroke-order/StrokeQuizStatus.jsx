export function StrokeQuizStatus({ state, className = '' }) {
  return (
    <div className={['stroke-quiz-status', className].filter(Boolean).join(' ')}>
      {state.mode === 'quiz'
        ? `Mistakes: ${state.totalMistakes} - Remaining: ${
            state.strokesRemaining ?? '...'
          }`
        : state.completeMessage}
    </div>
  );
}

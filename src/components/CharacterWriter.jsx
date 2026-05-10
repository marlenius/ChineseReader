import { useHanziWriter } from '../hooks/useHanziWriter.js';
import {
  preventDefaultAndStop,
  stopEventPropagation,
} from '../utils/eventGuards.js';

export default function CharacterWriter({
  character,
  size,
  strokeColor,
  outlineColor,
  radicalColor,
  highlightColor,
  drawingColor,
  strokeAnimationSpeed,
  delayBetweenStrokes,
  mode,
  actionId = 0,
  onActivate,
  onQuizMistake,
  onQuizCorrect,
  onQuizComplete,
}) {
  const { targetRef, isLoading, loadError } = useHanziWriter({
    character,
    size,
    strokeColor,
    outlineColor,
    radicalColor,
    highlightColor,
    drawingColor,
    strokeAnimationSpeed,
    delayBetweenStrokes,
    mode,
    actionId,
    onQuizMistake,
    onQuizCorrect,
    onQuizComplete,
  });

  const handleClick = (event) => {
    preventDefaultAndStop(event);

    if (mode !== 'quiz') {
      onActivate?.();
    }
  };

  return (
    <div
      className="character-writer-target"
      data-testid="character-writer-target"
      style={{ width: `${size}px`, height: `${size}px` }}
      onPointerDown={stopEventPropagation}
      onMouseDown={stopEventPropagation}
      onTouchStart={stopEventPropagation}
      onClick={handleClick}
      onDoubleClick={preventDefaultAndStop}
    >
      <div ref={targetRef} className="character-writer-canvas" />
      {isLoading ? <div className="character-writer-skeleton" /> : null}
      {loadError ? (
        <div className="character-writer-fallback">{loadError}</div>
      ) : null}
    </div>
  );
}

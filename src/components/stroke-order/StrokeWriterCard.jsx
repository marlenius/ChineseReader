import CharacterWriter from '../CharacterWriter.jsx';
import { StrokeControls } from './StrokeControls.jsx';
import { StrokeQuizStatus } from './StrokeQuizStatus.jsx';

export function StrokeWriterCard({
  item,
  index,
  state,
  writerKey,
  writerSize,
  settings,
  themeColors,
  onSetMode,
  onActivate,
  onMistake,
  onCorrect,
  onComplete,
  onExpand,
}) {
  return (
    <div className="character-writer-card">
      <CharacterWriter
        character={item.char}
        size={writerSize}
        strokeColor={themeColors.strokeColor}
        outlineColor={themeColors.outlineColor}
        radicalColor={settings.colorRadical ? themeColors.radicalColor : null}
        highlightColor={themeColors.highlightColor}
        drawingColor={themeColors.drawingColor}
        strokeAnimationSpeed={settings.strokeAnimationSpeed}
        delayBetweenStrokes={settings.delayBetweenStrokes}
        mode={state.mode}
        actionId={state.actionId}
        onActivate={() => onActivate(writerKey, item.char, state)}
        onQuizMistake={(data) => onMistake(writerKey, item.char, data)}
        onQuizCorrect={(data) => onCorrect(writerKey, item.char, data)}
        onQuizComplete={(data) => onComplete(writerKey, item.char, data)}
      />

      <StrokeControls
        writerKey={writerKey}
        char={item.char}
        state={state}
        showExpand={true}
        index={index}
        onSetMode={onSetMode}
        onExpand={onExpand}
      />
      <StrokeQuizStatus state={state} />
    </div>
  );
}

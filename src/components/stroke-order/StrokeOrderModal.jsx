import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import CharacterWriter from '../CharacterWriter.jsx';
import {
  preventDefaultAndStop,
  runWithStoppedEvent,
  stopEventPropagation,
} from '../../utils/eventGuards.js';
import { getWriterKey } from './strokeOrderState.js';
import { StrokeControls } from './StrokeControls.jsx';
import { StrokeQuizStatus } from './StrokeQuizStatus.jsx';

export function StrokeOrderModal({
  writerChars,
  expandedIndex,
  expandedItem,
  expandedKey,
  expandedState,
  expandedWriterSize,
  settings,
  themeColors,
  onClose,
  onSelectIndex,
  onSetMode,
  onActivate,
  onMistake,
  onCorrect,
  onComplete,
}) {
  if (!expandedItem) {
    return null;
  }

  return createPortal(
    <div className="stroke-modal-layer">
      <button
        className="stroke-modal-overlay"
        type="button"
        aria-label="Close expanded stroke order"
        onPointerDown={stopEventPropagation}
        onClick={(event) => runWithStoppedEvent(event, onClose)}
        onDoubleClick={preventDefaultAndStop}
      />
      <aside
        className="stroke-modal"
        role="dialog"
        aria-modal="true"
        onPointerDown={stopEventPropagation}
        onMouseDown={stopEventPropagation}
        onTouchStart={stopEventPropagation}
        onClick={stopEventPropagation}
        onDoubleClick={preventDefaultAndStop}
        aria-label={`Expanded stroke order for ${expandedItem.char}`}
      >
        <header className="stroke-modal-header">
          <div>
            <h3>Stroke order</h3>
            <p>Character {expandedItem.char}</p>
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Close expanded stroke order"
            onPointerDown={stopEventPropagation}
            onClick={(event) => runWithStoppedEvent(event, onClose)}
            onDoubleClick={preventDefaultAndStop}
          >
            <X size={20} />
          </button>
        </header>

        {writerChars.length > 1 ? (
          <div className="stroke-modal-tabs">
            {writerChars.map((item, index) => (
              <button
                type="button"
                key={getWriterKey(item, index)}
                aria-pressed={index === expandedIndex}
                onPointerDown={stopEventPropagation}
                onClick={(event) =>
                  runWithStoppedEvent(event, () => onSelectIndex(index))
                }
                onDoubleClick={preventDefaultAndStop}
              >
                {item.char}
              </button>
            ))}
          </div>
        ) : null}

        <div className="stroke-modal-stage">
          <div className="stroke-modal-writer">
            <CharacterWriter
              character={expandedItem.char}
              size={expandedWriterSize}
              strokeColor={themeColors.strokeColor}
              outlineColor={themeColors.outlineColor}
              radicalColor={
                settings.colorRadical ? themeColors.radicalColor : null
              }
              highlightColor={themeColors.highlightColor}
              drawingColor={themeColors.drawingColor}
              strokeAnimationSpeed={settings.strokeAnimationSpeed}
              delayBetweenStrokes={settings.delayBetweenStrokes}
              mode={expandedState.mode}
              actionId={expandedState.actionId}
              onActivate={() =>
                onActivate(expandedKey, expandedItem.char, expandedState)
              }
              onQuizMistake={(data) =>
                onMistake(expandedKey, expandedItem.char, data)
              }
              onQuizCorrect={(data) =>
                onCorrect(expandedKey, expandedItem.char, data)
              }
              onQuizComplete={(data) =>
                onComplete(expandedKey, expandedItem.char, data)
              }
            />
          </div>

          <StrokeControls
            writerKey={expandedKey}
            char={expandedItem.char}
            state={expandedState}
            showExpand={false}
            index={expandedIndex}
            className="stroke-modal-controls"
            onSetMode={onSetMode}
            onExpand={onSelectIndex}
          />
          <StrokeQuizStatus
            state={expandedState}
            className="stroke-modal-status"
          />
        </div>
      </aside>
    </div>,
    document.body,
  );
}

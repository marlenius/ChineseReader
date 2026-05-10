import { Maximize2, Pencil, Play, RotateCw } from 'lucide-react';
import {
  preventDefaultAndStop,
  runWithStoppedEvent,
  stopEventPropagation,
} from '../../utils/eventGuards.js';

export function StrokeControls({
  writerKey,
  char,
  state,
  showExpand,
  index,
  className = '',
  onSetMode,
  onExpand,
}) {
  return (
    <div className={['stroke-controls', className].filter(Boolean).join(' ')}>
      <button
        className="icon-button icon-button-small"
        type="button"
        aria-label={`Show how to write ${char}`}
        onPointerDown={stopEventPropagation}
        onClick={(event) =>
          runWithStoppedEvent(event, () => onSetMode(writerKey, char, 'animate'))
        }
        onDoubleClick={preventDefaultAndStop}
      >
        <Play size={16} />
      </button>
      <button
        className="icon-button icon-button-small"
        type="button"
        aria-label={`Loop writing animation for ${char}`}
        aria-pressed={state.mode === 'loop'}
        onPointerDown={stopEventPropagation}
        onClick={(event) =>
          runWithStoppedEvent(event, () => onSetMode(writerKey, char, 'loop'))
        }
        onDoubleClick={preventDefaultAndStop}
      >
        <RotateCw size={16} />
      </button>
      <button
        className="icon-button icon-button-small"
        type="button"
        aria-label={`Practice ${char}`}
        aria-pressed={state.mode === 'quiz'}
        onPointerDown={stopEventPropagation}
        onClick={(event) =>
          runWithStoppedEvent(event, () => onSetMode(writerKey, char, 'quiz'))
        }
        onDoubleClick={preventDefaultAndStop}
      >
        <Pencil size={16} />
      </button>
      {showExpand ? (
        <button
          className="icon-button icon-button-small stroke-expand-button"
          type="button"
          aria-label={`Expand stroke order for ${char}`}
          onPointerDown={stopEventPropagation}
          onClick={(event) =>
            runWithStoppedEvent(event, () => onExpand(index))
          }
          onDoubleClick={preventDefaultAndStop}
        >
          <Maximize2 size={16} />
          <span>Expand</span>
        </button>
      ) : null}
    </div>
  );
}

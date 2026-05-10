import { useEffect, useState } from 'react';
import {
  isChineseCharacter,
  preloadCharacterData,
} from '../services/hanziWriterService.js';
import { saveStrokeAttempt } from '../utils/strokeStats.js';
import { StrokeOrderModal } from './stroke-order/StrokeOrderModal.jsx';
import { StrokeWriterCard } from './stroke-order/StrokeWriterCard.jsx';
import {
  createInitialQuizState,
  getWriterKey,
} from './stroke-order/strokeOrderState.js';
import { useIsMobileWriter } from './stroke-order/useIsMobileWriter.js';

export default function StrokeOrderPanel({ chars, settings, themeColors }) {
  const writerChars = chars.filter(
    (item) => item.char.length === 1 && isChineseCharacter(item.char),
  );
  const [quizStates, setQuizStates] = useState({});
  const [expandedIndex, setExpandedIndex] = useState(null);
  const isMobile = useIsMobileWriter();
  const writerSize = isMobile ? 120 : 150;
  const expandedWriterSize = isMobile ? 248 : 360;

  useEffect(() => {
    if (expandedIndex === null || typeof document === 'undefined') {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setExpandedIndex(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [expandedIndex]);

  if (!settings.showStrokeOrder || writerChars.length === 0) {
    return null;
  }

  const getState = (key, char) =>
    quizStates[key] ?? createInitialQuizState(char);

  const updateQuizState = (key, char, updater) => {
    setQuizStates((current) => {
      const previous = current[key] ?? createInitialQuizState(char);
      return {
        ...current,
        [key]: updater(previous),
      };
    });
  };

  const loadStrokeCount = (key, char) => {
    preloadCharacterData(char)
      .then((data) => {
        const count = data?.strokes?.length ?? null;

        if (count !== null) {
          updateQuizState(key, char, (previous) => ({
            ...previous,
            strokesRemaining: count,
          }));
        }
      })
      .catch(() => null);
  };

  const setMode = (key, char, nextMode) => {
    updateQuizState(key, char, (previous) => {
      const shouldToggleToIdle =
        (previous.mode === 'loop' && nextMode === 'loop') ||
        (previous.mode === 'quiz' && nextMode === 'quiz');
      const mode = shouldToggleToIdle ? 'idle' : nextMode;

      return {
        ...previous,
        mode,
        actionId: (previous.actionId ?? 0) + 1,
        totalMistakes: mode === 'quiz' ? 0 : previous.totalMistakes,
        completeMessage: '',
      };
    });

    if (nextMode === 'quiz') {
      loadStrokeCount(key, char);
    }
  };

  const handleWriterActivate = (key, char, state) => {
    if (state.mode !== 'quiz') {
      setMode(key, char, 'animate');
    }
  };

  const handleMistake = (key, char, data) => {
    updateQuizState(key, char, (previous) => ({
      ...previous,
      totalMistakes:
        typeof data?.totalMistakes === 'number'
          ? data.totalMistakes
          : previous.totalMistakes + 1,
      strokesRemaining:
        typeof data?.strokesRemaining === 'number'
          ? data.strokesRemaining
          : previous.strokesRemaining,
    }));
  };

  const handleCorrect = (key, char, data) => {
    updateQuizState(key, char, (previous) => ({
      ...previous,
      strokesRemaining:
        typeof data?.strokesRemaining === 'number'
          ? data.strokesRemaining
          : Math.max(0, (previous.strokesRemaining ?? 1) - 1),
    }));
  };

  const handleComplete = (key, char, data) => {
    updateQuizState(key, char, (previous) => {
      const mistakes =
        typeof data?.totalMistakes === 'number'
          ? data.totalMistakes
          : previous.totalMistakes;

      saveStrokeAttempt({ char, mistakes });

      return {
        ...previous,
        totalMistakes: mistakes,
        strokesRemaining: 0,
        completeMessage: `Done - ${mistakes} mistakes`,
      };
    });
  };

  const expandedItem =
    expandedIndex === null ? null : writerChars[expandedIndex] ?? null;
  const expandedKey =
    expandedItem === null ? null : getWriterKey(expandedItem, expandedIndex);
  const expandedState =
    expandedItem === null
      ? null
      : getState(expandedKey, expandedItem.char);

  return (
    <section className="stroke-order-section">
      <h3>Stroke order</h3>
      <div className="stroke-order-list">
        {writerChars.map((item, index) => {
          const key = getWriterKey(item, index);
          const state = getState(key, item.char);

          return (
            <StrokeWriterCard
              key={key}
              item={item}
              index={index}
              state={state}
              writerKey={key}
              writerSize={writerSize}
              settings={settings}
              themeColors={themeColors}
              onSetMode={setMode}
              onActivate={handleWriterActivate}
              onMistake={handleMistake}
              onCorrect={handleCorrect}
              onComplete={handleComplete}
              onExpand={setExpandedIndex}
            />
          );
        })}
      </div>

      <StrokeOrderModal
        writerChars={writerChars}
        expandedIndex={expandedIndex}
        expandedItem={expandedItem}
        expandedKey={expandedKey}
        expandedState={expandedState}
        expandedWriterSize={expandedWriterSize}
        settings={settings}
        themeColors={themeColors}
        onClose={() => setExpandedIndex(null)}
        onSelectIndex={setExpandedIndex}
        onSetMode={setMode}
        onActivate={handleWriterActivate}
        onMistake={handleMistake}
        onCorrect={handleCorrect}
        onComplete={handleComplete}
      />
    </section>
  );
}

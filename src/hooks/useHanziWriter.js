import { useEffect, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import {
  cachedCharDataLoader,
  preloadCharacterData,
} from '../services/hanziWriterService.js';

const LOAD_ERROR = 'Failed to load stroke order';

function createOptions(options) {
  return {
    width: options.size,
    height: options.size,
    padding: 8,
    renderer: 'svg',
    showOutline: true,
    showCharacter: true,
    strokeColor: options.strokeColor,
    outlineColor: options.outlineColor,
    radicalColor: options.radicalColor ?? null,
    highlightColor: options.highlightColor,
    drawingColor: options.drawingColor,
    strokeAnimationSpeed: options.strokeAnimationSpeed,
    delayBetweenStrokes: options.delayBetweenStrokes,
    highlightOnComplete: true,
    charDataLoader: cachedCharDataLoader,
  };
}

function setAnimationOptions(writer, strokeAnimationSpeed, delayBetweenStrokes) {
  if (writer?._options) {
    writer._options.strokeAnimationSpeed = strokeAnimationSpeed;
    writer._options.delayBetweenStrokes = delayBetweenStrokes;
  }
}

function settleWriterCommand(result) {
  if (result && typeof result.catch === 'function') {
    result.catch(() => null);
  }
}

function callWriter(writer, methodName, ...args) {
  try {
    settleWriterCommand(writer?.[methodName]?.(...args));
  } catch {
    // HanziWriter commands are best-effort UI updates.
  }
}

export function useHanziWriter({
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
  onQuizMistake,
  onQuizCorrect,
  onQuizComplete,
}) {
  const targetRef = useRef(null);
  const writerRef = useRef(null);
  const currentCharacterRef = useRef(character);
  const previousModeRef = useRef('idle');
  const quizCallbacksRef = useRef({});
  const previousColorsRef = useRef(null);
  const [writerVersion, setWriterVersion] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let isCancelled = false;
    const target = targetRef.current;
    const initialOptions = {
      character,
      size,
      strokeColor,
      outlineColor,
      radicalColor,
      highlightColor,
      drawingColor,
      strokeAnimationSpeed,
      delayBetweenStrokes,
    };

    async function createWriter() {
      if (!target) return;

      setIsLoading(true);
      setLoadError(null);

      try {
        await preloadCharacterData(initialOptions.character);

        if (isCancelled) return;

        writerRef.current = HanziWriter.create(
          target,
          initialOptions.character,
          createOptions(initialOptions),
        );
        currentCharacterRef.current = initialOptions.character;
        setIsLoading(false);
        setWriterVersion((version) => version + 1);
      } catch {
        if (!isCancelled) {
          setLoadError(LOAD_ERROR);
          setIsLoading(false);
        }
      }
    }

    createWriter();

    return () => {
      isCancelled = true;
      const writer = writerRef.current;

      if (writer) {
        callWriter(writer, 'cancelQuiz');
        if (previousModeRef.current !== 'quiz') {
          callWriter(writer, 'pauseAnimation');
        }
      }

      writerRef.current = null;

      if (target) {
        target.innerHTML = '';
      }
    };
    // The writer is intentionally created once; later prop changes are handled
    // by focused effects for character, size, color, and mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    quizCallbacksRef.current = {
      onQuizMistake,
      onQuizCorrect,
      onQuizComplete,
    };
  }, [onQuizComplete, onQuizCorrect, onQuizMistake]);

  useEffect(() => {
    const writer = writerRef.current;

    if (!writer || character === currentCharacterRef.current) return undefined;

    let isCancelled = false;

    async function changeCharacter() {
      setIsLoading(true);
      setLoadError(null);
      writer.cancelQuiz?.();

      try {
        await preloadCharacterData(character);

        if (isCancelled) return;

        await writer.setCharacter(character);

        if (!isCancelled) {
          currentCharacterRef.current = character;
          setIsLoading(false);
        }
      } catch {
        if (!isCancelled) {
          setLoadError(LOAD_ERROR);
          setIsLoading(false);
        }
      }
    }

    changeCharacter();

    return () => {
      isCancelled = true;
    };
  }, [character, writerVersion]);

  useEffect(() => {
    const writer = writerRef.current;
    callWriter(writer, 'updateDimensions', { width: size, height: size });
  }, [size, writerVersion]);

  useEffect(() => {
    const writer = writerRef.current;

    if (!writer) return;

    const colors = {
      strokeColor,
      outlineColor,
      radicalColor: radicalColor ?? null,
      highlightColor,
      drawingColor,
    };

    if (previousColorsRef.current === null) {
      previousColorsRef.current = colors;
      return;
    }

    callWriter(writer, 'updateColor', 'strokeColor', strokeColor);
    callWriter(writer, 'updateColor', 'outlineColor', outlineColor);
    callWriter(writer, 'updateColor', 'radicalColor', radicalColor ?? null);
    callWriter(writer, 'updateColor', 'highlightColor', highlightColor);
    callWriter(writer, 'updateColor', 'drawingColor', drawingColor);
    previousColorsRef.current = colors;
  }, [
    drawingColor,
    highlightColor,
    outlineColor,
    radicalColor,
    strokeColor,
    writerVersion,
  ]);

  useEffect(() => {
    setAnimationOptions(writerRef.current, strokeAnimationSpeed, delayBetweenStrokes);
  }, [delayBetweenStrokes, strokeAnimationSpeed, writerVersion]);

  useEffect(() => {
    const writer = writerRef.current;

    if (!writer || loadError) return;

    const previousMode = previousModeRef.current;

    if (mode !== 'quiz') {
      callWriter(writer, 'cancelQuiz');
    }

    if (mode === 'idle') {
      if (previousMode !== 'quiz') {
        callWriter(writer, 'pauseAnimation');
      }
      callWriter(writer, 'showOutline');
      callWriter(writer, 'showCharacter');
    }

    if (mode === 'animate') {
      if (previousMode !== 'quiz') {
        callWriter(writer, 'pauseAnimation');
      }
      callWriter(writer, 'showOutline');
      callWriter(writer, 'showCharacter');
      callWriter(writer, 'animateCharacter');
    }

    if (mode === 'loop') {
      if (previousMode !== 'quiz') {
        callWriter(writer, 'pauseAnimation');
      }
      callWriter(writer, 'showOutline');
      callWriter(writer, 'showCharacter');
      callWriter(writer, 'loopCharacterAnimation');
    }

    if (mode === 'quiz') {
      callWriter(writer, 'pauseAnimation');
      callWriter(writer, 'showOutline');
      callWriter(writer, 'hideCharacter');
      callWriter(writer, 'quiz', {
        onMistake: (data) => quizCallbacksRef.current.onQuizMistake?.(data),
        onCorrectStroke: (data) =>
          quizCallbacksRef.current.onQuizCorrect?.(data),
        onComplete: (data) => quizCallbacksRef.current.onQuizComplete?.(data),
        highlightOnComplete: true,
      });
    }

    previousModeRef.current = mode;
  }, [
    actionId,
    loadError,
    mode,
    writerVersion,
  ]);

  return {
    targetRef,
    writerRef,
    isLoading,
    loadError,
  };
}

import { useCallback, useEffect, useRef, useState } from 'react';
import InputScreen from './components/InputScreen.jsx';
import ReaderScreen from './components/ReaderScreen.jsx';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { useSpeech } from './hooks/useSpeech.js';
import { fetchWordDetails, translateText } from './services/deepseekClient.js';
import { preloadCharacters } from './services/hanziWriterService.js';
import { analyseChineseText } from './services/pinyinService.js';
import { createWordDetailsCacheKey } from './utils/cacheKeys.js';
import {
  DEFAULT_SETTINGS,
  DEMO_TEXT,
  LOCAL_STORAGE_KEYS,
  MAX_TEXT_LENGTH,
  OPENROUTER_MODEL,
} from './utils/constants.js';
import {
  clampNumber,
  collectTopFrequentWords,
  collectUniqueCharacters,
  roundToStep,
} from './utils/textUtils.js';
import { hasChineseChars } from './utils/toneUtils.js';

const DEFAULT_READER_PROGRESS = {
  screen: 'input',
  sourceText: '',
  analysedBlocks: [],
  translation: '',
  translationStatus: 'idle',
  translationError: null,
  selectedWord: null,
  wordDetails: null,
  wordStatus: 'idle',
  isFocusMode: false,
  scrollY: 0,
};

const DEFAULT_THEME_COLORS = {
  strokeColor: '#1f2328',
  outlineColor: '#e5e0d8',
  radicalColor: '#276ef1',
  highlightColor: '#276ef1',
  drawingColor: '#276ef1',
};

function readWriterThemeColors() {
  if (typeof document === 'undefined') {
    return DEFAULT_THEME_COLORS;
  }

  const styles = getComputedStyle(document.documentElement);
  const read = (name, fallback) =>
    styles.getPropertyValue(name).trim() || fallback;

  return {
    strokeColor: read('--writer-stroke', DEFAULT_THEME_COLORS.strokeColor),
    outlineColor: read('--writer-outline', DEFAULT_THEME_COLORS.outlineColor),
    radicalColor: read('--writer-radical', DEFAULT_THEME_COLORS.radicalColor),
    highlightColor: read(
      '--writer-highlight',
      DEFAULT_THEME_COLORS.highlightColor,
    ),
    drawingColor: read('--writer-drawing', DEFAULT_THEME_COLORS.drawingColor),
  };
}

function isAbortError(error) {
  return error?.name === 'AbortError';
}

function hasReaderProgress(progress) {
  return (
    progress?.screen === 'reader' &&
    typeof progress.sourceText === 'string' &&
    progress.sourceText.trim().length > 0 &&
    Array.isArray(progress.analysedBlocks) &&
    progress.analysedBlocks.length > 0
  );
}

function normalizeRestoredProgress(progress) {
  if (!hasReaderProgress(progress)) {
    return DEFAULT_READER_PROGRESS;
  }

  const translationStatus =
    progress.translationStatus === 'loading'
      ? progress.translation
        ? 'success'
        : 'idle'
      : progress.translationStatus || 'idle';
  const wordStatus = progress.wordDetails ? 'success' : 'idle';

  return {
    ...DEFAULT_READER_PROGRESS,
    ...progress,
    screen: 'reader',
    translationStatus,
    wordStatus,
    scrollY: progress.scrollY ?? 0,
  };
}

function createReaderProgressSnapshot({
  screen,
  sourceText,
  analysedBlocks,
  translation,
  translationStatus,
  translationError,
  selectedWord,
  wordDetails,
  wordStatus,
  isFocusMode,
  scrollY,
}) {
  if (screen !== 'reader') {
    return {
      ...DEFAULT_READER_PROGRESS,
      screen: screen === 'loading' ? 'input' : screen,
      sourceText,
    };
  }

  const savedWordDetails = wordStatus === 'success' ? wordDetails : null;

  return {
    screen,
    sourceText,
    analysedBlocks,
    translation,
    translationStatus: translationStatus === 'loading' ? 'idle' : translationStatus,
    translationError,
    selectedWord,
    wordDetails: savedWordDetails,
    wordStatus: savedWordDetails ? 'success' : 'idle',
    isFocusMode,
    scrollY,
  };
}

export default function App() {
  const [readerProgress, setReaderProgress] = useLocalStorage(
    LOCAL_STORAGE_KEYS.readerProgress,
    DEFAULT_READER_PROGRESS,
  );
  const restoredProgress = normalizeRestoredProgress(readerProgress);
  const [screen, setScreen] = useState(restoredProgress.screen);
  const [sourceText, setSourceText] = useLocalStorage(
    LOCAL_STORAGE_KEYS.lastText,
    restoredProgress.sourceText,
  );
  const [analysedBlocks, setAnalysedBlocks] = useState(
    restoredProgress.analysedBlocks,
  );
  const [translation, setTranslation] = useState(restoredProgress.translation);
  const [translationStatus, setTranslationStatus] = useState(
    restoredProgress.translationStatus,
  );
  const [translationError, setTranslationError] = useState(
    restoredProgress.translationError,
  );
  const [inputError, setInputError] = useState(null);
  const [selectedWord, setSelectedWord] = useState(
    restoredProgress.selectedWord,
  );
  const [wordDetails, setWordDetails] = useState(restoredProgress.wordDetails);
  const [wordStatus, setWordStatus] = useState(restoredProgress.wordStatus);
  const [wordError, setWordError] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(restoredProgress.isFocusMode);
  const [settings, setSettings] = useLocalStorage(
    LOCAL_STORAGE_KEYS.settings,
    DEFAULT_SETTINGS,
  );
  const [themeColors, setThemeColors] = useState(DEFAULT_THEME_COLORS);

  const wordDetailsCacheRef = useRef(new Map());
  const translationAbortRef = useRef(null);
  const wordAbortRef = useRef(null);
  const activeWordKeyRef = useRef(null);
  const latestScrollYRef = useRef(restoredProgress.scrollY);
  const didRestoreScrollRef = useRef(false);

  const { isSpeaking, speakText, speakWord, stop } = useSpeech();

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    const frameId = requestAnimationFrame(() => {
      setThemeColors(readWriterThemeColors());
    });

    return () => cancelAnimationFrame(frameId);
  }, [settings.theme]);

  useEffect(
    () => () => {
      translationAbortRef.current?.abort();
      wordAbortRef.current?.abort();
    },
    [],
  );

  useEffect(() => {
    setReaderProgress(
      createReaderProgressSnapshot({
        screen,
        sourceText,
        analysedBlocks,
        translation,
        translationStatus,
        translationError,
        selectedWord,
        wordDetails,
        wordStatus,
        isFocusMode,
        scrollY: latestScrollYRef.current,
      }),
    );
  }, [
    analysedBlocks,
    isFocusMode,
    screen,
    selectedWord,
    setReaderProgress,
    sourceText,
    translation,
    translationError,
    translationStatus,
    wordDetails,
    wordStatus,
  ]);

  useEffect(() => {
    if (
      screen !== 'reader' ||
      didRestoreScrollRef.current ||
      typeof window === 'undefined'
    ) {
      return undefined;
    }

    didRestoreScrollRef.current = true;
    let secondFrameId = null;

    const firstFrameId = requestAnimationFrame(() => {
      secondFrameId = requestAnimationFrame(() => {
        window.scrollTo({
          top: latestScrollYRef.current,
          left: 0,
          behavior: 'auto',
        });
      });
    });

    return () => {
      cancelAnimationFrame(firstFrameId);

      if (secondFrameId !== null) {
        cancelAnimationFrame(secondFrameId);
      }
    };
  }, [analysedBlocks.length, screen]);

  useEffect(() => {
    if (screen !== 'reader' || typeof window === 'undefined') {
      return undefined;
    }

    let timeoutId = null;

    const saveScrollPosition = () => {
      timeoutId = null;
      latestScrollYRef.current = window.scrollY;
      setReaderProgress((current) => ({
        ...current,
        scrollY: latestScrollYRef.current,
      }));
    };

    const handleScroll = () => {
      if (timeoutId !== null) return;
      timeoutId = window.setTimeout(saveScrollPosition, 250);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pagehide', saveScrollPosition);

    return () => {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }

      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pagehide', saveScrollPosition);
    };
  }, [screen, setReaderProgress]);

  const updateSettings = useCallback(
    (patch) => {
      setSettings((current) => ({ ...current, ...patch }));
    },
    [setSettings],
  );

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS });
  }, [setSettings]);

  const handleAnalyze = useCallback(async () => {
    const trimmedText = sourceText.trim();
    setInputError(null);
    setTranslationError(null);
    setTranslation('');
    setWordDetails(null);
    setSelectedWord(null);

    if (!trimmedText || !hasChineseChars(trimmedText)) {
      setInputError('Paste Chinese text');
      return;
    }

    if (sourceText.length > MAX_TEXT_LENGTH) {
      setInputError('For this first version, paste up to 10,000 characters');
      return;
    }

    setScreen('loading');
    setTranslationStatus('loading');
    setSettings((current) => ({ ...current, showTranslation: true }));
    translationAbortRef.current?.abort();

    let blocks;

    try {
      blocks = analyseChineseText(sourceText);
      setAnalysedBlocks(blocks);
      preloadCharacters(collectUniqueCharacters(blocks), {
        concurrency: 6,
      }).catch(() => null);

      const topWords = collectTopFrequentWords(blocks, 3);
      for (const token of topWords) {
        const cacheKey = createWordDetailsCacheKey({
          model: OPENROUTER_MODEL,
          word: token.text,
          pinyin: token.pinyin,
          sentence: token.sentence,
          fullText: sourceText,
        });
        if (!wordDetailsCacheRef.current.has(cacheKey)) {
          fetchWordDetails({
            word: token.text,
            pinyin: token.pinyin,
            sentence: token.sentence,
            fullText: sourceText,
          })
            .then((details) => {
              wordDetailsCacheRef.current.set(cacheKey, details);
            })
            .catch(() => null);
        }
      }
    } catch {
      setInputError('Could not parse the Chinese text');
      setTranslationStatus('idle');
      setScreen('input');
      return;
    }

    const controller = new AbortController();
    translationAbortRef.current = controller;

    try {
      const translatedText = await translateText(sourceText, {
        signal: controller.signal,
      });
      setTranslation(translatedText);
      setTranslationStatus('success');
    } catch (error) {
      if (isAbortError(error)) return;

      setTranslationError(error.message);
      setTranslationStatus('error');
    } finally {
      if (translationAbortRef.current === controller) {
        translationAbortRef.current = null;
      }
      setScreen('reader');
    }
  }, [setSettings, sourceText]);

  const handleWordClick = useCallback(
    async (token) => {
      const cacheKey = createWordDetailsCacheKey({
        model: OPENROUTER_MODEL,
        word: token.text,
        pinyin: token.pinyin,
        sentence: token.sentence,
        fullText: sourceText,
      });
      const isSameActiveWord = activeWordKeyRef.current === cacheKey;

      if (isSameActiveWord && wordStatus === 'loading') {
        setSelectedWord(token);
        return;
      }

      if (isSameActiveWord && wordStatus === 'success' && wordDetails) {
        setSelectedWord(token);
        return;
      }

      activeWordKeyRef.current = cacheKey;
      setSelectedWord(token);
      setWordError(null);

      if (!isSameActiveWord) {
        wordAbortRef.current?.abort();
      }

      if (wordDetailsCacheRef.current.has(cacheKey)) {
        setWordDetails(wordDetailsCacheRef.current.get(cacheKey));
        setWordStatus('success');
        return;
      }

      setWordDetails(null);
      setWordStatus('loading');

      const controller = new AbortController();
      wordAbortRef.current = controller;

      try {
        const details = await fetchWordDetails(
          {
            word: token.text,
            pinyin: token.pinyin,
            sentence: token.sentence,
            fullText: sourceText,
          },
          { signal: controller.signal },
        );

        if (activeWordKeyRef.current !== cacheKey) return;

        wordDetailsCacheRef.current.set(cacheKey, details);
        setWordDetails(details);
        setWordStatus('success');
      } catch (error) {
        if (isAbortError(error) || activeWordKeyRef.current !== cacheKey) {
          return;
        }

        setWordError(error.message);
        setWordStatus('error');
      } finally {
        if (wordAbortRef.current === controller) {
          wordAbortRef.current = null;
        }
      }
    },
    [sourceText, wordDetails, wordStatus],
  );

  const handleCloseWordPanel = useCallback(() => {
    wordAbortRef.current?.abort();
    activeWordKeyRef.current = null;
    setSelectedWord(null);
    setWordDetails(null);
    setWordStatus('idle');
    setWordError(null);
  }, []);

  const handleToggleSpeech = useCallback(() => {
    if (isSpeaking) {
      stop();
      return;
    }

    speakText(sourceText, { rate: settings.speechRate });
  }, [isSpeaking, settings.speechRate, sourceText, speakText, stop]);

  const handleBack = useCallback(() => {
    stop();
    handleCloseWordPanel();
    setIsSettingsOpen(false);
    setScreen('input');
  }, [handleCloseWordPanel, stop]);

  const handleDecreaseRate = useCallback(() => {
    updateSettings({
      speechRate: clampNumber(
        roundToStep(settings.speechRate - 0.1, 0.1),
        0.5,
        1.5,
      ),
    });
  }, [settings.speechRate, updateSettings]);

  const handleIncreaseRate = useCallback(() => {
    updateSettings({
      speechRate: clampNumber(
        roundToStep(settings.speechRate + 0.1, 0.1),
        0.5,
        1.5,
      ),
    });
  }, [settings.speechRate, updateSettings]);

  const appStyle = {
    '--hanzi-size': `${settings.hanziSize}px`,
    '--pinyin-size': `${settings.pinyinSize}px`,
    '--reader-line-height': settings.lineHeight,
    '--word-gap': `${settings.wordGap}px`,
  };

  if (screen === 'input' || screen === 'loading') {
    return (
      <div className="app-shell" data-theme={settings.theme} style={appStyle}>
        <InputScreen
          text={sourceText}
          isLoading={screen === 'loading'}
          error={inputError}
          onTextChange={setSourceText}
          onUseExample={() => setSourceText(DEMO_TEXT)}
          onAnalyze={handleAnalyze}
        />
      </div>
    );
  }

  return (
    <div className="app-shell" data-theme={settings.theme} style={appStyle}>
      <ReaderScreen
        sourceText={sourceText}
        analysedBlocks={analysedBlocks}
        translation={translation}
        translationStatus={translationStatus}
        translationError={translationError}
        settings={settings}
        themeColors={themeColors}
        isSpeaking={isSpeaking}
        selectedWord={selectedWord}
        wordDetailsState={{
          details: wordDetails,
          isLoading: wordStatus === 'loading',
          error: wordError,
        }}
        isSettingsOpen={isSettingsOpen}
        isFocusMode={isFocusMode}
        onToggleFocusMode={() => setIsFocusMode((prev) => !prev)}
        onBack={handleBack}
        onWordClick={handleWordClick}
        onCloseWordPanel={handleCloseWordPanel}
        onSpeakText={handleToggleSpeech}
        onSpeakWord={(word) =>
          speakWord(word, { rate: settings.speechRate })
        }
        onStopSpeech={stop}
        onSettingsOpen={() => setIsSettingsOpen(true)}
        onSettingsClose={() => setIsSettingsOpen(false)}
        onSettingsChange={updateSettings}
        onSettingsReset={resetSettings}
        onDecreaseRate={handleDecreaseRate}
        onIncreaseRate={handleIncreaseRate}
      />
    </div>
  );
}

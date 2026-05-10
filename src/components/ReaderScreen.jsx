import ErrorBanner from './ErrorBanner.jsx';
import ReaderText from './ReaderText.jsx';
import SettingsPanel from './SettingsPanel.jsx';
import TopBar from './TopBar.jsx';
import TranslationBlock from './TranslationBlock.jsx';
import WordPanel from './WordPanel.jsx';

const FOCUS_TOGGLE_BLOCK_SELECTOR = [
  'a',
  'button',
  'input',
  'select',
  'textarea',
  '[role="button"]',
  '.reader-word',
  '.top-bar',
  '.word-panel-layer',
  '.settings-layer',
  '.stroke-modal-layer',
  '[data-no-focus-toggle]',
].join(',');

function shouldIgnoreFocusToggle(target) {
  return Boolean(target?.closest?.(FOCUS_TOGGLE_BLOCK_SELECTOR));
}

export default function ReaderScreen({
  analysedBlocks,
  translation,
  translationStatus,
  translationError,
  settings,
  themeColors,
  isSpeaking,
  selectedWord,
  wordDetailsState,
  isSettingsOpen,
  isFocusMode,
  onToggleFocusMode,
  onBack,
  onWordClick,
  onCloseWordPanel,
  onSpeakText,
  onSpeakWord,
  onSettingsOpen,
  onSettingsClose,
  onSettingsChange,
  onSettingsReset,
  onDecreaseRate,
  onIncreaseRate,
}) {
  const handleDoubleClick = (event) => {
    if (shouldIgnoreFocusToggle(event.target)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    onToggleFocusMode();
  };

  return (
    <div
      className={`reader-container ${isFocusMode ? 'focus-mode' : ''}`}
      onDoubleClick={handleDoubleClick}
    >
      <TopBar
        title="Hanzi Reader"
        speechRate={settings.speechRate}
        isSpeaking={isSpeaking}
        isFocusMode={isFocusMode}
        onToggleFocusMode={onToggleFocusMode}
        onBack={onBack}
        onDecreaseRate={onDecreaseRate}
        onIncreaseRate={onIncreaseRate}
        onToggleSpeech={onSpeakText}
        onOpenSettings={onSettingsOpen}
      />

      <main className="reader-content">
        {!settings.showTranslation && translationError ? (
          <ErrorBanner message={translationError} />
        ) : null}

        <ReaderText
          blocks={analysedBlocks}
          settings={settings}
          onWordClick={onWordClick}
        />

        {settings.showTranslation ? (
          <TranslationBlock
            translation={translation}
            isLoading={translationStatus === 'loading'}
            error={translationError}
          />
        ) : null}
      </main>

      <WordPanel
        token={selectedWord}
        details={wordDetailsState.details}
        isLoading={wordDetailsState.isLoading}
        error={wordDetailsState.error}
        settings={settings}
        themeColors={themeColors}
        onClose={onCloseWordPanel}
        onSpeakWord={onSpeakWord}
      />

      <SettingsPanel
        isOpen={isSettingsOpen}
        settings={settings}
        onChange={onSettingsChange}
        onReset={onSettingsReset}
        onClose={onSettingsClose}
      />
    </div>
  );
}

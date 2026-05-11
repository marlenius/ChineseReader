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
        <div className="reader-toolbar" data-no-focus-toggle>
          <div className="reader-toolbar-status">
            <svg
              className="reader-toolbar-icon"
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
            </svg>
            <span className="reader-toolbar-copy">
              {settings.showTranslation
                ? 'English translation is visible below the reader.'
                : 'English translation is hidden.'}
            </span>
          </div>
          <button
            className="reader-toolbar-button"
            type="button"
            aria-pressed={settings.showTranslation}
            onClick={() =>
              onSettingsChange({ showTranslation: !settings.showTranslation })
            }
          >
            {settings.showTranslation ? 'Hide translation' : 'Show translation'}
          </button>
        </div>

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

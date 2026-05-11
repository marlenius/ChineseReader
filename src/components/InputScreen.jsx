import LoadingAnalyser from './LoadingAnalyser.jsx';
import ErrorBanner from './ErrorBanner.jsx';

export default function InputScreen({
  text,
  isLoading,
  error,
  onTextChange,
  onUseExample,
  onAnalyze,
}) {
  return (
    <main className="input-screen">
      <section className="input-panel">
        <div className="brand-block">
          <h1>Hanzi Reader</h1>
          <p>
            Paste Chinese text to get an interactive reader with pinyin, word
            lookups, English translation, and stroke order practice.
          </p>
        </div>

        <ErrorBanner message={error} />

        <textarea
          className="source-textarea"
          value={text}
          disabled={isLoading}
          placeholder="Paste Chinese text..."
          onChange={(event) => onTextChange(event.target.value)}
        />

        <div className="input-actions">
          <button
            className="secondary-button"
            type="button"
            disabled={isLoading}
            onClick={onUseExample}
          >
            Sample text
          </button>
          <button
            className="primary-button cta-button"
            type="button"
            disabled={isLoading}
            onClick={onAnalyze}
          >
            {isLoading ? (
              <LoadingAnalyser label="Analyzing text" />
            ) : (
              <>
                <span>Read with Pinyin</span>
                <small>Adds pinyin, lookup, and translation</small>
              </>
            )}
          </button>
        </div>
      </section>
    </main>
  );
}

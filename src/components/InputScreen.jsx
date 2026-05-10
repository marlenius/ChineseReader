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
          <p>Paste Chinese text and get an interactive reader</p>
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
            className="primary-button"
            type="button"
            disabled={isLoading}
            onClick={onAnalyze}
          >
            {isLoading ? (
              <LoadingAnalyser label="Analyzing text" />
            ) : (
              'Analyze ->'
            )}
          </button>
        </div>
      </section>
    </main>
  );
}

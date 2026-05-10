export default function TranslationBlock({ translation, isLoading, error }) {
  if (isLoading) {
    return <section className="translation-block">Translating text...</section>;
  }

  if (error) {
    return (
      <section className="translation-block translation-error">
        <strong>Could not get translation</strong>
        <span>{error}</span>
      </section>
    );
  }

  if (!translation) return null;

  return (
    <section className="translation-block">
      <h2>Translation</h2>
      <p>{translation}</p>
    </section>
  );
}

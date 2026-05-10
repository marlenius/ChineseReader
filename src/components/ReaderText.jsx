import ReaderWord from './ReaderWord.jsx';

export default function ReaderText({ blocks, settings, onWordClick }) {
  return (
    <article className="reader-text">
      {blocks.map((block) => {
        if (block.type === 'lineBreak') {
          return <div className="reader-line-break" key={block.id} />;
        }

        return (
          <p className="reader-paragraph" key={block.id}>
            {block.tokens.map((token) => {
              if (token.type === 'word') {
                return (
                  <ReaderWord
                    key={token.id}
                    token={token}
                    settings={settings}
                    onClick={onWordClick}
                  />
                );
              }

              if (token.type === 'punctuation') {
                return (
                  <span className="punctuation" key={token.id}>
                    {token.text}
                  </span>
                );
              }

              return (
                <span className="reader-space" key={token.id}>
                  {token.text}
                </span>
              );
            })}
          </p>
        );
      })}
    </article>
  );
}

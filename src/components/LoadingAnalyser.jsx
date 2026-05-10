export default function LoadingAnalyser({ label = 'Analyzing' }) {
  return (
    <span className="loading-analyser" aria-label={label}>
      {['分', '析', '中'].map((char, index) => (
        <span
          className="loading-analyser-char"
          key={char}
          style={{ animationDelay: `${index * 120}ms` }}
        >
          {char}
        </span>
      ))}
    </span>
  );
}

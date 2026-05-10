import { memo } from 'react';
import { getToneClass } from '../utils/toneUtils.js';

const ReaderWord = memo(function ReaderWord({ token, settings, onClick }) {
  const className = [
    'reader-word',
    settings.highlightOnHover ? 'reader-has-hover' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={className}
      onClick={() => onClick(token)}
    >
      {token.chars.map((item) => {
        const toneClass = settings.toneColors ? getToneClass(item.pinyin) : '';
        const pinyinClass = [
          'reader-pinyin',
          toneClass,
          settings.showPinyin ? '' : 'reader-pinyin-hidden',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <span className="reader-char-column" key={item.id}>
            <span className={pinyinClass}>{item.pinyin}</span>
            <span className="reader-hanzi">{item.char}</span>
          </span>
        );
      })}
    </button>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.token.id === nextProps.token.id &&
    prevProps.settings.highlightOnHover === nextProps.settings.highlightOnHover &&
    prevProps.settings.toneColors === nextProps.settings.toneColors &&
    prevProps.settings.showPinyin === nextProps.settings.showPinyin &&
    prevProps.onClick === nextProps.onClick
  );
});

export default ReaderWord;


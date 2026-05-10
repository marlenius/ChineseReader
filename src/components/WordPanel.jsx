import { Volume2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { getToneClass } from '../utils/toneUtils.js';
import {
  preventDefaultAndStop,
  runWithStoppedEvent,
  stopEventPropagation,
} from '../utils/eventGuards.js';
import { isKnownWordDetail } from '../utils/wordDetailsDefaults.js';
import StrokeOrderPanel from './StrokeOrderPanel.jsx';

function DetailTag({ children }) {
  if (!children) return null;
  return <span className="detail-tag">{children}</span>;
}

export default function WordPanel({
  token,
  details,
  isLoading,
  error,
  settings,
  themeColors,
  onClose,
  onSpeakWord,
}) {
  return (
    <AnimatePresence>
      {token !== null && (
        <motion.div
          className="word-panel-layer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            className="word-panel-overlay"
            type="button"
            aria-label="Close word card"
            onPointerDown={stopEventPropagation}
            onClick={(event) => runWithStoppedEvent(event, onClose)}
            onDoubleClick={preventDefaultAndStop}
          />

          <motion.aside
            className="word-panel"
            aria-label={`Word card for ${token.text}`}
            onClick={stopEventPropagation}
            onDoubleClick={preventDefaultAndStop}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.2}
            onDragEnd={(e, info) => {
              if (info.offset.y > 100) onClose();
            }}
          >
            <div className="word-panel-handle" />
            <div className="word-panel-header">
              <div>
                <div className="word-panel-word">{token.text}</div>
                <div className="word-panel-pinyin">
                  {token.chars.map((item) => (
                    <span className={getToneClass(item.pinyin)} key={item.id}>
                      {item.pinyin}
                    </span>
                  ))}
                </div>
              </div>

              <div className="word-panel-actions">
                <button
                  className="icon-button"
                  type="button"
                  aria-label="Play word audio"
                  onPointerDown={stopEventPropagation}
                  onClick={(event) =>
                    runWithStoppedEvent(event, () => onSpeakWord(token.text))
                  }
                  onDoubleClick={preventDefaultAndStop}
                >
                  <Volume2 size={20} />
                </button>
                <button
                  className="icon-button"
                  type="button"
                  aria-label="Close card"
                  onPointerDown={stopEventPropagation}
                  onClick={(event) => runWithStoppedEvent(event, onClose)}
                  onDoubleClick={preventDefaultAndStop}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {details ? (
              <div className="detail-tags">
                <DetailTag>
                  {isKnownWordDetail(details.partOfSpeech)
                    ? details.partOfSpeech
                    : null}
                </DetailTag>
                <DetailTag>{details.hskLevel ? `HSK ${details.hskLevel}` : null}</DetailTag>
                <DetailTag>
                  {isKnownWordDetail(details.frequency) ? details.frequency : null}
                </DetailTag>
                <DetailTag>
                  {details.strokeCount ? `${details.strokeCount} strokes` : null}
                </DetailTag>
              </div>
            ) : null}

            {isLoading ? <div className="word-panel-state">Looking up word...</div> : null}
            {error ? <div className="word-panel-error">{error}</div> : null}

            {details ? (
              <section className="word-section">
                <h3>Meanings</h3>
                <ol>
                  {details.definitions.map((definition) => (
                    <li key={definition}>{definition}</li>
                  ))}
                </ol>
              </section>
            ) : null}

            <StrokeOrderPanel
              chars={token.chars}
              settings={settings}
              themeColors={themeColors}
            />

            {details?.examples?.length ? (
              <section className="word-section">
                <h3>Examples</h3>
                <div className="examples-list">
                  {details.examples.map((example) => (
                    <div className="example-card" key={`${example.zh}-${example.en}`}>
                      <p className="example-zh">{example.zh}</p>
                      <p className="example-pinyin">{example.pinyin}</p>
                      <p>{example.en}</p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {details?.mnemonic ? (
              <section className="word-section">
                <h3>Mnemonic</h3>
                <p>{details.mnemonic}</p>
              </section>
            ) : null}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

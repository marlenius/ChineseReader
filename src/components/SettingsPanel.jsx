import { ChevronDown, RotateCcw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import RangeControl from './RangeControl.jsx';
import SegmentedControl from './SegmentedControl.jsx';
import SettingRow from './SettingRow.jsx';
import Toggle from './Toggle.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { LOCAL_STORAGE_KEYS } from '../utils/constants.js';
import {
  preventDefaultAndStop,
  runWithStoppedEvent,
  stopEventPropagation,
} from '../utils/eventGuards.js';

const DEFAULT_SECTION_STATE = {
  presets: true,
  theme: true,
  readingAids: true,
  interaction: true,
  typography: true,
  audio: true,
  writing: true,
};

const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'sepia', label: 'Sepia' },
  { value: 'midnight', label: 'Midnight' },
  { value: 'forest', label: 'Forest' },
];

function SettingsSection({ id, title, isExpanded, onToggle, children }) {
  const panelId = `settings-section-${id}`;

  return (
    <section className="settings-section">
      <h3>
        <button
          className="settings-section-toggle"
          type="button"
          aria-expanded={isExpanded}
          aria-controls={panelId}
          onClick={(event) => runWithStoppedEvent(event, onToggle)}
          onDoubleClick={preventDefaultAndStop}
        >
          <span>{title}</span>
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {isExpanded ? (
          <motion.div
            className="settings-section-content"
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <div className="settings-section-content-inner">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

export default function SettingsPanel({
  isOpen,
  settings,
  onChange,
  onReset,
  onClose,
}) {
  const [sectionState, setSectionState] = useLocalStorage(
    LOCAL_STORAGE_KEYS.settingsSections,
    DEFAULT_SECTION_STATE,
  );

  const toggleSection = (sectionId) => {
    setSectionState((current) => ({
      ...current,
      [sectionId]: !current[sectionId],
    }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="settings-layer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            className="settings-overlay"
            type="button"
            aria-label="Close settings"
            onPointerDown={stopEventPropagation}
            onClick={(event) => runWithStoppedEvent(event, onClose)}
            onDoubleClick={preventDefaultAndStop}
          />
          <motion.aside
            className="settings-panel"
            aria-label="Settings"
            onPointerDown={stopEventPropagation}
            onMouseDown={stopEventPropagation}
            onTouchStart={stopEventPropagation}
            onClick={stopEventPropagation}
            onDoubleClick={preventDefaultAndStop}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <header className="settings-header">
              <h2>Settings</h2>
              <div className="settings-header-actions">
                <button
                  className="settings-reset-button"
                  type="button"
                  onClick={(event) => runWithStoppedEvent(event, onReset)}
                  onDoubleClick={preventDefaultAndStop}
                >
                  <RotateCcw size={16} />
                  Reset
                </button>
                <button
                  className="icon-button"
                  type="button"
                  aria-label="Close settings"
                  onClick={(event) => runWithStoppedEvent(event, onClose)}
                  onDoubleClick={preventDefaultAndStop}
                >
                  <X size={20} />
                </button>
              </div>
            </header>

            <SettingsSection
              id="presets"
              title="Presets"
              isExpanded={sectionState.presets}
              onToggle={() => toggleSection('presets')}
            >
              <button
                className="settings-reset-button settings-preset-button"
                type="button"
                onClick={(event) => runWithStoppedEvent(event, onReset)}
                onDoubleClick={preventDefaultAndStop}
              >
                <RotateCcw size={16} />
                Defaults
              </button>
            </SettingsSection>

            <SettingsSection
              id="theme"
              title="Theme"
              isExpanded={sectionState.theme}
              onToggle={() => toggleSection('theme')}
            >
              <SegmentedControl
                value={settings.theme}
                options={THEME_OPTIONS}
                onChange={(theme) => onChange({ theme })}
              />
            </SettingsSection>

            <SettingsSection
              id="reading-aids"
              title="Reading aids"
              isExpanded={sectionState.readingAids}
              onToggle={() => toggleSection('readingAids')}
            >
              <SettingRow label="Show pinyin">
                <Toggle
                  checked={settings.showPinyin}
                  label="Show pinyin"
                  onChange={(showPinyin) => onChange({ showPinyin })}
                />
              </SettingRow>
              <SettingRow label="Tone colors">
                <Toggle
                  checked={settings.toneColors}
                  label="Tone colors"
                  onChange={(toneColors) => onChange({ toneColors })}
                />
              </SettingRow>
              <SettingRow label="Show text translation">
                <Toggle
                  checked={settings.showTranslation}
                  label="Show text translation"
                  onChange={(showTranslation) => onChange({ showTranslation })}
                />
              </SettingRow>
              <div className="tone-legend">
                {[1, 2, 3, 4, 0].map((tone) => (
                  <span className="tone-legend-item" key={tone}>
                    <span className={`tone-dot tone-${tone}`} />
                    {tone === 0 ? 'Neutral' : `Tone ${tone}`}
                  </span>
                ))}
              </div>
            </SettingsSection>

            <SettingsSection
              id="interaction"
              title="Interaction"
              isExpanded={sectionState.interaction}
              onToggle={() => toggleSection('interaction')}
            >
              <SettingRow label="Highlight on hover">
                <Toggle
                  checked={settings.highlightOnHover}
                  label="Highlight on hover"
                  onChange={(highlightOnHover) => onChange({ highlightOnHover })}
                />
              </SettingRow>
            </SettingsSection>

            <SettingsSection
              id="typography"
              title="Typography"
              isExpanded={sectionState.typography}
              onToggle={() => toggleSection('typography')}
            >
              <SettingRow label="Character size">
                <RangeControl
                  value={settings.hanziSize}
                  min={18}
                  max={64}
                  step={1}
                  unit="px"
                  onChange={(hanziSize) => onChange({ hanziSize })}
                />
              </SettingRow>
              <SettingRow label="Pinyin size">
                <RangeControl
                  value={settings.pinyinSize}
                  min={8}
                  max={22}
                  step={1}
                  unit="px"
                  onChange={(pinyinSize) => onChange({ pinyinSize })}
                />
              </SettingRow>
              <SettingRow label="Line height">
                <RangeControl
                  value={settings.lineHeight}
                  min={2}
                  max={4}
                  step={0.1}
                  onChange={(lineHeight) => onChange({ lineHeight })}
                />
              </SettingRow>
              <SettingRow label="Word spacing">
                <RangeControl
                  value={settings.wordGap}
                  min={0}
                  max={12}
                  step={1}
                  unit="px"
                  onChange={(wordGap) => onChange({ wordGap })}
                />
              </SettingRow>
            </SettingsSection>

            <SettingsSection
              id="audio"
              title="Audio"
              isExpanded={sectionState.audio}
              onToggle={() => toggleSection('audio')}
            >
              <SettingRow label="Speech rate">
                <RangeControl
                  value={settings.speechRate}
                  min={0.5}
                  max={1.5}
                  step={0.1}
                  unit="x"
                  onChange={(speechRate) => onChange({ speechRate })}
                />
              </SettingRow>
            </SettingsSection>

            <SettingsSection
              id="writing"
              title="Writing"
              isExpanded={sectionState.writing}
              onToggle={() => toggleSection('writing')}
            >
              <SettingRow label="Show stroke order in word cards">
                <Toggle
                  checked={settings.showStrokeOrder}
                  label="Show stroke order in word cards"
                  onChange={(showStrokeOrder) => onChange({ showStrokeOrder })}
                />
              </SettingRow>
              <SettingRow label="Color the radical">
                <Toggle
                  checked={settings.colorRadical}
                  label="Color the radical"
                  onChange={(colorRadical) => onChange({ colorRadical })}
                />
              </SettingRow>
              <SettingRow label="Stroke animation speed">
                <RangeControl
                  value={settings.strokeAnimationSpeed}
                  min={0.5}
                  max={3}
                  step={0.5}
                  onChange={(strokeAnimationSpeed) =>
                    onChange({ strokeAnimationSpeed })
                  }
                />
              </SettingRow>
              <SettingRow label="Delay between strokes">
                <RangeControl
                  value={settings.delayBetweenStrokes}
                  min={0}
                  max={2000}
                  step={100}
                  unit="ms"
                  onChange={(delayBetweenStrokes) =>
                    onChange({ delayBetweenStrokes })
                  }
                />
              </SettingRow>
            </SettingsSection>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { ArrowLeft, Maximize, Minimize, Minus, Pause, Play, Plus, Settings } from 'lucide-react';

export default function TopBar({
  title,
  speechRate,
  isSpeaking,
  isFocusMode,
  onToggleFocusMode,
  onBack,
  onDecreaseRate,
  onIncreaseRate,
  onToggleSpeech,
  onOpenSettings,
}) {
  return (
    <header className="top-bar">
      <button
        className="icon-button"
        type="button"
        aria-label="Back to input"
        onClick={onBack}
      >
        <ArrowLeft size={20} />
      </button>

      <div className="top-bar-title">{title}</div>

      <div className="top-bar-actions">
        <button
          className="icon-button"
          type="button"
          aria-label="Focus mode"
          onClick={onToggleFocusMode}
        >
          {isFocusMode ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
        <button
          className="icon-button"
          type="button"
          aria-label="Decrease speed"
          onClick={onDecreaseRate}
        >
          <Minus size={18} />
        </button>
        <span className="speech-rate">{speechRate.toFixed(1)}x</span>
        <button
          className="icon-button"
          type="button"
          aria-label="Increase speed"
          onClick={onIncreaseRate}
        >
          <Plus size={18} />
        </button>
        <button
          className="icon-button"
          type="button"
          aria-label={isSpeaking ? 'Stop reading' : 'Read text'}
          onClick={onToggleSpeech}
        >
          {isSpeaking ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button
          className="icon-button"
          type="button"
          aria-label="Open settings"
          onClick={onOpenSettings}
        >
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
}

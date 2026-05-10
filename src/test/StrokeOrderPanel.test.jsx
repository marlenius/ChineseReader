import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import StrokeOrderPanel from '../components/StrokeOrderPanel.jsx';
import { preloadCharacterData } from '../services/hanziWriterService.js';
import { useHanziWriter } from '../hooks/useHanziWriter.js';

vi.mock('../hooks/useHanziWriter.js', () => ({
  useHanziWriter: vi.fn(() => ({
    targetRef: { current: null },
    isLoading: false,
    loadError: null,
  })),
}));

vi.mock('../services/hanziWriterService.js', () => ({
  isChineseCharacter: vi.fn((char) => ['\u4e2d', '\u56fd'].includes(char)),
  preloadCharacterData: vi.fn(() =>
    Promise.resolve({ strokes: ['one', 'two', 'three'] }),
  ),
}));

vi.mock('../utils/strokeStats.js', () => ({
  saveStrokeAttempt: vi.fn(),
}));

const DEFAULT_SETTINGS = {
  showStrokeOrder: true,
  colorRadical: true,
  strokeAnimationSpeed: 1,
  delayBetweenStrokes: 400,
};

const THEME_COLORS = {
  strokeColor: '#111111',
  outlineColor: '#dddddd',
  radicalColor: '#276ef1',
  highlightColor: '#276ef1',
  drawingColor: '#276ef1',
};

const CHARS = [
  { id: 'zhong', char: '\u4e2d' },
  { id: 'guo', char: '\u56fd' },
];

function renderPanel(parentHandlers = {}) {
  return render(
    <div {...parentHandlers}>
      <StrokeOrderPanel
        chars={CHARS}
        settings={DEFAULT_SETTINGS}
        themeColors={THEME_COLORS}
      />
    </div>,
  );
}

function openModal(container) {
  fireEvent.click(container.querySelector('.stroke-expand-button'));
  return document.querySelector('.stroke-modal');
}

function getActiveTabText() {
  return document.querySelector('.stroke-modal-tabs button[aria-pressed="true"]')
    ?.textContent;
}

function getLastWriterOptions(char = '\u4e2d') {
  const calls = useHanziWriter.mock.calls
    .map(([options]) => options)
    .filter((options) => options.character === char);

  return calls.at(-1);
}

describe('StrokeOrderPanel modal interactions', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('keeps canvas clicks inside the modal without closing or switching tabs', async () => {
    const onParentClick = vi.fn();
    const onParentDoubleClick = vi.fn();
    const { container } = renderPanel({
      onClick: onParentClick,
      onDoubleClick: onParentDoubleClick,
    });

    const modal = openModal(container);
    expect(modal).toBeTruthy();
    expect(getActiveTabText()).toBe('\u4e2d');

    const writerTarget = modal.querySelector('.character-writer-target');
    writerTarget.dispatchEvent(
      new window.MouseEvent('pointerdown', { bubbles: true, cancelable: true }),
    );

    const clickEvent = new window.MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    });
    writerTarget.dispatchEvent(clickEvent);
    writerTarget.dispatchEvent(
      new window.MouseEvent('dblclick', { bubbles: true, cancelable: true }),
    );

    expect(clickEvent.defaultPrevented).toBe(true);
    expect(onParentClick).not.toHaveBeenCalled();
    expect(onParentDoubleClick).not.toHaveBeenCalled();
    expect(document.querySelector('.stroke-modal-layer')).toBeTruthy();
    expect(getActiveTabText()).toBe('\u4e2d');

    await waitFor(() => expect(getLastWriterOptions().mode).toBe('animate'));
  });

  it('keeps play, replay, and draw controls functional in the modal', async () => {
    const { container } = renderPanel();
    const modal = openModal(container);
    const [playButton, replayButton, drawButton] = Array.from(
      modal.querySelectorAll('.stroke-modal-controls button'),
    );

    fireEvent.click(playButton);
    await waitFor(() => expect(getLastWriterOptions().mode).toBe('animate'));

    fireEvent.click(replayButton);
    await waitFor(() => expect(getLastWriterOptions().mode).toBe('loop'));

    fireEvent.click(drawButton);
    await waitFor(() => expect(getLastWriterOptions().mode).toBe('quiz'));
    expect(preloadCharacterData).toHaveBeenCalledWith('\u4e2d');
  });
});

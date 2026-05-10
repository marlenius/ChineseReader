import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CharacterWriter from '../components/CharacterWriter.jsx';

vi.mock('../hooks/useHanziWriter.js', () => ({
  useHanziWriter: vi.fn(() => ({
    targetRef: { current: null },
    isLoading: false,
    loadError: null,
  })),
}));

const DEFAULT_PROPS = {
  character: '\u4e2d',
  size: 120,
  strokeColor: '#111111',
  outlineColor: '#dddddd',
  radicalColor: '#276ef1',
  highlightColor: '#276ef1',
  drawingColor: '#276ef1',
  strokeAnimationSpeed: 1,
  delayBetweenStrokes: 400,
  mode: 'idle',
};

function renderWriter(props = {}, parentHandlers = {}) {
  return render(
    <div {...parentHandlers}>
      <CharacterWriter {...DEFAULT_PROPS} {...props} />
    </div>,
  );
}

describe('CharacterWriter events', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('keeps pointer and click events inside the writer surface', () => {
    const onActivate = vi.fn();
    const onParentClick = vi.fn();
    const onParentPointerDown = vi.fn();

    renderWriter(
      { onActivate },
      {
        onClick: onParentClick,
        onPointerDown: onParentPointerDown,
      },
    );

    const target = screen.getByTestId('character-writer-target');
    target.dispatchEvent(
      new window.MouseEvent('pointerdown', { bubbles: true, cancelable: true }),
    );

    const clickEvent = new window.MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    });
    target.dispatchEvent(clickEvent);

    expect(onParentPointerDown).not.toHaveBeenCalled();
    expect(onParentClick).not.toHaveBeenCalled();
    expect(clickEvent.defaultPrevented).toBe(true);
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it('does not convert quiz drawing clicks into animation activations', () => {
    const onActivate = vi.fn();

    renderWriter({ mode: 'quiz', onActivate });
    screen
      .getByTestId('character-writer-target')
      .dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

    expect(onActivate).not.toHaveBeenCalled();
  });
});

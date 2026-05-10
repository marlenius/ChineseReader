import { cleanup, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useHanziWriter } from '../hooks/useHanziWriter.js';
import { preloadCharacterData } from '../services/hanziWriterService.js';
import HanziWriter from 'hanzi-writer';

vi.mock('../services/hanziWriterService.js', () => ({
  cachedCharDataLoader: vi.fn(),
  preloadCharacterData: vi.fn(() => Promise.resolve({ strokes: ['a', 'b'] })),
}));

vi.mock('hanzi-writer', () => ({
  default: {
    create: vi.fn(),
  },
}));

function createWriterMock() {
  return {
    _options: {},
    animateCharacter: vi.fn(),
    cancelQuiz: vi.fn(),
    hideCharacter: vi.fn(),
    loopCharacterAnimation: vi.fn(),
    pauseAnimation: vi.fn(),
    quiz: vi.fn(),
    setCharacter: vi.fn(() => Promise.resolve()),
    showCharacter: vi.fn(),
    showOutline: vi.fn(),
    updateColor: vi.fn(),
    updateDimensions: vi.fn(),
  };
}

const DEFAULT_PROPS = {
  character: '中',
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

function Harness(props) {
  const { targetRef } = useHanziWriter({
    ...DEFAULT_PROPS,
    ...props,
  });

  return React.createElement('div', {
    'data-testid': 'target',
    ref: targetRef,
  });
}

describe('useHanziWriter', () => {
  let writer;

  beforeEach(() => {
    writer = createWriterMock();
    HanziWriter.create.mockImplementation((element) => {
      element.innerHTML = '<svg></svg>';
      return writer;
    });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('creates exactly one HanziWriter instance on mount', async () => {
    render(React.createElement(Harness));

    await waitFor(() => expect(HanziWriter.create).toHaveBeenCalledTimes(1));
    expect(HanziWriter.create).toHaveBeenCalledWith(
      expect.any(HTMLDivElement),
      '中',
      expect.objectContaining({ renderer: 'svg' }),
    );
  });

  it('calls cancelQuiz and clears container on unmount', async () => {
    const { unmount } = render(React.createElement(Harness));

    await waitFor(() => expect(HanziWriter.create).toHaveBeenCalledTimes(1));
    const target = screen.getByTestId('target');
    unmount();

    expect(writer.cancelQuiz).toHaveBeenCalled();
    expect(target.innerHTML).toBe('');
  });

  it('uses setCharacter on character change without a new instance', async () => {
    const { rerender } = render(React.createElement(Harness));

    await waitFor(() => expect(HanziWriter.create).toHaveBeenCalledTimes(1));
    rerender(React.createElement(Harness, { character: '国' }));

    await waitFor(() => expect(writer.setCharacter).toHaveBeenCalledWith('国'));
    expect(HanziWriter.create).toHaveBeenCalledTimes(1);
  });

  it('starts quiz when mode changes to quiz', async () => {
    const { rerender } = render(React.createElement(Harness));

    await waitFor(() => expect(HanziWriter.create).toHaveBeenCalledTimes(1));
    rerender(React.createElement(Harness, { mode: 'quiz' }));

    await waitFor(() => expect(writer.quiz).toHaveBeenCalled());
  });

  it('replays animation when actionId changes without a mode change', async () => {
    const { rerender } = render(
      React.createElement(Harness, { mode: 'animate', actionId: 1 }),
    );

    await waitFor(() => expect(writer.animateCharacter).toHaveBeenCalledTimes(1));
    rerender(React.createElement(Harness, { mode: 'animate', actionId: 2 }));

    await waitFor(() => expect(writer.animateCharacter).toHaveBeenCalledTimes(2));
  });

  it('updates dimensions when size changes', async () => {
    const { rerender } = render(React.createElement(Harness));

    await waitFor(() => expect(HanziWriter.create).toHaveBeenCalledTimes(1));
    rerender(React.createElement(Harness, { size: 96 }));

    await waitFor(() =>
      expect(writer.updateDimensions).toHaveBeenLastCalledWith({
        width: 96,
        height: 96,
      }),
    );
  });

  it('updates all writer colors when theme colors change', async () => {
    const { rerender } = render(React.createElement(Harness));

    await waitFor(() => expect(HanziWriter.create).toHaveBeenCalledTimes(1));
    writer.updateColor.mockClear();

    rerender(
      React.createElement(Harness, {
        strokeColor: '#222222',
        outlineColor: '#333333',
        radicalColor: null,
        highlightColor: '#444444',
        drawingColor: '#555555',
      }),
    );

    await waitFor(() => expect(writer.updateColor).toHaveBeenCalledTimes(5));
    expect(writer.updateColor).toHaveBeenCalledWith('strokeColor', '#222222');
    expect(writer.updateColor).toHaveBeenCalledWith('outlineColor', '#333333');
    expect(writer.updateColor).toHaveBeenCalledWith('radicalColor', null);
    expect(writer.updateColor).toHaveBeenCalledWith('highlightColor', '#444444');
    expect(writer.updateColor).toHaveBeenCalledWith('drawingColor', '#555555');
  });

  it('preloads character data before clearing the loading state', async () => {
    render(React.createElement(Harness));

    await waitFor(() => expect(preloadCharacterData).toHaveBeenCalledWith('中'));
  });
});

import { describe, expect, it } from 'vitest';
import { getToneNumberFromPinyin } from '../utils/toneUtils.js';

describe('getToneNumberFromPinyin', () => {
  it('detects marked tones', () => {
    expect(getToneNumberFromPinyin('mā')).toBe(1);
    expect(getToneNumberFromPinyin('má')).toBe(2);
    expect(getToneNumberFromPinyin('mǎ')).toBe(3);
    expect(getToneNumberFromPinyin('mà')).toBe(4);
    expect(getToneNumberFromPinyin('ma')).toBe(0);
    expect(getToneNumberFromPinyin('lǚ')).toBe(3);
  });
});

export const DEMO_TEXT = '元宵节是中国的传统节日。';

export const DEFAULT_SETTINGS = {
  theme: 'light',
  showPinyin: true,
  toneColors: true,
  showTranslation: true,
  highlightOnHover: true,
  hanziSize: 36,
  pinyinSize: 13,
  lineHeight: 2.4,
  wordGap: 6,
  speechRate: 0.9,
  showStrokeOrder: true,
  colorRadical: true,
  strokeAnimationSpeed: 1.5,
  delayBetweenStrokes: 250,
};

export const OPENROUTER_ENDPOINT =
  'https://openrouter.ai/api/v1/chat/completions';
export const OPENROUTER_MODEL = 'deepseek/deepseek-v4-flash:nitro';
export const OPENROUTER_API_KEY =
  import.meta.env?.VITE_OPENROUTER_API_KEY?.trim() ?? '';

export const HANZI_WRITER_DATA_VERSION = '2.0.1';
export const HANZI_WRITER_DATA_BASE_URL =
  `https://cdn.jsdelivr.net/npm/hanzi-writer-data@${HANZI_WRITER_DATA_VERSION}/`;

export const LOCAL_STORAGE_KEYS = {
  settings: 'hanzi-reader-settings',
  settingsSections: 'hanzi-reader-settings-sections',
  readerProgress: 'hanzi-reader-progress',
  lastText: 'hanzi-reader-last-text',
  strokeStats: 'hanzi-reader-stroke-stats',
};

export const CACHE_VERSION = 'v3';

export const MAX_TEXT_LENGTH = 10000;

export const MISSING_API_KEY_MESSAGE =
  'VITE_OPENROUTER_API_KEY is not set in .env.local';

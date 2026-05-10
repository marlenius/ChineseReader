import {
  MISSING_API_KEY_MESSAGE,
  OPENROUTER_API_KEY,
  OPENROUTER_ENDPOINT,
  OPENROUTER_MODEL,
} from '../utils/constants.js';
import { createWordDetailsCacheKey } from '../utils/cacheKeys.js';
import {
  cleanJsonResponse,
  validateWordDetails,
} from '../utils/validators.js';
import {
  buildTranslationUserPrompt,
  buildWordDetailsUserPrompt,
  TRANSLATION_SYSTEM_PROMPT,
  WORD_SYSTEM_PROMPT,
} from './deepseekPrompts.js';
import {
  createStableCacheKey,
  getCachedValue,
  setCachedValue,
} from './persistentCache.js';

const pendingApiRequests = new Map();

function ensureApiKey() {
  if (!OPENROUTER_API_KEY) {
    throw new Error(MISSING_API_KEY_MESSAGE);
  }
}

function getResponseContent(payload) {
  return payload?.choices?.[0]?.message?.content?.trim() ?? '';
}

function normalizeTextFragment(text) {
  return text.replace(/\r\n/g, '\n').trim().normalize('NFKC');
}

async function runCachedModelRequest(namespace, cacheKey, loader) {
  const cachedValue = await getCachedValue(namespace, cacheKey);

  if (cachedValue !== undefined) {
    return cachedValue;
  }

  const pendingKey = `${namespace}:${cacheKey}`;

  if (pendingApiRequests.has(pendingKey)) {
    return pendingApiRequests.get(pendingKey);
  }

  const requestPromise = loader()
    .then(async (value) => {
      await setCachedValue(namespace, cacheKey, value);
      return value;
    })
    .finally(() => {
      pendingApiRequests.delete(pendingKey);
    });

  pendingApiRequests.set(pendingKey, requestPromise);
  return requestPromise;
}

export async function callOpenRouter({
  systemPrompt,
  userPrompt,
  temperature,
  maxTokens,
  signal,
}) {
  ensureApiKey();

  const response = await fetch(OPENROUTER_ENDPOINT, {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Hanzi Reader',
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    throw new Error(
      'Could not contact DeepSeek. Check your API key and connection.',
    );
  }

  return response.json();
}

export async function translateText(text, { signal } = {}) {
  const normalizedText = normalizeTextFragment(text);
  const cacheKey = createStableCacheKey([OPENROUTER_MODEL, normalizedText]);
  const userPrompt = buildTranslationUserPrompt(text);

  return runCachedModelRequest('translation', cacheKey, async () => {
    const payload = await callOpenRouter({
      systemPrompt: TRANSLATION_SYSTEM_PROMPT,
      userPrompt,
      temperature: 0.2,
      maxTokens: 4000,
      signal,
    });

    const content = getResponseContent(payload);

    if (!content) {
      throw new Error('DeepSeek returned an empty translation');
    }

    return content;
  });
}

export async function fetchWordDetails(
  { word, pinyin, sentence, fullText },
  { signal } = {},
) {
  const cacheKey = createWordDetailsCacheKey({
    model: OPENROUTER_MODEL,
    word,
    pinyin,
    sentence,
    fullText,
  });
  const userPrompt = buildWordDetailsUserPrompt({
    word,
    pinyin,
    sentence,
    fullText,
  });

  return runCachedModelRequest('word-card', cacheKey, async () => {
    const payload = await callOpenRouter({
      systemPrompt: WORD_SYSTEM_PROMPT,
      userPrompt,
      temperature: 0.15,
      maxTokens: 1600,
      signal,
    });

    const content = getResponseContent(payload);

    if (!content) {
      throw new Error('DeepSeek returned an empty dictionary card');
    }

    try {
      const details = validateWordDetails(JSON.parse(cleanJsonResponse(content)));

      return {
        ...details,
        word,
        pinyin,
      };
    } catch {
      throw new Error('DeepSeek returned invalid dictionary JSON');
    }
  });
}

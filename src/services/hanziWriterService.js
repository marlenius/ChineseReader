import { hasChineseChars } from '../utils/toneUtils.js';
import { HANZI_WRITER_DATA_BASE_URL } from '../utils/constants.js';
import {
  createStableCacheKey,
  getCachedValue,
  setCachedValue,
} from './persistentCache.js';

const characterDataCache = new Map();

export function isChineseCharacter(char) {
  return typeof char === 'string' && char.length === 1 && hasChineseChars(char);
}

export function preloadCharacterData(char) {
  if (!isChineseCharacter(char)) {
    return Promise.resolve(null);
  }

  if (characterDataCache.has(char)) {
    return characterDataCache.get(char);
  }

  const cacheKey = createStableCacheKey([char]);
  const promise = getCachedValue('stroke-data', cacheKey)
    .then((cachedData) => {
      if (cachedData !== undefined) {
        return cachedData;
      }

      return fetch(`${HANZI_WRITER_DATA_BASE_URL}${encodeURIComponent(char)}.json`)
        .then((response) => {
          if (!response.ok) {
            throw new Error('Failed to load stroke order');
          }

          return response.json();
        })
        .then((data) => setCachedValue('stroke-data', cacheKey, data));
    })
    .catch((error) => {
      characterDataCache.delete(char);
      throw error;
    });

  characterDataCache.set(char, promise);
  return promise;
}

export function cachedCharDataLoader(char, onLoad, onError) {
  return preloadCharacterData(char)
    .then((data) => {
      onLoad(data);
      return data;
    })
    .catch((error) => {
      onError(error);
      throw error;
    });
}

export async function preloadCharacters(chars, { concurrency = 6 } = {}) {
  const queue = Array.from(new Set(chars)).filter(isChineseCharacter);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < queue.length) {
      const char = queue[nextIndex];
      nextIndex += 1;
      await preloadCharacterData(char).catch(() => null);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, queue.length) },
    () => worker(),
  );

  await Promise.all(workers);
}

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createStableCacheKey,
  getCachedValue,
  setCachedValue,
} from '../services/persistentCache.js';

function getSpeechSynthesis() {
  return typeof window !== 'undefined' ? window.speechSynthesis : null;
}

function getSpeechSynthesisUtterance() {
  return typeof window !== 'undefined'
    ? window.SpeechSynthesisUtterance
    : undefined;
}

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const voicesRef = useRef([]);
  const isSpeakingRef = useRef(false);
  const activeSpeechKeyRef = useRef(null);
  const loadingSpeechKeysRef = useRef(new Set());
  const speechMetadataRef = useRef(new Map());

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  const refreshVoices = useCallback(() => {
    const synthesis = getSpeechSynthesis();
    voicesRef.current = synthesis?.getVoices?.() ?? [];
  }, []);

  const stop = useCallback(() => {
    const synthesis = getSpeechSynthesis();
    synthesis?.cancel();
    activeSpeechKeyRef.current = null;
    loadingSpeechKeysRef.current.clear();
    setIsSpeaking(false);
  }, []);

  const getVoiceByMetadata = useCallback((metadata) => {
    const voices = voicesRef.current;

    if (metadata?.voiceURI) {
      const cachedVoice = voices.find(
        (voice) => voice.voiceURI === metadata.voiceURI,
      );

      if (cachedVoice) return cachedVoice;
    }

    return voices.find((voice) => voice.lang?.startsWith('zh')) ?? null;
  }, []);

  const speak = useCallback(
    async (text, { rate = 0.8 } = {}) => {
      const synthesis = getSpeechSynthesis();
      const Utterance = getSpeechSynthesisUtterance();
      const normalizedText = text.trim();

      if (!synthesis || !Utterance || !normalizedText) return;

      const speechKey = createStableCacheKey([
        normalizedText,
        rate.toFixed(2),
      ]);

      if (
        activeSpeechKeyRef.current === speechKey &&
        (isSpeakingRef.current || loadingSpeechKeysRef.current.has(speechKey))
      ) {
        return;
      }

      if (loadingSpeechKeysRef.current.has(speechKey)) {
        return;
      }

      stop();
      loadingSpeechKeysRef.current.add(speechKey);
      refreshVoices();

      const cachedMetadata =
        speechMetadataRef.current.get(speechKey) ??
        (await getCachedValue('speech-audio', speechKey));

      if (cachedMetadata) {
        speechMetadataRef.current.set(speechKey, cachedMetadata);
      }

      if (!loadingSpeechKeysRef.current.has(speechKey)) {
        return;
      }

      const utterance = new Utterance(normalizedText);
      utterance.lang = 'zh-CN';
      utterance.rate = rate;
      utterance.voice = getVoiceByMetadata(cachedMetadata);
      activeSpeechKeyRef.current = speechKey;
      const metadata = {
        text: normalizedText,
        rate,
        lang: utterance.lang,
        voiceURI: utterance.voice?.voiceURI ?? null,
        savedAt: new Date().toISOString(),
      };

      utterance.onstart = () => {
        loadingSpeechKeysRef.current.delete(speechKey);
      };
      utterance.onend = () => {
        loadingSpeechKeysRef.current.delete(speechKey);
        if (activeSpeechKeyRef.current === speechKey) {
          activeSpeechKeyRef.current = null;
          setIsSpeaking(false);
        }
      };
      utterance.onerror = () => {
        loadingSpeechKeysRef.current.delete(speechKey);
        if (activeSpeechKeyRef.current === speechKey) {
          activeSpeechKeyRef.current = null;
          setIsSpeaking(false);
        }
      };

      speechMetadataRef.current.set(speechKey, metadata);
      setCachedValue('speech-audio', speechKey, metadata).catch(() => null);
      setIsSpeaking(true);
      synthesis.speak(utterance);
    },
    [getVoiceByMetadata, refreshVoices, stop],
  );

  useEffect(() => {
    const synthesis = getSpeechSynthesis();
    refreshVoices();
    synthesis?.addEventListener?.('voiceschanged', refreshVoices);

    return () => {
      synthesis?.removeEventListener?.('voiceschanged', refreshVoices);
      stop();
    };
  }, [refreshVoices, stop]);

  return {
    isSpeaking,
    speak,
    speakText: speak,
    speakWord: speak,
    stop,
  };
}

import { useCallback, useEffect, useState } from 'react';
import type { Language } from '../types';

export function useSpeech(language: Language, rate = 1) {
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);

  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const sttSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const stopSpeaking = useCallback(() => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [ttsSupported]);

  const speak = useCallback(
    (text: string) => {
      if (!ttsSupported || !text) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = rate;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [ttsSupported, language, rate],
  );

  const startListening = useCallback(
    (onTranscript: (text: string) => void, onError?: (msg: string) => void) => {
      if (!sttSupported) {
        onError?.(
          language === 'hi'
            ? 'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है।'
            : 'Voice input is not supported in this browser.',
        );
        return;
      }

      const Win = window as unknown as Record<string, new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      }>;
      const SpeechRec = Win.SpeechRecognition || Win.webkitSpeechRecognition;
      if (!SpeechRec) return;

      const recognition = new SpeechRec();
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) onTranscript(transcript);
      };
      recognition.onerror = () => {
        setListening(false);
        onError?.(
          language === 'hi'
            ? 'माइक से आवाज़ नहीं मिल सकी। कृपया टाइप करें।'
            : 'Could not capture voice input. Please type your question.',
        );
      };
      recognition.onend = () => setListening(false);
      recognition.start();
    },
    [sttSupported, language],
  );

  useEffect(() => {
    return () => {
      if (ttsSupported) window.speechSynthesis.cancel();
    };
  }, [ttsSupported]);

  return {
    ttsSupported,
    sttSupported,
    speaking,
    listening,
    speak,
    stopSpeaking,
    startListening,
  };
}

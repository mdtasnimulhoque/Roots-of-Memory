import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Language } from '../types/plant';

interface SpeechContextValue {
  activeId: string | null;
  loadingId: string | null;
  errorMsg: string | null;
  speak: (id: string, text: string, lang: Language) => Promise<void>;
  stop: () => void;
  clearError: () => void;
}

const SpeechContext = createContext<SpeechContextValue | null>(null);

export const SpeechProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());

  const stop = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setActiveId(null);
    setLoadingId(null);
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const clearError = useCallback(() => setErrorMsg(null), []);

  const speak = useCallback(
    async (id: string, text: string, lang: Language) => {
      // Toggle off if already playing or loading this same clip
      if (activeId === id || loadingId === id) {
        stop();
        return;
      }

      stop();
      setErrorMsg(null);
      setLoadingId(id);

      const cacheKey = `${lang}::${text}`;
      const cachedDataUrl = cacheRef.current.get(cacheKey);

      const playAudioUrl = (dataUrl: string) => {
        const audio = new Audio(dataUrl);
        audioRef.current = audio;
        setLoadingId(null);
        setActiveId(id);

        audio.onended = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
            setActiveId(null);
          }
        };
        audio.onerror = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
            setActiveId(null);
            setErrorMsg(
              lang === 'bn'
                ? 'অডিও চালাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
                : 'Could not play audio clip. Please try again.'
            );
          }
        };

        audio.play().catch(() => {
          setActiveId(null);
          setErrorMsg(
            lang === 'bn'
              ? 'ব্রাউজারে অডিও চালু করা যায়নি।'
              : 'Browser blocked audio playback. Click Listen again.'
          );
        });
      };

      if (cachedDataUrl) {
        playAudioUrl(cachedDataUrl);
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, lang }),
          signal: controller.signal,
        });

        const data = (await res.json().catch(() => ({}))) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };

        if (!res.ok || !data.audioBase64) {
          throw new Error(
            data.error ||
              (lang === 'bn'
                ? 'ভয়েস সেবা সাময়িকভাবে পাওয়া যাচ্ছে না।'
                : 'Speech service is temporarily unavailable.')
          );
        }

        const dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
        // Cap in-memory audio cache to 15 clips
        if (cacheRef.current.size >= 15) {
          const firstKey = cacheRef.current.keys().next().value;
          if (firstKey) cacheRef.current.delete(firstKey);
        }
        cacheRef.current.set(cacheKey, dataUrl);
        playAudioUrl(dataUrl);
      } catch (err) {
        if ((err as Error).name === 'AbortError') {
          return;
        }
        setLoadingId(null);
        setActiveId(null);
        setErrorMsg((err as Error).message || 'Speech generation failed.');
      }
    },
    [activeId, loadingId, stop]
  );

  return (
    <SpeechContext.Provider value={{ activeId, loadingId, errorMsg, speak, stop, clearError }}>
      {children}
    </SpeechContext.Provider>
  );
};

export function useSpeech(): SpeechContextValue {
  const ctx = useContext(SpeechContext);
  if (!ctx) {
    throw new Error('useSpeech must be used inside SpeechProvider');
  }
  return ctx;
}

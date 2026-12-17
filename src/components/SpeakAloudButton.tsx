import React from 'react';
import { Loader2, Square, Volume2 } from 'lucide-react';
import { Language } from '../types/plant';
import { useSpeech } from '../context/SpeechContext';

interface SpeakAloudButtonProps {
  id: string;
  text: string;
  lang: Language;
  label?: string;
  stopLabel?: string;
  loadingLabel?: string;
  variant?: 'primary' | 'subtle' | 'inline';
  className?: string;
}

export const SpeakAloudButton: React.FC<SpeakAloudButtonProps> = ({
  id,
  text,
  lang,
  label,
  stopLabel,
  loadingLabel,
  variant = 'subtle',
  className = '',
}) => {
  const { activeId, loadingId, speak } = useSpeech();
  const isPlaying = activeId === id;
  const isLoading = loadingId === id;

  const defaultLabel = lang === 'bn' ? 'পড়ে শোনান' : 'Listen';
  const defaultStop = lang === 'bn' ? 'থামান' : 'Stop';
  const defaultLoading = lang === 'bn' ? 'অডিও তৈরি হচ্ছে...' : 'Preparing audio...';

  const displayText = isLoading
    ? loadingLabel || defaultLoading
    : isPlaying
    ? stopLabel || defaultStop
    : label || defaultLabel;

  const baseStyles =
    variant === 'primary'
      ? isPlaying
        ? 'px-4 py-2.5 bg-[#0E241B] text-[#D9B872] border border-[#0E241B] text-xs font-semibold rounded-md shadow-sm'
        : 'px-4 py-2.5 bg-[#14532D] text-white border border-[#14532D] hover:bg-[#0F3F22] text-xs font-semibold rounded-md shadow-sm'
      : variant === 'inline'
      ? isPlaying
        ? 'px-2.5 py-1 bg-[#14532D] text-white text-[11px] font-medium rounded'
        : 'px-2.5 py-1 bg-[#EFF3EF] text-[#14532D] hover:bg-[#E1EAE2] border border-[#DCE3DC] text-[11px] font-medium rounded'
      : isPlaying
      ? 'px-3.5 py-1.5 bg-[#14532D] text-white border border-[#14532D] text-xs font-medium rounded-md'
      : 'px-3.5 py-1.5 bg-white text-[#14532D] border border-[#DCE3DC] hover:border-[#14532D]/60 hover:bg-[#EFF3EF] text-xs font-medium rounded-md';

  return (
    <button
      type="button"
      onClick={() => speak(id, text, lang)}
      aria-pressed={isPlaying}
      className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${baseStyles} ${className}`}
    >
      {isLoading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
      ) : isPlaying ? (
        <Square className="w-3 h-3 fill-current" aria-hidden="true" />
      ) : (
        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
      )}
      <span>{displayText}</span>
    </button>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  Sprout,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language, PlantProfile } from '../types/plant';
import { useSpeech } from '../context/SpeechContext';
import { SpeakAloudButton } from './SpeakAloudButton';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

interface BotanicalChatbotProps {
  lang: Language;
  activePlant?: PlantProfile;
}

function createSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function renderFormattedParagraphs(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={idx} className="h-2" />;
    }
    const cleanLine = trimmed.replace(/\*\*(.*?)\*\*/g, '$1');
    const isBullet = /^[-•*]\s+/.test(cleanLine);
    if (isBullet) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-1 my-0.5">
          <span className="text-[#14532D] font-bold mt-0.5">·</span>
          <span>{cleanLine.replace(/^[-•*]\s+/, '')}</span>
        </div>
      );
    }
    return (
      <p key={idx} className="my-1 first:mt-0 last:mb-0">
        {cleanLine}
      </p>
    );
  });
}

export const BotanicalChatbot: React.FC<BotanicalChatbotProps> = ({ lang, activePlant }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [sessionId, setSessionId] = useState<string>(createSessionId);

  const { activeId, loadingId, errorMsg, speak, stop, clearError } = useSpeech();
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen]);

  const copy = useMemo(
    () =>
      lang === 'bn'
        ? {
            launcher: 'উদ্ভিদ সহায়ক',
            title: 'উদ্ভিদ জিজ্ঞাসা ও সহায়ক',
            subtitle: '৩০টি প্রজাতি ও NCSC গবেষণা সম্পর্কে প্রশ্ন করুন',
            autoSpeakOn: 'অটো-স্পিক চালু',
            autoSpeakOff: 'অটো-স্পিক',
            reset: 'নতুন চ্যাট',
            close: 'বন্ধ করুন',
            viewingPrefix: 'বর্তমানে দেখছেন:',
            welcomeTitle: 'স্মৃতির শিকড় সংগ্রহশালায় স্বাগতম',
            welcomeBody:
              'তুলসী, থানকুনি, ব্রাহ্মী, কালমেঘ বা যেকোনো ভেষজ উদ্ভিদ চেনার উপায়, ঘরোয়া যত্ন, ঐতিহ্য এবং আধুনিক বৈজ্ঞানিক প্রমাণ সম্পর্কে প্রশ্ন করুন। প্রতিটি উত্তর শুনে নেওয়ার সুবিধাও রয়েছে।',
            placeholder: 'উদ্ভিদ বা গবেষণা সম্পর্কে লিখুন...',
            send: 'পাঠান',
            thinking: 'তথ্য অনুসন্ধান করা হচ্ছে...',
            disclaimer:
              'শিক্ষামূলক সহায়ক — চিকিৎসার মাত্রা বা ডাক্তারের পরামর্শের বিকল্প নয়।',
            listen: 'শুনুন',
            stop: 'থামান',
            audioPlayingBanner: 'অডিও বর্ণনা চলছে',
            audioLoadingBanner: 'অডিও প্রস্তুত হচ্ছে...',
            prompts: activePlant
              ? [
                  `${activePlant.identity.bengaliName} গাছটি কীভাবে সহজে চিনব?`,
                  `${activePlant.identity.bengaliName} নিয়ে আধুনিক বিজ্ঞান কী বলে?`,
                  `বাড়ির টবে ${activePlant.identity.bengaliName} কীভাবে যত্ন নেব?`,
                ]
              : [
                  'ব্রাহ্মী ও থানকুনির মধ্যে পার্থক্য কী?',
                  'বাড়ি থেকে ভেষজ উদ্ভিদ কেন হারিয়ে যাচ্ছে?',
                  'টবে সহজে লাগানো যায় এমন কয়েকটি উদ্ভিদ কী কী?',
                ],
          }
        : {
            launcher: 'Ask Plant Guide',
            title: 'Herbarium Q&A Guide',
            subtitle: 'Ask about the 30 plants & NCSC research',
            autoSpeakOn: 'Auto-Speak On',
            autoSpeakOff: 'Auto-Speak',
            reset: 'New chat',
            close: 'Close',
            viewingPrefix: 'Viewing specimen:',
            welcomeTitle: 'Welcome to the Roots of Memory Guide',
            welcomeBody:
              'Ask anything about identifying household plants like Tulsi, Thankuni, Brahmi, or Kalmegh, home care tips, cultural heritage, and scientific evidence. You can also listen to any answer spoken aloud.',
            placeholder: 'Ask a question about a plant...',
            send: 'Send',
            thinking: 'Consulting the herbarium...',
            disclaimer:
              'Educational guide only — does not replace clinical advice or prescribed medicine.',
            listen: 'Speak Aloud',
            stop: 'Stop',
            audioPlayingBanner: 'Audio narration playing',
            audioLoadingBanner: 'Preparing audio...',
            prompts: activePlant
              ? [
                  `How do I identify ${activePlant.identity.englishName}?`,
                  `What does scientific research show for ${activePlant.identity.englishName}?`,
                  `How can we grow ${activePlant.identity.englishName} at home?`,
                ]
              : [
                  'How do I tell Brahmi apart from Thankuni?',
                  'Why are household medicinal plants disappearing?',
                  'Which medicinal plants are easiest to grow in pots?',
                ],
          },
    [lang, activePlant]
  );

  const handleReset = () => {
    if (isStreaming) return;
    stop();
    clearError();
    setMessages([]);
    setSessionId(createSessionId());
  };

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;

    clearError();
    const userMsgId = `u_${Date.now()}`;
    const assistantMsgId = `a_${Date.now() + 1}`;

    const priorHistory = messages
      .filter((m) => !m.isError && m.text.trim().length > 0)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', text: trimmed },
      { id: assistantMsgId, role: 'assistant', text: '' },
    ]);
    setInputValue('');
    setIsStreaming(true);

    const activePlantPayload = activePlant
      ? {
          accessionNumber: activePlant.accessionNumber,
          englishName: activePlant.identity.englishName,
          bengaliName: activePlant.identity.bengaliName,
          scientificName: activePlant.identity.scientificName,
          family: activePlant.identity.family,
          summary: activePlant.shortSummary[lang],
          traditionalUses: activePlant.traditionallyReportedUses[lang],
          scientificResearch: activePlant.modernScientificResearch[lang],
          safety: activePlant.safetyAndPrecautions[lang],
        }
      : undefined;

    let assembledText = '';

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          lang,
          sessionId,
          history: priorHistory,
          activePlant: activePlantPayload,
        }),
      });

      if (!response.ok || !response.body) {
        const errBody = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || 'Could not reach the herbarium assistant.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const chunk of events) {
          const line = chunk
            .split('\n')
            .find((l) => l.startsWith('data: '));
          if (!line) continue;

          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;

          const parsed = JSON.parse(jsonStr) as {
            type?: 'delta' | 'done' | 'error';
            text?: string;
            error?: string;
          };

          if (parsed.type === 'delta' && parsed.text) {
            assembledText += parsed.text;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, text: assembledText } : m
              )
            );
          } else if (parsed.type === 'error') {
            throw new Error(parsed.error || 'Assistant response interrupted.');
          }
        }
      }

      if (!assembledText.trim()) {
        throw new Error(
          lang === 'bn'
            ? 'কোনো উত্তর পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
            : 'No response was generated. Please try again.'
        );
      }

      if (autoSpeak) {
        void speak(`chat-${assistantMsgId}`, assembledText, lang);
      }
    } catch (err) {
      const msg = (err as Error).message || 'Unable to answer right now.';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId ? { ...m, text: msg, isError: true } : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(inputValue);
  };

  const isAnyAudioActive = Boolean(activeId || loadingId);

  return (
    <>
      {/* Global floating audio status pill when any Speak Aloud narration is active */}
      {(isAnyAudioActive || errorMsg) && (
        <div className="fixed bottom-5 left-5 z-40 max-w-xs sm:max-w-sm">
          {errorMsg ? (
            <div className="px-3.5 py-2.5 bg-[#FFF9F2] border border-[#E7C9A9] text-[#7C3A10] text-xs shadow-lg flex items-start justify-between gap-3">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={clearError}
                aria-label={copy.close}
                className="text-[#7C3A10] hover:opacity-75 shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="px-3.5 py-2 bg-[#0E241B] text-white border border-[#D9B872]/50 text-xs shadow-lg flex items-center gap-3">
              {loadingId ? (
                <Loader2 className="w-3.5 h-3.5 text-[#D9B872] animate-spin shrink-0" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#D9B872] shrink-0" />
              )}
              <span className="truncate">
                {loadingId ? copy.audioLoadingBanner : copy.audioPlayingBanner}
              </span>
              <button
                type="button"
                onClick={stop}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#D9B872] text-[#0E241B] font-semibold rounded text-[11px] hover:bg-[#E5C98B] cursor-pointer shrink-0"
              >
                <Square className="w-2.5 h-2.5 fill-current" />
                <span>{copy.stop}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Floating Chatbot Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 bg-[#0E241B] text-white border border-[#D9B872]/60 shadow-xl hover:bg-[#143527] transition-all cursor-pointer rounded-md"
        >
          <span className="w-6 h-6 bg-[#14532D] border border-[#D9B872]/50 flex items-center justify-center rounded-sm">
            <Sprout className="w-3.5 h-3.5 text-[#D9B872]" aria-hidden="true" />
          </span>
          <span className="text-xs sm:text-sm font-semibold tracking-wide">
            {copy.launcher}
          </span>
          <MessageSquare className="w-3.5 h-3.5 text-[#D9B872]" aria-hidden="true" />
        </button>
      )}

      {/* Expanded Museum Botanical Chatbot Drawer */}
      {isOpen && (
        <aside
          aria-label={copy.title}
          className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[410px] h-[min(590px,calc(100vh-2rem))] bg-[#FAFBF9] border border-[#14532D]/30 shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Drawer Header */}
          <div className="px-4 py-3.5 bg-[#0E241B] text-white border-b border-[#D9B872]/30 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Sprout className="w-4 h-4 text-[#D9B872] shrink-0" aria-hidden="true" />
                <h2 className="font-serif text-base font-semibold text-white truncate">
                  {copy.title}
                </h2>
              </div>
              <p className="text-[11px] text-[#BDD0C4] mt-0.5 truncate">{copy.subtitle}</p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setAutoSpeak((prev) => !prev)}
                title={autoSpeak ? copy.autoSpeakOn : copy.autoSpeakOff}
                aria-pressed={autoSpeak}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium border rounded cursor-pointer transition-colors ${
                  autoSpeak
                    ? 'bg-[#D9B872] text-[#0E241B] border-[#D9B872]'
                    : 'bg-white/10 text-[#DCE7DF] border-white/20 hover:bg-white/15'
                }`}
              >
                {autoSpeak ? (
                  <Volume2 className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-3 h-3" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {autoSpeak ? copy.autoSpeakOn : copy.autoSpeakOff}
                </span>
              </button>

              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isStreaming}
                  title={copy.reset}
                  aria-label={copy.reset}
                  className="p-1.5 text-[#C5D6CC] hover:text-white hover:bg-white/10 rounded cursor-pointer disabled:opacity-40"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={copy.close}
                className="p-1.5 text-[#C5D6CC] hover:text-white hover:bg-white/10 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Plant Context Banner */}
          {activePlant && (
            <div className="px-4 py-2 bg-[#EFF3EF] border-b border-[#DCE3DC] text-xs text-[#14532D] flex items-center justify-between gap-2">
              <span className="truncate">
                <span className="font-semibold">{copy.viewingPrefix}</span>{' '}
                {lang === 'en'
                  ? activePlant.identity.englishName
                  : activePlant.identity.bengaliName}{' '}
                <span className="italic font-serif text-[#4B5E52]">
                  ({activePlant.identity.scientificName})
                </span>
              </span>
              <span className="font-mono text-[10px] font-semibold text-[#14532D] shrink-0">
                {activePlant.accessionNumber}
              </span>
            </div>
          )}

          {/* Conversation Scroll Body */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="p-4 bg-white border border-[#DCE3DC] space-y-2">
                  <p className="font-serif text-base font-semibold text-[#111814]">
                    {copy.welcomeTitle}
                  </p>
                  <p className="text-xs sm:text-sm text-[#37483E] leading-relaxed">
                    {copy.welcomeBody}
                  </p>
                </div>

                <div className="space-y-2">
                  {copy.prompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => void sendQuestion(prompt)}
                      className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-[#EFF3EF] border border-[#DCE3DC] hover:border-[#14532D]/50 text-xs sm:text-sm text-[#14532D] font-medium transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#14532D] text-white'
                        : msg.isError
                        ? 'bg-[#FFF9F2] border border-[#E7C9A9] text-[#7C3A10]'
                        : 'bg-white border border-[#DCE3DC] text-[#1E2A23]'
                    }`}
                  >
                    {msg.role === 'assistant' && msg.text === '' && isStreaming ? (
                      <span className="inline-flex items-center gap-2 text-[#4B5E52]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{copy.thinking}</span>
                      </span>
                    ) : (
                      renderFormattedParagraphs(msg.text)
                    )}
                  </div>

                  {msg.role === 'assistant' && !msg.isError && msg.text.trim().length > 0 && !(isStreaming && msg.id === messages[messages.length - 1]?.id) && (
                    <div className="mt-1.5">
                      <SpeakAloudButton
                        id={`chat-${msg.id}`}
                        text={msg.text}
                        lang={lang}
                        label={copy.listen}
                        stopLabel={copy.stop}
                        variant="inline"
                      />
                    </div>
                  )}
                </div>
              ))
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Input Composer */}
          <div className="p-3 bg-white border-t border-[#DCE3DC] space-y-2">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={copy.placeholder}
                disabled={isStreaming}
                className="flex-1 px-3 py-2 text-xs sm:text-sm bg-[#FAFBF9] border border-[#DCE3DC] text-[#111814] placeholder:text-[#687A6F] focus:outline-none focus:border-[#14532D] rounded-md"
              />
              <button
                type="submit"
                disabled={isStreaming || !inputValue.trim()}
                aria-label={copy.send}
                className="px-3.5 py-2 bg-[#14532D] text-white hover:bg-[#0F3F22] disabled:opacity-40 transition-colors rounded-md cursor-pointer inline-flex items-center justify-center shrink-0"
              >
                {isStreaming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
            <p className="text-[10px] text-[#5B6D62] leading-snug text-center">
              {copy.disclaimer}
            </p>
          </div>
        </aside>
      )}
    </>
  );
};

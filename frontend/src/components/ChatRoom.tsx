import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, Volume2, VolumeX, PhoneOff, Sparkles } from 'lucide-react';
import type { ChatMessage, Dialect, Persona } from '../types';

interface ChatRoomProps {
  sessionId: string;
  persona: Persona;
  dialect: Dialect;
  topic: string;
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onEndSession: () => void;
  isSending?: boolean;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function ChatRoom({
  persona,
  dialect,
  topic,
  messages,
  onSendMessage,
  onEndSession,
  isSending = false,
}: ChatRoomProps) {
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const lastSpokenIdRef = useRef<string | null>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-play TTS for newest AI message
  useEffect(() => {
    if (!ttsEnabled || messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.sender === 'ai' && lastMsg.id !== lastSpokenIdRef.current) {
      lastSpokenIdRef.current = lastMsg.id;
      speakText(lastMsg.text, dialect);
    }
  }, [messages, ttsEnabled, dialect]);

  function speakText(text: string, targetDialect: Dialect) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const langCode = targetDialect === 'US' ? 'en-US' : 'en-GB';
    utterance.lang = langCode;

    const voices = window.speechSynthesis.getVoices();
    const matchingVoice = voices.find((v) => v.lang.startsWith(langCode));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }
    window.speechSynthesis.speak(utterance);
  }

  function toggleRecording() {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      alert('Web Speech API is not supported in this browser. Please type your message.');
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = dialect === 'US' ? 'en-US' : 'en-GB';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) {
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isSending) return;
    setInputText('');
    await onSendMessage(trimmed);
  }

  const latestGrammarFeedback = [...messages]
    .reverse()
    .find((m) => m.grammarFeedback)?.grammarFeedback;

  return (
    <div className="border-4 border-black bg-white shadow-[8px_8px_0px_#000] flex flex-col h-[75vh] min-h-[520px]">
      {/* Chat Header */}
      <div className="border-b-4 border-black bg-[#FACC15] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{persona.emoji}</span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-black text-lg">{persona.name}</h2>
              <span className="px-2 py-0.5 border-2 border-black bg-[#4EFA8B] text-xs font-black">
                {dialect === 'US' ? '🇺🇸 US' : '🇬🇧 UK'}
              </span>
            </div>
            <p className="text-xs font-bold text-neutral-800 truncate max-w-xs sm:max-w-md">
              Topic: {topic}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (ttsEnabled) window.speechSynthesis?.cancel();
              setTtsEnabled((prev) => !prev);
            }}
            aria-label={ttsEnabled ? 'Mute AI Voice' : 'Enable AI Voice'}
            className="p-2 border-2 border-black bg-white shadow-[2px_2px_0px_#000] cursor-pointer"
            title={ttsEnabled ? 'Voice Auto-Play ON' : 'Voice Auto-Play OFF'}
          >
            {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              window.speechSynthesis?.cancel();
              onEndSession();
            }}
            className="flex items-center gap-1.5 px-3 py-2 border-2 border-black bg-[#FF6B6B] font-black text-xs uppercase shadow-[3px_3px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] cursor-pointer"
          >
            <PhoneOff className="w-4 h-4" />
            <span>End Session</span>
          </button>
        </div>
      </div>

      {/* Floating Grammar/Vocab Badge */}
      {latestGrammarFeedback && (
        <div className="mx-4 mt-3 px-4 py-2.5 border-2 border-black bg-[#4EFA8B] shadow-[3px_3px_0px_#000] flex items-start gap-2 text-xs sm:text-sm font-bold">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="uppercase font-black mr-1.5">Grammar Tip:</span>
            <span>{latestGrammarFeedback}</span>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#F4F0EA]">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`border-2 border-black shadow-[3px_3px_0px_#000] p-4 max-w-lg ${
                  isUser ? 'bg-white' : 'bg-[#38BDF8]'
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-1">
                  <span className="text-xs font-black uppercase">
                    {isUser ? 'You' : persona.name}
                  </span>
                  <span className="text-[11px] font-bold text-neutral-700">
                    {msg.timestamp}
                  </span>
                </div>
                <p className="text-sm sm:text-base font-medium whitespace-pre-wrap break-words">
                  {msg.text}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input & Mic Controls */}
      <form
        onSubmit={handleSend}
        className="border-t-4 border-black bg-white p-3 sm:p-4 flex items-center gap-2 sm:gap-3"
      >
        <button
          type="button"
          onClick={toggleRecording}
          aria-label={isRecording ? 'Stop recording' : 'Start voice recording'}
          className={`w-12 h-12 rounded-full border-2 border-black flex items-center justify-center shrink-0 transition-all cursor-pointer ${
            isRecording
              ? 'bg-[#FF6B6B] animate-pulse shadow-[4px_4px_0px_#000]'
              : 'bg-[#FACC15] shadow-[3px_3px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px]'
          }`}
        >
          {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={
            isRecording
              ? 'Listening... speak in English'
              : 'Type or use mic to speak in English...'
          }
          className="flex-1 px-4 py-3 border-2 border-black bg-[#F4F0EA] font-medium text-sm focus:outline-none focus:bg-white"
        />

        <button
          type="submit"
          disabled={isSending || !inputText.trim()}
          className="px-5 py-3 border-2 border-black bg-[#4EFA8B] font-black text-sm uppercase shadow-[3px_3px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">{isSending ? 'Sending...' : 'Send'}</span>
        </button>
      </form>
    </div>
  );
}

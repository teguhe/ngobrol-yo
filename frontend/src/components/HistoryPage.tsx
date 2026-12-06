import { useState } from 'react';
import { Printer, Calendar, MessageSquare } from 'lucide-react';
import type { ChatSession } from '../types';
import { translations, type Lang } from '../i18n/translations';

interface HistoryPageProps {
  sessions: ChatSession[];
  lang: Lang;
}

type PaperSize = 'A4' | 'F4';

export function HistoryPage({ sessions, lang }: HistoryPageProps) {
  const [selectedId, setSelectedId] = useState<string>(sessions[0]?.id || '');
  const [paperSize, setPaperSize] = useState<PaperSize>('A4');
  const t = translations[lang];

  const activeSession = sessions.find((s) => s.id === selectedId) || sessions[0];

  function handlePrint() {
    const styleId = 'ngobrol-yo-print-page-size';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent =
      paperSize === 'F4'
        ? '@media print { @page { size: 215mm 330mm; margin: 15mm; } }'
        : '@media print { @page { size: A4; margin: 15mm; } }';

    window.print();
  }

  if (sessions.length === 0) {
    return (
      <div className="border-4 border-black bg-white p-8 shadow-[6px_6px_0px_#000] text-center">
        <MessageSquare className="w-10 h-10 mx-auto mb-3" />
        <h2 className="text-xl font-black">{t.history.emptyTitle}</h2>
        <p className="text-sm font-medium text-neutral-700 mt-1">
          {t.history.emptySub}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Session List (Hidden when printing) */}
      <div className="no-print space-y-3">
        <h2 className="text-xl font-black uppercase">{t.history.pastSessions}</h2>
        <div className="space-y-3">
          {sessions.map((session) => {
            const isSelected = session.id === activeSession?.id;
            return (
              <button
                key={session.id}
                type="button"
                onClick={() => setSelectedId(session.id)}
                className={`w-full text-left p-4 border-4 border-black transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#38BDF8] shadow-[5px_5px_0px_#000] translate-x-[-2px] translate-y-[-2px]'
                    : 'bg-white shadow-[3px_3px_0px_#000] hover:bg-[#F4F0EA]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-base">
                    {session.personaEmoji} {session.personaName}
                  </span>
                  <span className="px-2 py-0.5 border-2 border-black bg-[#4EFA8B] text-xs font-black">
                    {session.dialect}
                  </span>
                </div>
                <p className="text-sm font-bold mt-1 truncate">{session.topic}</p>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-700 mt-2">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{session.createdAt}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Transcript Detail (Printable) */}
      {activeSession && (
        <div className="lg:col-span-2 border-4 border-black bg-white p-6 sm:p-8 shadow-[8px_8px_0px_#000] print-clean">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b-4 border-black print-clean">
            <div>
              <div className="inline-block bg-[#FACC15] px-2.5 py-0.5 border-2 border-black text-xs font-black uppercase mb-2 print-clean">
                {t.history.transcriptBadge}
              </div>
              <h3 className="text-2xl font-black">
                {activeSession.personaEmoji} {activeSession.personaName} ({activeSession.dialect})
              </h3>
              <p className="text-sm font-bold text-neutral-700 mt-0.5">
                {t.history.topicPrefix} {activeSession.topic} • {activeSession.createdAt}
              </p>
            </div>

            <div className="no-print flex items-center gap-2">
              <select
                aria-label="Paper size"
                value={paperSize}
                onChange={(e) => setPaperSize(e.target.value as PaperSize)}
                className="px-3 py-2 border-2 border-black bg-white font-black text-xs uppercase cursor-pointer"
              >
                <option value="A4">A4 (210×297mm)</option>
                <option value="F4">F4 / Folio (215×330mm)</option>
              </select>

              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-4 py-2 border-2 border-black bg-[#4EFA8B] font-black text-xs uppercase shadow-[3px_3px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{t.history.printBtn}</span>
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {activeSession.messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`p-4 border-2 border-black print-clean ${
                    isUser ? 'bg-[#F4F0EA]' : 'bg-[#E0F2FE]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-black uppercase mb-1">
                    <span>{isUser ? t.history.you : activeSession.personaName}</span>
                    <span className="font-bold text-neutral-600">{msg.timestamp}</span>
                  </div>
                  <p className="text-sm font-medium whitespace-pre-wrap">{msg.text}</p>
                  {msg.grammarFeedback && (
                    <p className="mt-2 pt-2 border-t border-black/30 text-xs font-bold text-neutral-800">
                      💡 {t.history.grammarTip} {msg.grammarFeedback}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

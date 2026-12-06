import { useState } from 'react';
import { Play, Sparkles } from 'lucide-react';
import type { Dialect, Persona, TopicPreset } from '../types';
import { translations, type Lang } from '../i18n/translations';

interface PracticeSetupProps {
  personas: Persona[];
  topics: TopicPreset[];
  selectedDialect: Dialect;
  onDialectChange: (dialect: Dialect) => void;
  onStartSession: (persona: Persona, dialect: Dialect, topic: string) => void;
  isLoading?: boolean;
  lang: Lang;
}

export function PracticeSetup({
  personas,
  topics,
  selectedDialect,
  onDialectChange,
  onStartSession,
  isLoading = false,
  lang,
}: PracticeSetupProps) {
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(personas[0]?.id || '');
  const [selectedTopic, setSelectedTopic] = useState<string>(topics[0]?.title || '');
  const [customTopic, setCustomTopic] = useState<string>('');
  const t = translations[lang];

  const activePersona = personas.find((p) => p.id === selectedPersonaId) || personas[0];
  const finalTopic = customTopic.trim() || selectedTopic;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activePersona || !finalTopic) return;
    onStartSession(activePersona, selectedDialect, finalTopic);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 1. Persona AI Card Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
            {t.setup.step1}
          </h2>
          <span className="text-xs font-bold px-2.5 py-1 bg-white border-2 border-black">
            {personas.length} {t.setup.personasCount}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {personas.map((persona) => {
            const isSelected = persona.id === activePersona?.id;
            return (
              <label
                key={persona.id}
                className={`border-4 border-black p-5 transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#A78BFA] translate-x-[-2px] translate-y-[-2px] shadow-[7px_7px_0px_#000]'
                    : 'bg-white shadow-[5px_5px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[7px_7px_0px_#000]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className="text-4xl" role="img" aria-label={persona.name}>
                      {persona.emoji}
                    </span>
                    <input
                      type="radio"
                      name="persona"
                      value={persona.id}
                      checked={isSelected}
                      onChange={() => setSelectedPersonaId(persona.id)}
                      className="w-5 h-5 accent-black cursor-pointer"
                    />
                  </div>
                  <h3 className="font-black text-lg">{persona.name}</h3>
                  <p className="text-xs font-extrabold uppercase tracking-wide text-neutral-800 mt-0.5">
                    {persona.style}
                  </p>
                  <p className="text-sm font-medium text-neutral-800 mt-2">
                    {persona.description}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* 2. Dialect Selector (US vs UK) */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
          {t.setup.step2}
        </h2>
        <div className="grid grid-cols-2 gap-4 max-w-md">
          {(['US', 'UK'] as Dialect[]).map((dialect) => {
            const isActive = selectedDialect === dialect;
            return (
              <button
                key={dialect}
                type="button"
                onClick={() => onDialectChange(dialect)}
                className={`p-4 border-2 border-black font-black text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#4EFA8B] translate-x-[-2px] translate-y-[-2px] shadow-[4px_4px_0px_#000]'
                    : 'bg-white opacity-70 hover:opacity-100'
                }`}
              >
                <div className="text-2xl mb-1">{dialect === 'US' ? '🇺🇸' : '🇬🇧'}</div>
                <div className="text-base font-black">
                  {dialect === 'US' ? t.setup.usTitle : t.setup.ukTitle}
                </div>
                <div className="text-xs font-semibold text-neutral-800">
                  {dialect === 'US' ? t.setup.usSub : t.setup.ukSub}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Topic Selector (Preset Chips + Custom Input) */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
          {t.setup.step3}
        </h2>

        <div className="flex flex-wrap gap-2.5">
          {topics.map((topic) => {
            const isSelected = !customTopic.trim() && selectedTopic === topic.title;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  setSelectedTopic(topic.title);
                  setCustomTopic('');
                }}
                className={`px-3.5 py-2 border-2 border-black font-bold text-sm transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#FACC15] shadow-[3px_3px_0px_#000] translate-x-[-1px] translate-y-[-1px]'
                    : 'bg-white hover:bg-[#F4F0EA]'
                }`}
              >
                <span className="mr-1.5">{topic.emoji}</span>
                {topic.title}
              </button>
            );
          })}
        </div>

        <div className="max-w-xl">
          <label htmlFor="custom-topic" className="block text-xs font-black uppercase mb-1.5">
            {t.setup.customLabel}
          </label>
          <input
            id="custom-topic"
            type="text"
            maxLength={120}
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            placeholder={t.setup.customPlaceholder}
            className="w-full px-4 py-3 border-2 border-black bg-white font-medium text-sm shadow-[3px_3px_0px_#000] focus:outline-none focus:bg-[#FFFDF5]"
          />
        </div>
      </section>

      {/* Start CTA */}
      <div>
        <button
          type="submit"
          disabled={isLoading || !activePersona || !finalTopic}
          className="inline-flex items-center gap-2.5 px-8 py-4 border-4 border-black bg-[#FACC15] font-black text-lg uppercase tracking-wide shadow-[6px_6px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_#000] disabled:opacity-50 transition-all cursor-pointer"
        >
          <Play className="w-5 h-5 fill-black" />
          <span>{isLoading ? t.setup.startingBtn : t.setup.startBtn}</span>
          <Sparkles className="w-5 h-5" />
        </button>
      </div>
    </form>
  );
}

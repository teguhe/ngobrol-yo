import { Sparkles, MessageCircle, Globe2 } from 'lucide-react';
import type { Dialect } from '../types';

interface HeroJumbotronProps {
  userName: string;
  totalSessions: number;
  preferredDialect: Dialect;
}

export function HeroJumbotron({
  userName,
  totalSessions,
  preferredDialect,
}: HeroJumbotronProps) {
  return (
    <section className="no-print border-4 border-black bg-[#FACC15] p-6 sm:p-8 shadow-[8px_8px_0px_#000]">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border-2 border-black text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            AI English Speaking Partner
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Selamat Datang, {userName} 👋
          </h1>
          <p className="text-sm sm:text-base font-semibold text-neutral-900">
            Practice natural English conversations with AI personas, switch between US &amp; UK
            dialects, and get instant grammar feedback via voice or text.
          </p>
        </div>

        {/* Summary Stats */}
        <div className="flex flex-wrap sm:flex-nowrap gap-3">
          <div className="border-2 border-black bg-white px-4 py-3 shadow-[4px_4px_0px_#000] min-w-[130px]">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-neutral-600">
              <MessageCircle className="w-3.5 h-3.5" />
              Sessions
            </div>
            <p className="text-2xl font-black mt-1">{totalSessions}</p>
          </div>
          <div className="border-2 border-black bg-[#4EFA8B] px-4 py-3 shadow-[4px_4px_0px_#000] min-w-[130px]">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-neutral-800">
              <Globe2 className="w-3.5 h-3.5" />
              Active Dialect
            </div>
            <p className="text-2xl font-black mt-1">
              {preferredDialect === 'US' ? '🇺🇸 US' : '🇬🇧 UK'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

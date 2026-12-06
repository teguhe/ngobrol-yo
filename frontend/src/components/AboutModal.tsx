import { X, User, Mail, Send } from 'lucide-react';
import { translations, type Lang } from '../i18n/translations';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Lang;
}

export function AboutModal({ isOpen, onClose, lang }: AboutModalProps) {
  if (!isOpen) return null;
  const t = translations[lang];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
    >
      <div className="border-4 border-black bg-white p-6 sm:p-8 shadow-[10px_10px_0px_#000] max-w-md w-full relative">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.about.close}
          className="absolute top-4 right-4 p-1.5 border-2 border-black bg-[#FF6B6B] shadow-[2px_2px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-block bg-[#FACC15] px-3 py-1 border-2 border-black font-black text-xs uppercase tracking-wider mb-3">
          {t.about.badge}
        </div>
        <h2 id="about-modal-title" className="text-2xl font-black mb-2">
          {t.about.title}
        </h2>
        <p className="text-sm font-medium text-neutral-700 mb-6">
          {t.about.desc}
        </p>

        <div className="space-y-3 border-t-2 border-black pt-4">
          <div className="flex items-center gap-3 p-3 border-2 border-black bg-[#F4F0EA]">
            <User className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs font-bold uppercase text-neutral-600">
                {t.about.devLabel}
              </p>
              <p className="font-black text-sm">Teguh Prasetyo</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 border-2 border-black bg-[#F4F0EA]">
            <Mail className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs font-bold uppercase text-neutral-600">
                {t.about.emailLabel}
              </p>
              <a
                href="mailto:teguhe@gmail.com"
                className="font-black text-sm underline hover:text-blue-700"
              >
                teguhe@gmail.com
              </a>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 border-2 border-black bg-[#F4F0EA]">
            <Send className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs font-bold uppercase text-neutral-600">
                {t.about.telegramLabel}
              </p>
              <p className="font-black text-sm">@teguhe</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full py-2.5 border-2 border-black bg-[#4EFA8B] font-black uppercase text-sm shadow-[4px_4px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] cursor-pointer"
        >
          {t.about.close}
        </button>
      </div>
    </div>
  );
}

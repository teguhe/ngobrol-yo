import { LogIn, Sparkles, Languages } from 'lucide-react';
import { translations, type Lang } from '../i18n/translations';

interface LoginScreenProps {
  onGoogleSignIn: () => void;
  onDemoSignIn: () => void;
  isFirebaseReady: boolean;
  error?: string | null;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
}

export function LoginScreen({
  onGoogleSignIn,
  onDemoSignIn,
  isFirebaseReady,
  error,
  lang,
  onChangeLang,
}: LoginScreenProps) {
  const t = translations[lang];
  const isDemoEnabled = import.meta.env.VITE_ENABLE_DEMO_MODE === 'true';

  return (
    <div className="min-h-screen bg-[#F4F0EA] flex items-center justify-center p-4">
      <div className="border-4 border-black bg-white p-8 shadow-[10px_10px_0px_#000] max-w-md w-full space-y-6">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 bg-[#FACC15] px-3 py-1 border-2 border-black font-black text-sm uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            {t.login.badge}
          </div>

          <div
            className="flex items-center border-2 border-black bg-white shadow-[2px_2px_0px_#000]"
            role="group"
            aria-label="Language switcher"
          >
            <Languages className="w-3.5 h-3.5 ml-2 mr-1" />
            {(['en', 'id'] as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                className={`px-2 py-1 text-xs font-black uppercase cursor-pointer transition-colors ${
                  lang === code ? 'bg-[#FACC15]' : 'bg-white hover:bg-[#F4F0EA]'
                }`}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-black tracking-tight">{t.login.title}</h1>
          <p className="text-sm font-medium text-neutral-700 mt-2">
            {t.login.subtitle}
          </p>
        </div>

        {error && (
          <div className="p-3 border-2 border-black bg-[#FF6B6B] text-xs font-black">
            {error}
          </div>
        )}

        <div className="space-y-3">
          {isFirebaseReady ? (
            <button
              type="button"
              onClick={onGoogleSignIn}
              className="w-full flex items-center justify-center gap-2.5 px-5 py-3.5 border-4 border-black bg-[#4EFA8B] font-black text-base uppercase shadow-[5px_5px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[7px_7px_0px_#000] transition-all cursor-pointer"
            >
              <LogIn className="w-5 h-5" />
              {t.login.googleBtn}
            </button>
          ) : (
            <div className="p-3 border-2 border-black bg-[#FACC15] text-xs font-bold">
              {lang === 'id'
                ? 'Firebase belum dikonfigurasi. Lengkapi VITE_FIREBASE_* di frontend/.env untuk login Google.'
                : 'Firebase is not configured. Set VITE_FIREBASE_* in frontend/.env to enable Google Sign-In.'}
            </div>
          )}

          {isDemoEnabled && (
            <button
              type="button"
              onClick={onDemoSignIn}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 border-2 border-black bg-[#FACC15] font-black text-sm uppercase shadow-[4px_4px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all cursor-pointer"
            >
              {t.login.demoBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

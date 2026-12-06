import { LogIn, Sparkles } from 'lucide-react';

interface LoginScreenProps {
  onGoogleSignIn: () => void;
  onDemoSignIn: () => void;
  isFirebaseReady: boolean;
  error?: string | null;
}

export function LoginScreen({
  onGoogleSignIn,
  onDemoSignIn,
  isFirebaseReady,
  error,
}: LoginScreenProps) {
  return (
    <div className="min-h-screen bg-[#F4F0EA] flex items-center justify-center p-4">
      <div className="border-4 border-black bg-white p-8 shadow-[10px_10px_0px_#000] max-w-md w-full space-y-6">
        <div className="inline-flex items-center gap-2 bg-[#FACC15] px-3 py-1 border-2 border-black font-black text-sm uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          TalkVibe
        </div>

        <div>
          <h1 className="text-3xl font-black tracking-tight">
            Speak English with Confidence 🎙️
          </h1>
          <p className="text-sm font-medium text-neutral-700 mt-2">
            Practice real-world conversations with AI personas in US or UK dialects,
            complete with voice recognition and instant grammar feedback.
          </p>
        </div>

        {error && (
          <div className="p-3 border-2 border-black bg-[#FF6B6B] text-xs font-black">
            {error}
          </div>
        )}

        <div className="space-y-3">
          {isFirebaseReady && (
            <button
              type="button"
              onClick={onGoogleSignIn}
              className="w-full flex items-center justify-center gap-2.5 px-5 py-3.5 border-4 border-black bg-[#4EFA8B] font-black text-base uppercase shadow-[5px_5px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[7px_7px_0px_#000] transition-all cursor-pointer"
            >
              <LogIn className="w-5 h-5" />
              Sign in with Google
            </button>
          )}

          <button
            type="button"
            onClick={onDemoSignIn}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 border-2 border-black bg-[#FACC15] font-black text-sm uppercase shadow-[4px_4px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all cursor-pointer"
          >
            Continue in Local Demo Mode
          </button>
        </div>
      </div>
    </div>
  );
}

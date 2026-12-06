import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  isFirebaseConfigured,
  signInWithGoogle,
  signOutUser,
} from './services/firebase';
import {
  createSession,
  fetchAuditLogs,
  fetchHistory,
  sendSessionMessage,
  syncGoogleUser,
} from './services/api';
import { DEFAULT_PERSONAS, DEFAULT_TOPICS } from './data/presets';
import { Navbar, type ActiveTab } from './components/Navbar';
import { HeroJumbotron } from './components/HeroJumbotron';
import { PracticeSetup } from './components/PracticeSetup';
import { ChatRoom } from './components/ChatRoom';
import { HistoryPage } from './components/HistoryPage';
import { AdminLogs } from './components/AdminLogs';
import { AboutModal } from './components/AboutModal';
import { LoginScreen } from './components/LoginScreen';
import type { Lang } from './i18n/translations';
import type {
  AuditLogEntry,
  ChatMessage,
  ChatSession,
  Dialect,
  Persona,
  UserProfile,
} from './types';

const SUPER_ADMIN_EMAIL = 'teguhe@gmail.com';
const LANG_STORAGE_KEY = 'ngobrol_yo_lang';

export function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'en' || saved === 'id' ? saved : 'id';
  });
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('practice');
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const [preferredDialect, setPreferredDialect] = useState<Dialect>('US');
  const [activeSession, setActiveSession] = useState<{
    id: string;
    persona: Persona;
    dialect: Dialect;
    topic: string;
    messages: ChatMessage[];
  } | null>(null);
  const [isStartingSession, setIsStartingSession] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  const [history, setHistory] = useState<ChatSession[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  function handleChangeLang(nextLang: Lang) {
    setLang(nextLang);
    localStorage.setItem(LANG_STORAGE_KEY, nextLang);
  }

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const email = fbUser.email || '';
        setUser({
          uid: fbUser.uid,
          name: fbUser.displayName || 'Ngobrol Yo Learner',
          email,
          photoURL:
            fbUser.photoURL ||
            `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(
              fbUser.displayName || 'NY'
            )}`,
          isSuperAdmin: email.toLowerCase() === SUPER_ADMIN_EMAIL,
        });
        try {
          await syncGoogleUser();
          const sessions = await fetchHistory();
          setHistory(sessions);
        } catch {
          // Backend may not be running yet; keep local state
        }
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (activeTab === 'admin' && user?.isSuperAdmin) {
      fetchAuditLogs()
        .then(setAuditLogs)
        .catch(() => {
          // Fallback if backend is offline
        });
    }
  }, [activeTab, user]);

  async function handleGoogleSignIn() {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed');
    }
  }

  function handleDemoSignIn() {
    setUser({
      uid: 'demo-user-1',
      name: 'Teguh Prasetyo',
      email: SUPER_ADMIN_EMAIL,
      photoURL: 'https://api.dicebear.com/9.x/initials/svg?seed=TP',
      isSuperAdmin: true,
    });
  }

  async function handleSignOut() {
    await signOutUser();
    setUser(null);
    setActiveSession(null);
  }

  async function handleStartSession(
    persona: Persona,
    dialect: Dialect,
    topic: string
  ) {
    setIsStartingSession(true);
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    try {
      const res = await createSession({
        persona_id: persona.id,
        dialect,
        topic,
      });
      setActiveSession({
        id: res.session_id,
        persona,
        dialect,
        topic,
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'ai',
            text: res.greeting,
            timestamp: nowTime,
          },
        ],
      });
    } catch {
      const greeting =
        dialect === 'US'
          ? `Hey there! I'm ${persona.name}. Ready to chat about "${topic}"? Tell me what you think!`
          : `Hello! I'm ${persona.name}. Shall we have a chat about "${topic}"? What are your thoughts?`;

      setActiveSession({
        id: `local-${Date.now()}`,
        persona,
        dialect,
        topic,
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'ai',
            text: greeting,
            timestamp: nowTime,
          },
        ],
      });
    } finally {
      setIsStartingSession(false);
    }
  }

  async function handleSendMessage(text: string) {
    if (!activeSession) return;
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setActiveSession((prev) =>
      prev ? { ...prev, messages: [...prev.messages, userMsg] } : null
    );
    setIsSendingMessage(true);

    try {
      const res = await sendSessionMessage(activeSession.id, text);
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: res.reply,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        grammarFeedback: res.grammar_feedback,
      };
      setActiveSession((prev) =>
        prev ? { ...prev, messages: [...prev.messages, aiMsg] } : null
      );
    } catch {
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `That's a great point about "${activeSession.topic}". Could you tell me a bit more?`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        grammarFeedback: 'Great sentence structure! Keep practicing natural connectors.',
      };
      setActiveSession((prev) =>
        prev ? { ...prev, messages: [...prev.messages, aiMsg] } : null
      );
    } finally {
      setIsSendingMessage(false);
    }
  }

  function handleEndSession() {
    if (activeSession) {
      const completed: ChatSession = {
        id: activeSession.id,
        personaId: activeSession.persona.id,
        personaName: activeSession.persona.name,
        personaEmoji: activeSession.persona.emoji,
        dialect: activeSession.dialect,
        topic: activeSession.topic,
        createdAt: new Date().toLocaleDateString(),
        messages: activeSession.messages,
      };
      setHistory((prev) => [completed, ...prev]);
      setActiveSession(null);
    }
  }

  if (!user) {
    return (
      <LoginScreen
        onGoogleSignIn={handleGoogleSignIn}
        onDemoSignIn={handleDemoSignIn}
        isFirebaseReady={isFirebaseConfigured}
        error={authError}
        lang={lang}
        onChangeLang={handleChangeLang}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F0EA] text-black">
      <Navbar
        user={user}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAbout={() => setIsAboutOpen(true)}
        onSignOut={handleSignOut}
        lang={lang}
        onChangeLang={handleChangeLang}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {activeTab === 'practice' && (
          <>
            {!activeSession && (
              <HeroJumbotron
                userName={user.name}
                totalSessions={history.length}
                preferredDialect={preferredDialect}
                lang={lang}
              />
            )}

            {activeSession ? (
              <ChatRoom
                sessionId={activeSession.id}
                persona={activeSession.persona}
                dialect={activeSession.dialect}
                topic={activeSession.topic}
                messages={activeSession.messages}
                onSendMessage={handleSendMessage}
                onEndSession={handleEndSession}
                isSending={isSendingMessage}
                lang={lang}
              />
            ) : (
              <PracticeSetup
                personas={DEFAULT_PERSONAS}
                topics={DEFAULT_TOPICS}
                selectedDialect={preferredDialect}
                onDialectChange={setPreferredDialect}
                onStartSession={handleStartSession}
                isLoading={isStartingSession}
                lang={lang}
              />
            )}
          </>
        )}

        {activeTab === 'history' && <HistoryPage sessions={history} lang={lang} />}

        {activeTab === 'admin' && user.isSuperAdmin && (
          <AdminLogs logs={auditLogs} lang={lang} />
        )}
      </main>

      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        lang={lang}
      />
    </div>
  );
}

export default App;

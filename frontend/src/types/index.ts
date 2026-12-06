export type Dialect = 'US' | 'UK';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  isSuperAdmin: boolean;
}

export interface Persona {
  id: string;
  name: string;
  emoji: string;
  style: string;
  description: string;
  accentColor: string;
}

export interface TopicPreset {
  id: string;
  title: string;
  category: string;
  emoji: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  grammarFeedback?: string;
}

export interface ChatSession {
  id: string;
  personaId: string;
  personaName: string;
  personaEmoji: string;
  dialect: Dialect;
  topic: string;
  createdAt: string;
  messages: ChatMessage[];
}

export interface AuditLogEntry {
  id: string;
  userEmail: string;
  action: string;
  detail: string;
  timestamp: string;
}

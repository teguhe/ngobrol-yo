import { auth } from './firebase';
import type { Dialect, ChatSession, AuditLogEntry, Persona, TopicPreset } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (auth?.currentUser) {
    const token = await auth.currentUser.getIdToken();
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function syncGoogleUser(): Promise<{ status: string; is_super_admin: boolean }> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/auth/sync`, {
    method: 'POST',
    headers,
  });
  if (!res.ok) throw new Error('Failed to sync user');
  return res.json();
}

export async function fetchPersonas(): Promise<Persona[]> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/personas`, { headers });
  if (!res.ok) throw new Error('Failed to fetch personas');
  return res.json();
}

export async function fetchTopics(): Promise<TopicPreset[]> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/topics`, { headers });
  if (!res.ok) throw new Error('Failed to fetch topics');
  return res.json();
}

export async function createSession(payload: {
  persona_id: string;
  dialect: Dialect;
  topic: string;
}): Promise<{ session_id: string; greeting: string }> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/sessions/create`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to create session');
  return res.json();
}

export async function sendSessionMessage(
  sessionId: string,
  message: string
): Promise<{ reply: string; grammar_feedback?: string }> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/sessions/${encodeURIComponent(sessionId)}/message`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ message }),
  });
  if (!res.ok) throw new Error('Failed to send message');
  return res.json();
}

export async function fetchHistory(): Promise<ChatSession[]> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/history`, { headers });
  if (!res.ok) throw new Error('Failed to fetch history');
  return res.json();
}

export async function fetchAuditLogs(): Promise<AuditLogEntry[]> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}/admin/audit-logs`, { headers });
  if (!res.ok) throw new Error('Failed to fetch audit logs');
  return res.json();
}

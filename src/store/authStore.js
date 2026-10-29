import { create } from 'zustand';
import { queryClient } from './queryClient.js';

export function normalizeSession(value) {
  const session = value?.state?.user ? value.state : value;
  if (!session?.user || !session?.token) return null;
  // Legacy standalone builds issued unsigned demo tokens. They do not identify
  // a database user and must never be accepted by the secured API.
  if (String(session.token).startsWith('demo-token-')) return null;
  return session;
}
export const normalizeDemoSession = normalizeSession;

function readSavedSession() {
  try {
    const session = normalizeSession(JSON.parse(localStorage.getItem('intelliatech-session') || 'null'));
    if (!session) localStorage.removeItem('intelliatech-session');
    return session;
  }
  catch { localStorage.removeItem('intelliatech-session'); return null; }
}
const saved = readSavedSession();
export const useAuthStore = create((set) => ({
  token: saved?.token || null,
  user: saved?.user || null,
  organizationId: saved?.organizationId || null,
  organizationName: saved?.organizationName || null,
  setSession: (session) => {
    const normalized = normalizeSession(session);
    queryClient.clear();
    if (!normalized) { localStorage.removeItem('intelliatech-session'); set({ token: null, user: null, organizationId: null, organizationName: null }); return; }
    localStorage.setItem('intelliatech-session', JSON.stringify(normalized)); set(normalized);
  },
  updateUser: (user) => {
    const current = useAuthStore.getState();
    const session = normalizeSession({ ...current, user });
    if (!session) return;
    localStorage.setItem('intelliatech-session', JSON.stringify(session));
    set({ user });
  },
  repairSession: () => normalizeSession(useAuthStore.getState()),
  clearSession: () => { queryClient.clear(); localStorage.removeItem('intelliatech-session'); set({ token: null, user: null, organizationId: null, organizationName: null }); },
}));

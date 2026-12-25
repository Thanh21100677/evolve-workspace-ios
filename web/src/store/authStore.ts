import { create } from 'zustand';
import { apiFetch, getToken, setSavedWorkspaceId, setToken } from '@/lib/api';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  initialized: boolean;
  loading: boolean;
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: getToken(),
  initialized: false,
  loading: false,

  bootstrap: async () => {
    const token = getToken();
    if (!token) {
      set({ user: null, token: null, initialized: true });
      return;
    }
    try {
      const res = await apiFetch<{ user: User }>('/auth/me');
      set({ user: res.user, token, initialized: true });
    } catch {
      setToken(null);
      set({ user: null, token: null, initialized: true });
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const res = await apiFetch<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
        workspaceId: null,
      });
      setToken(res.token);
      setSavedWorkspaceId(null);
      set({ token: res.token, user: res.user, loading: false, initialized: true });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  register: async (name, email, password) => {
    set({ loading: true });
    try {
      const res = await apiFetch<{ token: string; user: User; defaultWorkspaceId?: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
        workspaceId: null,
      });
      setToken(res.token);
      if (res.defaultWorkspaceId) setSavedWorkspaceId(res.defaultWorkspaceId);
      set({ token: res.token, user: res.user, loading: false, initialized: true });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  logout: () => {
    setToken(null);
    setSavedWorkspaceId(null);
    set({ user: null, token: null });
  },
}));

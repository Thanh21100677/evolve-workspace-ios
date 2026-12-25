import { create } from 'zustand';
import { apiFetch } from '@/lib/api';
import type { Issue, Priority, SavedView, SavedViewConfig, Status, ViewType } from '@/types';

interface IssuesState {
  issues: Issue[];
  savedViews: SavedView[];
  loading: boolean;

  fetchIssues: () => Promise<void>;
  fetchSavedViews: () => Promise<void>;
  createIssue: (payload: {
    projectId: string;
    title: string;
    description?: string | null;
    status?: Status;
    priority?: Priority;
    assigneeId?: string | null;
    labelIds?: string[];
    startDate?: string | null;
    dueDate?: string | null;
  }) => Promise<Issue>;
  updateIssue: (
    id: string,
    payload: {
      title?: string;
      description?: string | null;
      status?: Status;
      priority?: Priority;
      assigneeId?: string | null;
      labelIds?: string[];
      startDate?: string | null;
      dueDate?: string | null;
    },
  ) => Promise<Issue>;
  moveIssue: (id: string, status: Status, afterId?: string | null, beforeId?: string | null) => Promise<void>;
  deleteIssue: (id: string) => Promise<void>;

  createSavedView: (payload: {
    name: string;
    type: ViewType;
    projectId?: string | null;
    config: SavedViewConfig;
  }) => Promise<SavedView>;
  deleteSavedView: (id: string) => Promise<void>;
  reset: () => void;
}

export const useIssuesStore = create<IssuesState>((set, get) => ({
  issues: [],
  savedViews: [],
  loading: false,

  fetchIssues: async () => {
    set({ loading: true });
    try {
      const issues = await apiFetch<Issue[]>('/issues');
      set({ issues, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  fetchSavedViews: async () => {
    try {
      const savedViews = await apiFetch<SavedView[]>('/views');
      set({ savedViews });
    } catch {
      // ignore
    }
  },

  createIssue: async (payload) => {
    const created = await apiFetch<Issue>('/issues', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    set((s) => ({ issues: [created, ...s.issues] }));
    return created;
  },

  updateIssue: async (id, payload) => {
    const updated = await apiFetch<Issue>(`/issues/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    set((s) => ({ issues: s.issues.map((i) => (i.id === id ? updated : i)) }));
    return updated;
  },

  moveIssue: async (id, status, afterId = null, beforeId = null) => {
    const prev = get().issues;
    // Optimistic update
    set((s) => ({
      issues: s.issues.map((i) => (i.id === id ? { ...i, status } : i)),
    }));
    try {
      const updated = await apiFetch<Issue>(`/issues/${id}/move`, {
        method: 'PATCH',
        body: JSON.stringify({ status, afterId, beforeId }),
      });
      set((s) => ({ issues: s.issues.map((i) => (i.id === id ? updated : i)) }));
    } catch (err) {
      set({ issues: prev });
      throw err;
    }
  },

  deleteIssue: async (id) => {
    await apiFetch<void>(`/issues/${id}`, { method: 'DELETE' });
    set((s) => ({ issues: s.issues.filter((i) => i.id !== id) }));
  },

  createSavedView: async (payload) => {
    const created = await apiFetch<SavedView>('/views', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    set((s) => ({ savedViews: [...s.savedViews, created] }));
    return created;
  },

  deleteSavedView: async (id) => {
    await apiFetch<void>(`/views/${id}`, { method: 'DELETE' });
    set((s) => ({ savedViews: s.savedViews.filter((v) => v.id !== id) }));
  },

  reset: () => set({ issues: [], savedViews: [] }),
}));

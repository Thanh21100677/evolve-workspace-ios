import { create } from 'zustand';
import { apiFetch } from '@/lib/api';
import type { DocPage } from '@/types';

interface DocsState {
  docs: DocPage[];
  loading: boolean;
  fetchDocs: () => Promise<void>;
  createDoc: (payload: {
    title: string;
    icon?: string;
    coverColor?: string | null;
    projectId?: string | null;
    parentId?: string | null;
    content?: string;
  }) => Promise<DocPage>;
  updateDoc: (
    id: string,
    payload: {
      title?: string;
      icon?: string;
      coverColor?: string | null;
      projectId?: string | null;
      parentId?: string | null;
      content?: string;
    },
  ) => Promise<DocPage>;
  linkIssue: (docId: string, issueId: string) => Promise<DocPage>;
  unlinkIssue: (docId: string, issueId: string) => Promise<void>;
  deleteDoc: (id: string) => Promise<void>;
  reset: () => void;
}

export const useDocsStore = create<DocsState>((set) => ({
  docs: [],
  loading: false,

  fetchDocs: async () => {
    set({ loading: true });
    try {
      const docs = await apiFetch<DocPage[]>('/docs');
      set({ docs, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  createDoc: async (payload) => {
    const created = await apiFetch<DocPage>('/docs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    set((s) => ({ docs: [...s.docs, created] }));
    return created;
  },

  updateDoc: async (id, payload) => {
    const updated = await apiFetch<DocPage>(`/docs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    set((s) => ({ docs: s.docs.map((d) => (d.id === id ? updated : d)) }));
    return updated;
  },

  linkIssue: async (docId, issueId) => {
    const updated = await apiFetch<DocPage>(`/docs/${docId}/links`, {
      method: 'POST',
      body: JSON.stringify({ issueId }),
    });
    set((s) => ({ docs: s.docs.map((d) => (d.id === docId ? updated : d)) }));
    return updated;
  },

  unlinkIssue: async (docId, issueId) => {
    await apiFetch<void>(`/docs/${docId}/links/${issueId}`, { method: 'DELETE' });
    set((s) => ({
      docs: s.docs.map((d) =>
        d.id === docId ? { ...d, linkedIssues: d.linkedIssues.filter((i) => i.id !== issueId) } : d,
      ),
    }));
  },

  deleteDoc: async (id) => {
    await apiFetch<void>(`/docs/${id}`, { method: 'DELETE' });
    set((s) => ({ docs: s.docs.filter((d) => d.id !== id) }));
  },

  reset: () => set({ docs: [] }),
}));

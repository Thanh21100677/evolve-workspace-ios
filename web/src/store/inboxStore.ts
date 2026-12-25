import { create } from 'zustand';
import { apiFetch } from '@/lib/api';
import type { NotificationItem } from '@/types';

interface InboxState {
  items: NotificationItem[];
  unreadCount: number;
  loading: boolean;
  fetchInbox: () => Promise<void>;
  markRead: (id: string, read?: boolean) => Promise<void>;
  markAllRead: () => Promise<void>;
  reset: () => void;
}

export const useInboxStore = create<InboxState>((set) => ({
  items: [],
  unreadCount: 0,
  loading: false,

  fetchInbox: async () => {
    set({ loading: true });
    try {
      const res = await apiFetch<{ unreadCount: number; items: NotificationItem[] }>('/notifications');
      set({ items: res.items, unreadCount: res.unreadCount, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  markRead: async (id, read = true) => {
    const res = await apiFetch<{ id: string; readAt: string | null }>(`/notifications/${id}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ read }),
    });
    set((s) => {
      const items = s.items.map((n) => (n.id === id ? { ...n, readAt: res.readAt } : n));
      return { items, unreadCount: items.filter((n) => !n.readAt).length };
    });
  },

  markAllRead: async () => {
    await apiFetch('/notifications/read-all', { method: 'POST' });
    const now = new Date().toISOString();
    set((s) => ({
      items: s.items.map((n) => ({ ...n, readAt: n.readAt ?? now })),
      unreadCount: 0,
    }));
  },

  reset: () => set({ items: [], unreadCount: 0 }),
}));

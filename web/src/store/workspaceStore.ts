import { create } from 'zustand';
import { apiFetch, getSavedWorkspaceId, setSavedWorkspaceId } from '@/lib/api';
import type {
  ActivityItem,
  Label,
  Project,
  WorkspaceAnalytics,
  WorkspaceMember,
  WorkspaceRole,
  WorkspaceSummary,
} from '@/types';

interface WorkspaceState {
  workspaces: WorkspaceSummary[];
  activeWorkspaceId: string | null;
  members: WorkspaceMember[];
  projects: Project[];
  labels: Label[];
  activities: ActivityItem[];
  analytics: WorkspaceAnalytics | null;
  loading: boolean;

  loadWorkspaces: () => Promise<string | null>;
  selectWorkspace: (id: string) => Promise<void>;
  refreshWorkspaceData: () => Promise<void>;
  createWorkspace: (payload: { name: string; icon?: string; description?: string }) => Promise<WorkspaceSummary>;
  updateWorkspace: (payload: { name?: string; icon?: string; description?: string }) => Promise<void>;
  inviteMember: (email: string, role: WorkspaceRole) => Promise<void>;
  updateMemberRole: (userId: string, role: WorkspaceRole) => Promise<void>;
  removeMember: (userId: string) => Promise<void>;

  createProject: (payload: {
    name: string;
    key: string;
    description?: string;
    icon?: string;
    color?: string;
  }) => Promise<Project>;
  updateProject: (id: string, payload: Partial<Project>) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;

  createLabel: (name: string, color: string) => Promise<Label>;
  deleteLabel: (id: string) => Promise<void>;
  reset: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  activeWorkspaceId: getSavedWorkspaceId(),
  members: [],
  projects: [],
  labels: [],
  activities: [],
  analytics: null,
  loading: false,

  loadWorkspaces: async () => {
    set({ loading: true });
    try {
      const workspaces = await apiFetch<WorkspaceSummary[]>('/workspaces', { workspaceId: null });
      const saved = getSavedWorkspaceId();
      const activeId =
        (saved && workspaces.some((w) => w.id === saved) ? saved : workspaces[0]?.id) ?? null;

      setSavedWorkspaceId(activeId);
      set({ workspaces, activeWorkspaceId: activeId, loading: false });

      if (activeId) {
        await get().refreshWorkspaceData();
      }
      return activeId;
    } catch {
      set({ loading: false });
      return null;
    }
  },

  selectWorkspace: async (id: string) => {
    setSavedWorkspaceId(id);
    set({ activeWorkspaceId: id, projects: [], members: [], labels: [], activities: [], analytics: null });
    await get().refreshWorkspaceData();
  },

  refreshWorkspaceData: async () => {
    const wsId = get().activeWorkspaceId;
    if (!wsId) return;
    const [members, projects, labels, activities, analytics] = await Promise.all([
      apiFetch<WorkspaceMember[]>(`/workspaces/${wsId}/members`),
      apiFetch<Project[]>('/projects'),
      apiFetch<Label[]>('/labels'),
      apiFetch<ActivityItem[]>(`/workspaces/${wsId}/activity?limit=25`),
      apiFetch<WorkspaceAnalytics>(`/workspaces/${wsId}/analytics`),
    ]);
    set({ members, projects, labels, activities, analytics });
  },

  createWorkspace: async (payload) => {
    const ws = await apiFetch<WorkspaceSummary>('/workspaces', {
      method: 'POST',
      body: JSON.stringify(payload),
      workspaceId: null,
    });
    set((s) => ({ workspaces: [...s.workspaces, ws] }));
    await get().selectWorkspace(ws.id);
    return ws;
  },

  updateWorkspace: async (payload) => {
    const wsId = get().activeWorkspaceId;
    if (!wsId) return;
    const updated = await apiFetch<WorkspaceSummary>(`/workspaces/${wsId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    set((s) => ({
      workspaces: s.workspaces.map((w) => (w.id === wsId ? updated : w)),
    }));
  },

  inviteMember: async (email, role) => {
    const wsId = get().activeWorkspaceId;
    if (!wsId) return;
    const member = await apiFetch<WorkspaceMember>(`/workspaces/${wsId}/members`, {
      method: 'POST',
      body: JSON.stringify({ email, role }),
    });
    set((s) => ({ members: [...s.members, member] }));
    void get().refreshWorkspaceData();
  },

  updateMemberRole: async (userId, role) => {
    const wsId = get().activeWorkspaceId;
    if (!wsId) return;
    const updated = await apiFetch<WorkspaceMember>(`/workspaces/${wsId}/members/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    set((s) => ({ members: s.members.map((m) => (m.userId === userId ? updated : m)) }));
  },

  removeMember: async (userId) => {
    const wsId = get().activeWorkspaceId;
    if (!wsId) return;
    await apiFetch<void>(`/workspaces/${wsId}/members/${userId}`, { method: 'DELETE' });
    set((s) => ({ members: s.members.filter((m) => m.userId !== userId) }));
  },

  createProject: async (payload) => {
    const created = await apiFetch<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    set((s) => ({ projects: [...s.projects, created] }));
    void get().refreshWorkspaceData();
    return created;
  },

  updateProject: async (id, payload) => {
    const updated = await apiFetch<Project>(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    set((s) => ({ projects: s.projects.map((p) => (p.id === id ? updated : p)) }));
    return updated;
  },

  deleteProject: async (id) => {
    await apiFetch<void>(`/projects/${id}`, { method: 'DELETE' });
    set((s) => ({ projects: s.projects.filter((p) => p.id !== id) }));
    void get().refreshWorkspaceData();
  },

  createLabel: async (name, color) => {
    const created = await apiFetch<Label>('/labels', {
      method: 'POST',
      body: JSON.stringify({ name, color }),
    });
    set((s) => ({ labels: [...s.labels, created] }));
    return created;
  },

  deleteLabel: async (id) => {
    await apiFetch<void>(`/labels/${id}`, { method: 'DELETE' });
    set((s) => ({ labels: s.labels.filter((l) => l.id !== id) }));
  },

  reset: () =>
    set({
      workspaces: [],
      activeWorkspaceId: null,
      members: [],
      projects: [],
      labels: [],
      activities: [],
      analytics: null,
    }),
}));

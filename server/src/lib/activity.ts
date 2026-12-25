import { prisma } from './prisma';

export async function recordActivity(params: {
  workspaceId: string;
  actorId: string;
  entityType: 'issue' | 'project' | 'doc' | 'workspace' | 'comment';
  entityId: string;
  action: 'created' | 'updated' | 'moved' | 'deleted' | 'commented' | 'invited' | 'role_changed' | 'removed';
  payload?: Record<string, unknown>;
}) {
  return prisma.activity.create({
    data: {
      workspaceId: params.workspaceId,
      actorId: params.actorId,
      entityType: params.entityType,
      entityId: params.entityId,
      action: params.action,
      payload: JSON.stringify(params.payload ?? {}),
    },
  });
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

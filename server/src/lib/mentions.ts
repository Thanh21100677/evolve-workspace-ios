import { prisma } from './prisma';

export async function resolveMentionsAndNotify(params: {
  workspaceId: string;
  actorId: string;
  actorName: string;
  body: string;
  explicitMentionIds?: string[];
  entityType: 'issue' | 'doc';
  entityId: string;
  entityLabel: string;
  extraNotifyUserIds?: (string | null | undefined)[];
}) {
  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId: params.workspaceId },
    include: { user: true },
  });

  const memberIds = new Set(members.map((m) => m.userId));
  const mentioned = new Set<string>();

  for (const id of params.explicitMentionIds ?? []) {
    if (memberIds.has(id)) mentioned.add(id);
  }

  const lowerBody = params.body.toLowerCase();
  for (const m of members) {
    const byName = `@${m.user.name.toLowerCase()}`;
    const byEmail = `@${m.user.email.toLowerCase()}`;
    const byHandle = `@${m.user.email.split('@')[0].toLowerCase()}`;
    if (lowerBody.includes(byName) || lowerBody.includes(byEmail) || lowerBody.includes(byHandle)) {
      mentioned.add(m.userId);
    }
  }

  const snippet = params.body.length > 140 ? `${params.body.slice(0, 140)}…` : params.body;
  const notified = new Set<string>([params.actorId]);

  const toCreate: {
    workspaceId: string;
    recipientId: string;
    actorId: string;
    type: string;
    title: string;
    body: string;
    entityType: string;
    entityId: string;
  }[] = [];

  for (const uid of mentioned) {
    if (notified.has(uid)) continue;
    notified.add(uid);
    toCreate.push({
      workspaceId: params.workspaceId,
      recipientId: uid,
      actorId: params.actorId,
      type: 'MENTION',
      title: `${params.actorName} đã nhắc tới bạn trong ${params.entityLabel}`,
      body: snippet,
      entityType: params.entityType,
      entityId: params.entityId,
    });
  }

  for (const uid of params.extraNotifyUserIds ?? []) {
    if (!uid || !memberIds.has(uid) || notified.has(uid)) continue;
    notified.add(uid);
    toCreate.push({
      workspaceId: params.workspaceId,
      recipientId: uid,
      actorId: params.actorId,
      type: 'COMMENT',
      title: `${params.actorName} đã bình luận trong ${params.entityLabel}`,
      body: snippet,
      entityType: params.entityType,
      entityId: params.entityId,
    });
  }

  if (toCreate.length > 0) {
    await prisma.notification.createMany({ data: toCreate });
  }

  return Array.from(mentioned);
}

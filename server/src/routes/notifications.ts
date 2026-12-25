import { Router } from 'express';
import { toPublicUser } from '../lib/auth';
import { prisma } from '../lib/prisma';
import { type AuthedRequest, requireAuth } from '../middleware/auth';

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth);

notificationsRouter.get('/', async (req: AuthedRequest, res) => {
  const unreadOnly = req.query.unread === 'true';
  const workspaceId = typeof req.headers['x-workspace-id'] === 'string' ? req.headers['x-workspace-id'] : undefined;

  const where: Record<string, unknown> = {
    recipientId: req.user!.id,
    ...(workspaceId ? { workspaceId } : {}),
    ...(unreadOnly ? { readAt: null } : {}),
  };

  const [items, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      include: { actor: true },
      orderBy: { createdAt: 'desc' },
      take: 60,
    }),
    prisma.notification.count({
      where: {
        recipientId: req.user!.id,
        ...(workspaceId ? { workspaceId } : {}),
        readAt: null,
      },
    }),
  ]);

  res.json({
    unreadCount,
    items: items.map((n) => ({
      id: n.id,
      workspaceId: n.workspaceId,
      type: n.type,
      title: n.title,
      body: n.body,
      entityType: n.entityType,
      entityId: n.entityId,
      readAt: n.readAt ? n.readAt.toISOString() : null,
      createdAt: n.createdAt.toISOString(),
      actor: n.actor ? toPublicUser(n.actor) : null,
    })),
  });
});

notificationsRouter.patch('/:id/read', async (req: AuthedRequest, res) => {
  const existing = await prisma.notification.findFirst({
    where: { id: String(req.params.id), recipientId: req.user!.id },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy thông báo' });
    return;
  }

  const read = req.body?.read !== false;
  const updated = await prisma.notification.update({
    where: { id: existing.id },
    data: { readAt: read ? new Date() : null },
  });

  res.json({ id: updated.id, readAt: updated.readAt ? updated.readAt.toISOString() : null });
});

notificationsRouter.post('/read-all', async (req: AuthedRequest, res) => {
  const workspaceId = typeof req.headers['x-workspace-id'] === 'string' ? req.headers['x-workspace-id'] : undefined;
  await prisma.notification.updateMany({
    where: {
      recipientId: req.user!.id,
      ...(workspaceId ? { workspaceId } : {}),
      readAt: null,
    },
    data: { readAt: new Date() },
  });
  res.json({ ok: true });
});

import { Router } from 'express';
import { safeJsonParse } from '../lib/activity';
import { toPublicUser } from '../lib/auth';
import { prisma } from '../lib/prisma';
import { createSavedViewSchema, updateSavedViewSchema } from '../lib/validation';
import { type AuthedRequest, requireAuth } from '../middleware/auth';
import { requireWorkspace } from '../middleware/workspace';

export const viewsRouter = Router();

viewsRouter.use(requireAuth);

viewsRouter.get('/', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const projectId = typeof req.query.projectId === 'string' ? req.query.projectId : undefined;
  const views = await prisma.savedView.findMany({
    where: {
      workspaceId: req.workspaceId!,
      ...(projectId ? { OR: [{ projectId }, { projectId: null }] } : {}),
    },
    include: { creator: true },
    orderBy: { createdAt: 'asc' },
  });

  res.json(
    views.map((v) => ({
      id: v.id,
      workspaceId: v.workspaceId,
      projectId: v.projectId,
      name: v.name,
      type: v.type,
      config: safeJsonParse<Record<string, unknown>>(v.config, {}),
      creator: toPublicUser(v.creator),
      createdAt: v.createdAt.toISOString(),
      updatedAt: v.updatedAt.toISOString(),
    })),
  );
});

viewsRouter.post('/', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const body = createSavedViewSchema.parse(req.body);
  const created = await prisma.savedView.create({
    data: {
      workspaceId: req.workspaceId!,
      projectId: body.projectId ?? null,
      creatorId: req.user!.id,
      name: body.name,
      type: body.type,
      config: JSON.stringify(body.config ?? {}),
    },
    include: { creator: true },
  });

  res.status(201).json({
    id: created.id,
    workspaceId: created.workspaceId,
    projectId: created.projectId,
    name: created.name,
    type: created.type,
    config: safeJsonParse<Record<string, unknown>>(created.config, {}),
    creator: toPublicUser(created.creator),
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
  });
});

viewsRouter.patch('/:id', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const body = updateSavedViewSchema.parse(req.body);
  const existing = await prisma.savedView.findFirst({
    where: { id: String(req.params.id), workspaceId: req.workspaceId! },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy Saved View' });
    return;
  }

  const updated = await prisma.savedView.update({
    where: { id: existing.id },
    data: {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.type !== undefined ? { type: body.type } : {}),
      ...(body.config !== undefined ? { config: JSON.stringify(body.config) } : {}),
    },
    include: { creator: true },
  });

  res.json({
    id: updated.id,
    workspaceId: updated.workspaceId,
    projectId: updated.projectId,
    name: updated.name,
    type: updated.type,
    config: safeJsonParse<Record<string, unknown>>(updated.config, {}),
    creator: toPublicUser(updated.creator),
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  });
});

viewsRouter.delete('/:id', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const existing = await prisma.savedView.findFirst({
    where: { id: String(req.params.id), workspaceId: req.workspaceId! },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy Saved View' });
    return;
  }

  await prisma.savedView.delete({ where: { id: existing.id } });
  res.status(204).send();
});

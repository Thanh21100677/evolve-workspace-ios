import { Router } from 'express';
import { recordActivity } from '../lib/activity';
import { prisma } from '../lib/prisma';
import { createProjectSchema, updateProjectSchema } from '../lib/validation';
import { type AuthedRequest, requireAuth } from '../middleware/auth';
import { requireWorkspace } from '../middleware/workspace';

export const projectsRouter = Router();

projectsRouter.use(requireAuth);

projectsRouter.get('/', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const projects = await prisma.project.findMany({
    where: { workspaceId: req.workspaceId! },
    include: {
      issues: { select: { status: true } },
      _count: { select: { issues: true, docs: true } },
    },
    orderBy: { createdAt: 'asc' },
  });

  res.json(
    projects.map((p) => ({
      id: p.id,
      workspaceId: p.workspaceId,
      name: p.name,
      key: p.key,
      description: p.description,
      icon: p.icon,
      color: p.color,
      issueCount: p._count.issues,
      doneCount: p.issues.filter((i) => i.status === 'DONE').length,
      docCount: p._count.docs,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    })),
  );
});

projectsRouter.get('/:id', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const project = await prisma.project.findFirst({
    where: { id: String(req.params.id), workspaceId: req.workspaceId! },
    include: {
      issues: { select: { status: true } },
      _count: { select: { issues: true, docs: true } },
    },
  });

  if (!project) {
    res.status(404).json({ error: 'Không tìm thấy dự án' });
    return;
  }

  res.json({
    id: project.id,
    workspaceId: project.workspaceId,
    name: project.name,
    key: project.key,
    description: project.description,
    icon: project.icon,
    color: project.color,
    issueCount: project._count.issues,
    doneCount: project.issues.filter((i) => i.status === 'DONE').length,
    docCount: project._count.docs,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  });
});

projectsRouter.post('/', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const body = createProjectSchema.parse(req.body);
  const dup = await prisma.project.findUnique({
    where: { workspaceId_key: { workspaceId: req.workspaceId!, key: body.key } },
  });
  if (dup) {
    res.status(409).json({ error: `Mã dự án "${body.key}" đã tồn tại trong workspace` });
    return;
  }

  const project = await prisma.project.create({
    data: {
      workspaceId: req.workspaceId!,
      name: body.name,
      key: body.key,
      description: body.description ?? null,
      icon: body.icon || '🚀',
      color: body.color || '#E8B07C',
    },
  });

  await recordActivity({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    entityType: 'project',
    entityId: project.id,
    action: 'created',
    payload: { key: project.key, name: project.name },
  });

  res.status(201).json({
    id: project.id,
    workspaceId: project.workspaceId,
    name: project.name,
    key: project.key,
    description: project.description,
    icon: project.icon,
    color: project.color,
    issueCount: 0,
    doneCount: 0,
    docCount: 0,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  });
});

projectsRouter.patch('/:id', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const body = updateProjectSchema.parse(req.body);
  const existing = await prisma.project.findFirst({
    where: { id: String(req.params.id), workspaceId: req.workspaceId! },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy dự án' });
    return;
  }

  if (body.key && body.key !== existing.key) {
    const dup = await prisma.project.findUnique({
      where: { workspaceId_key: { workspaceId: req.workspaceId!, key: body.key } },
    });
    if (dup) {
      res.status(409).json({ error: `Mã dự án "${body.key}" đã tồn tại` });
      return;
    }
  }

  const updated = await prisma.project.update({
    where: { id: existing.id },
    data: {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.key !== undefined ? { key: body.key } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.icon !== undefined ? { icon: body.icon } : {}),
      ...(body.color !== undefined ? { color: body.color } : {}),
    },
    include: {
      issues: { select: { status: true } },
      _count: { select: { issues: true, docs: true } },
    },
  });

  await recordActivity({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    entityType: 'project',
    entityId: updated.id,
    action: 'updated',
    payload: { key: updated.key, name: updated.name },
  });

  res.json({
    id: updated.id,
    workspaceId: updated.workspaceId,
    name: updated.name,
    key: updated.key,
    description: updated.description,
    icon: updated.icon,
    color: updated.color,
    issueCount: updated._count.issues,
    doneCount: updated.issues.filter((i) => i.status === 'DONE').length,
    docCount: updated._count.docs,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  });
});

projectsRouter.delete('/:id', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const existing = await prisma.project.findFirst({
    where: { id: String(req.params.id), workspaceId: req.workspaceId! },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy dự án' });
    return;
  }

  await prisma.project.delete({ where: { id: existing.id } });

  await recordActivity({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    entityType: 'project',
    entityId: existing.id,
    action: 'deleted',
    payload: { key: existing.key, name: existing.name },
  });

  res.status(204).send();
});

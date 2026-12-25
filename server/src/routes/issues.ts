import { Router } from 'express';
import { recordActivity, safeJsonParse } from '../lib/activity';
import { toPublicUser } from '../lib/auth';
import { prisma } from '../lib/prisma';
import { rankBetween } from '../lib/rank';
import { createIssueSchema, moveIssueSchema, parseDateInput, updateIssueSchema } from '../lib/validation';
import { type AuthedRequest, requireAuth } from '../middleware/auth';
import { requireWorkspace } from '../middleware/workspace';

export const issuesRouter = Router();

issuesRouter.use(requireAuth);

const ISSUE_INCLUDE = {
  project: { select: { id: true, key: true, name: true, icon: true, color: true, workspaceId: true } },
  assignee: true,
  creator: true,
  labels: { include: { label: true } },
  docLinks: { include: { doc: { select: { id: true, title: true, icon: true } } } },
  _count: { select: { comments: true } },
} as const;

function serializeIssue(issue: {
  id: string;
  projectId: string;
  number: number;
  identifier: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  rank: string;
  startDate: Date | null;
  dueDate: Date | null;
  assigneeId: string | null;
  creatorId: string | null;
  createdAt: Date;
  updatedAt: Date;
  project: { id: string; key: string; name: string; icon: string; color: string };
  assignee: { id: string; name: string; email: string; avatarColor: string; avatarUrl: string | null } | null;
  creator: { id: string; name: string; email: string; avatarColor: string; avatarUrl: string | null } | null;
  labels: { label: { id: string; name: string; color: string } }[];
  docLinks?: { doc: { id: string; title: string; icon: string } }[];
  _count?: { comments: number };
}) {
  return {
    id: issue.id,
    projectId: issue.projectId,
    number: issue.number,
    identifier: issue.identifier,
    title: issue.title,
    description: issue.description,
    status: issue.status,
    priority: issue.priority,
    rank: issue.rank,
    startDate: issue.startDate ? issue.startDate.toISOString() : null,
    dueDate: issue.dueDate ? issue.dueDate.toISOString() : null,
    assigneeId: issue.assigneeId,
    creatorId: issue.creatorId,
    project: issue.project,
    assignee: issue.assignee ? toPublicUser(issue.assignee) : null,
    creator: issue.creator ? toPublicUser(issue.creator) : null,
    labels: issue.labels.map((il) => il.label),
    linkedDocs: (issue.docLinks ?? []).map((dl) => dl.doc),
    commentCount: issue._count?.comments ?? 0,
    createdAt: issue.createdAt.toISOString(),
    updatedAt: issue.updatedAt.toISOString(),
  };
}

// List issues in workspace with optional filters
issuesRouter.get('/', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const { projectId, status, priority, assigneeId, q, from, to } = req.query;

  const where: Record<string, unknown> = {
    project: { workspaceId: req.workspaceId! },
  };

  if (typeof projectId === 'string' && projectId) {
    where.projectId = projectId;
  }
  if (typeof status === 'string' && status) {
    const list = status.split(',').filter(Boolean);
    if (list.length > 0) where.status = { in: list };
  }
  if (typeof priority === 'string' && priority) {
    const list = priority.split(',').filter(Boolean);
    if (list.length > 0) where.priority = { in: list };
  }
  if (typeof assigneeId === 'string' && assigneeId) {
    if (assigneeId === 'unassigned') where.assigneeId = null;
    else where.assigneeId = assigneeId;
  }
  if (typeof from === 'string' || typeof to === 'string') {
    const dateFilter: Record<string, Date> = {};
    if (typeof from === 'string' && from) dateFilter.gte = new Date(from);
    if (typeof to === 'string' && to) dateFilter.lte = new Date(to);
    where.dueDate = dateFilter;
  }

  let issues = await prisma.issue.findMany({
    where,
    include: ISSUE_INCLUDE,
    orderBy: [{ rank: 'asc' }, { createdAt: 'desc' }],
  });

  if (typeof q === 'string' && q.trim()) {
    const needle = q.trim().toLowerCase();
    issues = issues.filter(
      (i) => i.title.toLowerCase().includes(needle) || i.identifier.toLowerCase().includes(needle),
    );
  }

  res.json(issues.map(serializeIssue));
});

// Get single issue
issuesRouter.get('/:id', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const issue = await prisma.issue.findFirst({
    where: { id: String(req.params.id), project: { workspaceId: req.workspaceId! } },
    include: ISSUE_INCLUDE,
  });

  if (!issue) {
    res.status(404).json({ error: 'Không tìm thấy công việc' });
    return;
  }

  res.json(serializeIssue(issue));
});

// Get issue activity log
issuesRouter.get('/:id/activity', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const issue = await prisma.issue.findFirst({
    where: { id: String(req.params.id), project: { workspaceId: req.workspaceId! } },
    select: { id: true },
  });
  if (!issue) {
    res.status(404).json({ error: 'Không tìm thấy công việc' });
    return;
  }

  const rows = await prisma.activity.findMany({
    where: { workspaceId: req.workspaceId!, entityType: 'issue', entityId: issue.id },
    include: { actor: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  res.json(
    rows.map((r) => ({
      id: r.id,
      workspaceId: r.workspaceId,
      entityType: r.entityType,
      entityId: r.entityId,
      action: r.action,
      payload: safeJsonParse<Record<string, unknown>>(r.payload, {}),
      createdAt: r.createdAt.toISOString(),
      actor: toPublicUser(r.actor),
    })),
  );
});

// Create issue
issuesRouter.post('/', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const body = createIssueSchema.parse(req.body);

  const project = await prisma.project.findFirst({
    where: { id: body.projectId, workspaceId: req.workspaceId! },
  });
  if (!project) {
    res.status(404).json({ error: 'Dự án không thuộc workspace hiện tại' });
    return;
  }

  const targetStatus = body.status ?? 'TODO';
  const lastInCol = await prisma.issue.findFirst({
    where: { project: { workspaceId: req.workspaceId! }, status: targetStatus },
    orderBy: { rank: 'desc' },
    select: { rank: true },
  });

  const nextRank = rankBetween(lastInCol?.rank ?? null, null);
  const nextNumber = project.issueCounter + 1;
  const identifier = `${project.key}-${nextNumber}`;

  const [created] = await prisma.$transaction([
    prisma.issue.create({
      data: {
        projectId: project.id,
        number: nextNumber,
        identifier,
        title: body.title,
        description: body.description ?? null,
        status: targetStatus,
        priority: body.priority ?? 'MEDIUM',
        rank: nextRank,
        startDate: parseDateInput(body.startDate) ?? null,
        dueDate: parseDateInput(body.dueDate) ?? null,
        assigneeId: body.assigneeId ?? null,
        creatorId: req.user!.id,
        ...(body.labelIds && body.labelIds.length > 0
          ? { labels: { create: body.labelIds.map((labelId) => ({ labelId })) } }
          : {}),
      },
      include: ISSUE_INCLUDE,
    }),
    prisma.project.update({
      where: { id: project.id },
      data: { issueCounter: nextNumber },
    }),
  ]);

  await recordActivity({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    entityType: 'issue',
    entityId: created.id,
    action: 'created',
    payload: { identifier: created.identifier, title: created.title },
  });

  if (created.assigneeId && created.assigneeId !== req.user!.id) {
    await prisma.notification.create({
      data: {
        workspaceId: req.workspaceId!,
        recipientId: created.assigneeId,
        actorId: req.user!.id,
        type: 'ASSIGNED',
        title: `${req.user!.name} đã giao cho bạn ${created.identifier}`,
        body: created.title,
        entityType: 'issue',
        entityId: created.id,
      },
    });
  }

  res.status(201).json(serializeIssue(created));
});

// Update issue
issuesRouter.patch('/:id', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const body = updateIssueSchema.parse(req.body);
  const existing = await prisma.issue.findFirst({
    where: { id: String(req.params.id), project: { workspaceId: req.workspaceId! } },
    include: ISSUE_INCLUDE,
  });

  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy công việc' });
    return;
  }

  const updateData: Record<string, unknown> = {};
  const changes: { field: string; from: unknown; to: unknown }[] = [];

  if (body.title !== undefined && body.title !== existing.title) {
    updateData.title = body.title;
    changes.push({ field: 'title', from: existing.title, to: body.title });
  }
  if (body.description !== undefined) {
    updateData.description = body.description;
  }
  if (body.status !== undefined && body.status !== existing.status) {
    updateData.status = body.status;
    changes.push({ field: 'status', from: existing.status, to: body.status });
  }
  if (body.priority !== undefined && body.priority !== existing.priority) {
    updateData.priority = body.priority;
    changes.push({ field: 'priority', from: existing.priority, to: body.priority });
  }
  if (body.assigneeId !== undefined && body.assigneeId !== existing.assigneeId) {
    updateData.assigneeId = body.assigneeId;
    changes.push({ field: 'assignee', from: existing.assignee?.name ?? null, to: body.assigneeId });
  }
  if (body.startDate !== undefined) {
    const parsed = parseDateInput(body.startDate);
    updateData.startDate = parsed ?? null;
    changes.push({ field: 'startDate', from: existing.startDate?.toISOString() ?? null, to: parsed?.toISOString() ?? null });
  }
  if (body.dueDate !== undefined) {
    const parsed = parseDateInput(body.dueDate);
    updateData.dueDate = parsed ?? null;
    changes.push({ field: 'dueDate', from: existing.dueDate?.toISOString() ?? null, to: parsed?.toISOString() ?? null });
  }

  if (body.labelIds !== undefined) {
    await prisma.issueLabel.deleteMany({ where: { issueId: existing.id } });
    if (body.labelIds.length > 0) {
      await prisma.issueLabel.createMany({
        data: body.labelIds.map((labelId) => ({ issueId: existing.id, labelId })),
      });
    }
  }

  const updated = await prisma.issue.update({
    where: { id: existing.id },
    data: updateData,
    include: ISSUE_INCLUDE,
  });

  for (const ch of changes) {
    await recordActivity({
      workspaceId: req.workspaceId!,
      actorId: req.user!.id,
      entityType: 'issue',
      entityId: updated.id,
      action: 'updated',
      payload: { identifier: updated.identifier, field: ch.field, from: ch.from, to: ch.to },
    });
  }

  // Notify new assignee
  if (body.assigneeId && body.assigneeId !== existing.assigneeId && body.assigneeId !== req.user!.id) {
    await prisma.notification.create({
      data: {
        workspaceId: req.workspaceId!,
        recipientId: body.assigneeId,
        actorId: req.user!.id,
        type: 'ASSIGNED',
        title: `${req.user!.name} đã giao cho bạn ${updated.identifier}`,
        body: updated.title,
        entityType: 'issue',
        entityId: updated.id,
      },
    });
  }

  res.json(serializeIssue(updated));
});

// Move issue on Kanban Board (status + rank)
issuesRouter.patch('/:id/move', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const body = moveIssueSchema.parse(req.body);
  const existing = await prisma.issue.findFirst({
    where: { id: String(req.params.id), project: { workspaceId: req.workspaceId! } },
  });

  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy công việc' });
    return;
  }

  let afterRank: string | null = null;
  let beforeRank: string | null = null;

  if (body.afterId) {
    const afterIssue = await prisma.issue.findFirst({
      where: { id: body.afterId, project: { workspaceId: req.workspaceId! } },
      select: { rank: true },
    });
    afterRank = afterIssue?.rank ?? null;
  }
  if (body.beforeId) {
    const beforeIssue = await prisma.issue.findFirst({
      where: { id: body.beforeId, project: { workspaceId: req.workspaceId! } },
      select: { rank: true },
    });
    beforeRank = beforeIssue?.rank ?? null;
  }

  if (!afterRank && !beforeRank) {
    const last = await prisma.issue.findFirst({
      where: { project: { workspaceId: req.workspaceId! }, status: body.status, id: { not: existing.id } },
      orderBy: { rank: 'desc' },
      select: { rank: true },
    });
    afterRank = last?.rank ?? null;
  }

  const newRank = rankBetween(afterRank, beforeRank);

  const updated = await prisma.issue.update({
    where: { id: existing.id },
    data: { status: body.status, rank: newRank },
    include: ISSUE_INCLUDE,
  });

  if (existing.status !== body.status) {
    await recordActivity({
      workspaceId: req.workspaceId!,
      actorId: req.user!.id,
      entityType: 'issue',
      entityId: updated.id,
      action: 'moved',
      payload: { identifier: updated.identifier, title: updated.title, from: existing.status, to: body.status },
    });
  }

  res.json(serializeIssue(updated));
});

// Delete issue
issuesRouter.delete('/:id', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const existing = await prisma.issue.findFirst({
    where: { id: String(req.params.id), project: { workspaceId: req.workspaceId! } },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy công việc' });
    return;
  }

  await prisma.issue.delete({ where: { id: existing.id } });

  await recordActivity({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    entityType: 'issue',
    entityId: existing.id,
    action: 'deleted',
    payload: { identifier: existing.identifier, title: existing.title },
  });

  res.status(204).send();
});

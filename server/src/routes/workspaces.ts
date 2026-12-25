import { Router } from 'express';
import { recordActivity, safeJsonParse } from '../lib/activity';
import { toPublicUser } from '../lib/auth';
import { prisma } from '../lib/prisma';
import {
  createWorkspaceSchema,
  inviteMemberSchema,
  updateMemberRoleSchema,
  updateWorkspaceSchema,
} from '../lib/validation';
import { type AuthedRequest, requireAuth } from '../middleware/auth';
import { requireWorkspace } from '../middleware/workspace';

export const workspacesRouter = Router();

workspacesRouter.use(requireAuth);

function slugify(name: string): string {
  const base = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28);
  return `${base || 'ws'}-${Math.random().toString(36).slice(2, 6)}`;
}

// List workspaces current user belongs to
workspacesRouter.get('/', async (req: AuthedRequest, res) => {
  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: req.user!.id },
    include: {
      workspace: {
        include: {
          _count: { select: { members: true, projects: true, docs: true } },
        },
      },
    },
    orderBy: { joinedAt: 'asc' },
  });

  res.json(
    memberships.map((m) => ({
      id: m.workspace.id,
      name: m.workspace.name,
      slug: m.workspace.slug,
      icon: m.workspace.icon,
      description: m.workspace.description,
      role: m.role,
      memberCount: m.workspace._count.members,
      projectCount: m.workspace._count.projects,
      docCount: m.workspace._count.docs,
      createdAt: m.workspace.createdAt.toISOString(),
      updatedAt: m.workspace.updatedAt.toISOString(),
    })),
  );
});

// Create new workspace
workspacesRouter.post('/', async (req: AuthedRequest, res) => {
  const body = createWorkspaceSchema.parse(req.body);
  const workspace = await prisma.workspace.create({
    data: {
      name: body.name,
      slug: slugify(body.name),
      icon: body.icon || '⚡',
      description: body.description ?? null,
      members: { create: [{ userId: req.user!.id, role: 'OWNER' }] },
      labels: {
        create: [
          { name: 'Feature', color: '#E8B07C' },
          { name: 'Bug', color: '#E5484D' },
          { name: 'UI/UX', color: '#D5EFF4' },
          { name: 'Docs', color: '#F2E3BC' },
        ],
      },
    },
    include: { _count: { select: { members: true, projects: true, docs: true } } },
  });

  await recordActivity({
    workspaceId: workspace.id,
    actorId: req.user!.id,
    entityType: 'workspace',
    entityId: workspace.id,
    action: 'created',
    payload: { name: workspace.name },
  });

  res.status(201).json({
    id: workspace.id,
    name: workspace.name,
    slug: workspace.slug,
    icon: workspace.icon,
    description: workspace.description,
    role: 'OWNER',
    memberCount: workspace._count.members,
    projectCount: workspace._count.projects,
    docCount: workspace._count.docs,
    createdAt: workspace.createdAt.toISOString(),
    updatedAt: workspace.updatedAt.toISOString(),
  });
});

// Update workspace metadata (OWNER only)
workspacesRouter.patch('/:workspaceId', requireWorkspace('OWNER'), async (req: AuthedRequest, res) => {
  const body = updateWorkspaceSchema.parse(req.body);
  const updated = await prisma.workspace.update({
    where: { id: req.workspaceId! },
    data: {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.icon !== undefined ? { icon: body.icon } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
    },
    include: { _count: { select: { members: true, projects: true, docs: true } } },
  });

  await recordActivity({
    workspaceId: updated.id,
    actorId: req.user!.id,
    entityType: 'workspace',
    entityId: updated.id,
    action: 'updated',
    payload: { name: updated.name },
  });

  res.json({
    id: updated.id,
    name: updated.name,
    slug: updated.slug,
    icon: updated.icon,
    description: updated.description,
    role: req.workspaceRole,
    memberCount: updated._count.members,
    projectCount: updated._count.projects,
    docCount: updated._count.docs,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  });
});

// List workspace members
workspacesRouter.get('/:workspaceId/members', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId: req.workspaceId! },
    include: { user: true },
    orderBy: { joinedAt: 'asc' },
  });

  res.json(
    members.map((m) => ({
      workspaceId: m.workspaceId,
      userId: m.userId,
      role: m.role,
      joinedAt: m.joinedAt.toISOString(),
      user: toPublicUser(m.user),
    })),
  );
});

// Invite member by email (OWNER only)
workspacesRouter.post('/:workspaceId/members', requireWorkspace('OWNER'), async (req: AuthedRequest, res) => {
  const body = inviteMemberSchema.parse(req.body);
  const targetUser = await prisma.user.findUnique({ where: { email: body.email } });
  if (!targetUser) {
    res.status(404).json({ error: 'Không tìm thấy tài khoản với email này (người dùng cần đăng ký trước)' });
    return;
  }

  const existing = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId: req.workspaceId!, userId: targetUser.id } },
  });
  if (existing) {
    res.status(409).json({ error: 'Thành viên này đã có trong workspace' });
    return;
  }

  const ws = await prisma.workspace.findUnique({ where: { id: req.workspaceId! } });
  const created = await prisma.workspaceMember.create({
    data: {
      workspaceId: req.workspaceId!,
      userId: targetUser.id,
      role: body.role,
    },
    include: { user: true },
  });

  await recordActivity({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    entityType: 'workspace',
    entityId: req.workspaceId!,
    action: 'invited',
    payload: { memberName: targetUser.name, email: targetUser.email, role: body.role },
  });

  await prisma.notification.create({
    data: {
      workspaceId: req.workspaceId!,
      recipientId: targetUser.id,
      actorId: req.user!.id,
      type: 'INVITE',
      title: `${req.user!.name} đã mời bạn vào workspace "${ws?.name ?? 'Evolve'}"`,
      body: `Vai trò: ${body.role}`,
      entityType: 'workspace',
      entityId: req.workspaceId!,
    },
  });

  res.status(201).json({
    workspaceId: created.workspaceId,
    userId: created.userId,
    role: created.role,
    joinedAt: created.joinedAt.toISOString(),
    user: toPublicUser(created.user),
  });
});

// Update member role (OWNER only)
workspacesRouter.patch('/:workspaceId/members/:userId', requireWorkspace('OWNER'), async (req: AuthedRequest, res) => {
  const body = updateMemberRoleSchema.parse(req.body);
  const targetUserId = String(req.params.userId);

  const existing = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId: req.workspaceId!, userId: targetUserId } },
    include: { user: true },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy thành viên' });
    return;
  }

  if (existing.role === 'OWNER' && body.role !== 'OWNER') {
    const ownerCount = await prisma.workspaceMember.count({
      where: { workspaceId: req.workspaceId!, role: 'OWNER' },
    });
    if (ownerCount <= 1) {
      res.status(400).json({ error: 'Workspace phải có ít nhất 1 OWNER' });
      return;
    }
  }

  const updated = await prisma.workspaceMember.update({
    where: { workspaceId_userId: { workspaceId: req.workspaceId!, userId: targetUserId } },
    data: { role: body.role },
    include: { user: true },
  });

  await recordActivity({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    entityType: 'workspace',
    entityId: req.workspaceId!,
    action: 'role_changed',
    payload: { memberName: existing.user.name, from: existing.role, to: body.role },
  });

  res.json({
    workspaceId: updated.workspaceId,
    userId: updated.userId,
    role: updated.role,
    joinedAt: updated.joinedAt.toISOString(),
    user: toPublicUser(updated.user),
  });
});

// Remove member (OWNER only, or self leave)
workspacesRouter.delete('/:workspaceId/members/:userId', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const targetUserId = String(req.params.userId);
  if (targetUserId !== req.user!.id && req.workspaceRole !== 'OWNER') {
    res.status(403).json({ error: 'Chỉ OWNER mới có quyền xóa thành viên khác' });
    return;
  }

  const existing = await prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId: req.workspaceId!, userId: targetUserId } },
    include: { user: true },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy thành viên' });
    return;
  }

  if (existing.role === 'OWNER') {
    const ownerCount = await prisma.workspaceMember.count({
      where: { workspaceId: req.workspaceId!, role: 'OWNER' },
    });
    if (ownerCount <= 1) {
      res.status(400).json({ error: 'Không thể xóa OWNER cuối cùng của workspace' });
      return;
    }
  }

  await prisma.workspaceMember.delete({
    where: { workspaceId_userId: { workspaceId: req.workspaceId!, userId: targetUserId } },
  });

  await recordActivity({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    entityType: 'workspace',
    entityId: req.workspaceId!,
    action: 'removed',
    payload: { memberName: existing.user.name },
  });

  res.status(204).send();
});

// Workspace recent activities
workspacesRouter.get('/:workspaceId/activity', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const limit = Math.min(Number(req.query.limit) || 30, 100);
  const rows = await prisma.activity.findMany({
    where: { workspaceId: req.workspaceId! },
    include: { actor: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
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

// Workspace overview analytics
workspacesRouter.get('/:workspaceId/analytics', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const workspaceId = req.workspaceId!;
  const [projects, issues, docsCount, members] = await Promise.all([
    prisma.project.findMany({ where: { workspaceId }, include: { _count: { select: { issues: true, docs: true } } } }),
    prisma.issue.findMany({
      where: { project: { workspaceId } },
      select: { id: true, status: true, priority: true, dueDate: true, assigneeId: true, projectId: true },
    }),
    prisma.docPage.count({ where: { workspaceId } }),
    prisma.workspaceMember.findMany({ where: { workspaceId }, include: { user: true } }),
  ]);

  const now = new Date();
  const byStatus: Record<string, number> = { BACKLOG: 0, TODO: 0, IN_PROGRESS: 0, DONE: 0, CANCELED: 0 };
  const byPriority: Record<string, number> = { URGENT: 0, HIGH: 0, MEDIUM: 0, LOW: 0, NO_PRIORITY: 0 };
  let overdueCount = 0;

  for (const iss of issues) {
    byStatus[iss.status] = (byStatus[iss.status] ?? 0) + 1;
    byPriority[iss.priority] = (byPriority[iss.priority] ?? 0) + 1;
    if (iss.dueDate && iss.dueDate < now && iss.status !== 'DONE' && iss.status !== 'CANCELED') {
      overdueCount++;
    }
  }

  const byAssignee = members.map((m) => {
    const mine = issues.filter((i) => i.assigneeId === m.userId);
    const done = mine.filter((i) => i.status === 'DONE').length;
    return {
      user: toPublicUser(m.user),
      role: m.role,
      total: mine.length,
      done,
    };
  });

  const projectProgress = projects.map((p) => {
    const pIssues = issues.filter((i) => i.projectId === p.id);
    const done = pIssues.filter((i) => i.status === 'DONE').length;
    return {
      id: p.id,
      key: p.key,
      name: p.name,
      icon: p.icon,
      color: p.color,
      totalIssues: pIssues.length,
      doneIssues: done,
      docCount: p._count.docs,
    };
  });

  res.json({
    totalIssues: issues.length,
    doneIssues: byStatus.DONE,
    inProgressIssues: byStatus.IN_PROGRESS,
    overdueIssues: overdueCount,
    totalDocs: docsCount,
    totalProjects: projects.length,
    totalMembers: members.length,
    byStatus,
    byPriority,
    byAssignee,
    projectProgress,
  });
});

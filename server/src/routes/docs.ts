import { Router } from 'express';
import { recordActivity } from '../lib/activity';
import { toPublicUser } from '../lib/auth';
import { prisma } from '../lib/prisma';
import { createDocSchema, updateDocSchema } from '../lib/validation';
import { type AuthedRequest, requireAuth } from '../middleware/auth';
import { requireWorkspace } from '../middleware/workspace';

export const docsRouter = Router();

docsRouter.use(requireAuth);

const DOC_INCLUDE = {
  author: true,
  project: { select: { id: true, key: true, name: true, icon: true, color: true } },
  issueLinks: {
    include: {
      issue: {
        select: { id: true, identifier: true, title: true, status: true, priority: true },
      },
    },
  },
  _count: { select: { comments: true, children: true } },
} as const;

function serializeDoc(doc: {
  id: string;
  workspaceId: string;
  projectId: string | null;
  parentId: string | null;
  authorId: string;
  title: string;
  icon: string;
  coverColor: string | null;
  content: string;
  position: number;
  createdAt: Date;
  updatedAt: Date;
  author: { id: string; name: string; email: string; avatarColor: string; avatarUrl: string | null };
  project: { id: string; key: string; name: string; icon: string; color: string } | null;
  issueLinks: { issue: { id: string; identifier: string; title: string; status: string; priority: string } }[];
  _count: { comments: number; children: number };
}) {
  return {
    id: doc.id,
    workspaceId: doc.workspaceId,
    projectId: doc.projectId,
    parentId: doc.parentId,
    authorId: doc.authorId,
    title: doc.title,
    icon: doc.icon,
    coverColor: doc.coverColor,
    content: doc.content,
    position: doc.position,
    author: toPublicUser(doc.author),
    project: doc.project,
    linkedIssues: doc.issueLinks.map((l) => l.issue),
    commentCount: doc._count.comments,
    childCount: doc._count.children,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

// List all docs in workspace (flat list; client builds hierarchy tree)
docsRouter.get('/', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const { projectId, q } = req.query;
  const where: Record<string, unknown> = { workspaceId: req.workspaceId! };
  if (typeof projectId === 'string' && projectId) where.projectId = projectId;

  let docs = await prisma.docPage.findMany({
    where,
    include: DOC_INCLUDE,
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
  });

  if (typeof q === 'string' && q.trim()) {
    const needle = q.trim().toLowerCase();
    docs = docs.filter((d) => d.title.toLowerCase().includes(needle) || d.content.toLowerCase().includes(needle));
  }

  res.json(docs.map(serializeDoc));
});

// Get single doc
docsRouter.get('/:id', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const doc = await prisma.docPage.findFirst({
    where: { id: String(req.params.id), workspaceId: req.workspaceId! },
    include: DOC_INCLUDE,
  });
  if (!doc) {
    res.status(404).json({ error: 'Không tìm thấy tài liệu' });
    return;
  }
  res.json(serializeDoc(doc));
});

// Create doc
docsRouter.post('/', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const body = createDocSchema.parse(req.body);

  if (body.projectId) {
    const proj = await prisma.project.findFirst({
      where: { id: body.projectId, workspaceId: req.workspaceId! },
    });
    if (!proj) {
      res.status(404).json({ error: 'Dự án không thuộc workspace hiện tại' });
      return;
    }
  }

  if (body.parentId) {
    const parent = await prisma.docPage.findFirst({
      where: { id: body.parentId, workspaceId: req.workspaceId! },
    });
    if (!parent) {
      res.status(404).json({ error: 'Trang cha không tồn tại trong workspace' });
      return;
    }
  }

  const siblingCount = await prisma.docPage.count({
    where: { workspaceId: req.workspaceId!, parentId: body.parentId ?? null },
  });

  const created = await prisma.docPage.create({
    data: {
      workspaceId: req.workspaceId!,
      projectId: body.projectId ?? null,
      parentId: body.parentId ?? null,
      authorId: req.user!.id,
      title: body.title,
      icon: body.icon || '📄',
      coverColor: body.coverColor ?? null,
      content:
        body.content ||
        JSON.stringify({
          type: 'doc',
          content: [{ type: 'paragraph' }],
        }),
      position: siblingCount,
    },
    include: DOC_INCLUDE,
  });

  await recordActivity({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    entityType: 'doc',
    entityId: created.id,
    action: 'created',
    payload: { title: created.title },
  });

  res.status(201).json(serializeDoc(created));
});

// Update doc
docsRouter.patch('/:id', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const body = updateDocSchema.parse(req.body);
  const existing = await prisma.docPage.findFirst({
    where: { id: String(req.params.id), workspaceId: req.workspaceId! },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy tài liệu' });
    return;
  }

  // Prevent circular parent reference
  if (body.parentId && body.parentId === existing.id) {
    res.status(400).json({ error: 'Không thể chọn chính tài liệu này làm trang cha' });
    return;
  }

  const updated = await prisma.docPage.update({
    where: { id: existing.id },
    data: {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.icon !== undefined ? { icon: body.icon } : {}),
      ...(body.coverColor !== undefined ? { coverColor: body.coverColor } : {}),
      ...(body.projectId !== undefined ? { projectId: body.projectId } : {}),
      ...(body.parentId !== undefined ? { parentId: body.parentId } : {}),
      ...(body.content !== undefined ? { content: body.content } : {}),
      ...(body.position !== undefined ? { position: body.position } : {}),
    },
    include: DOC_INCLUDE,
  });

  if (body.title !== undefined && body.title !== existing.title) {
    await recordActivity({
      workspaceId: req.workspaceId!,
      actorId: req.user!.id,
      entityType: 'doc',
      entityId: updated.id,
      action: 'updated',
      payload: { title: updated.title },
    });
  }

  res.json(serializeDoc(updated));
});

// Link an issue to a doc
docsRouter.post('/:id/links', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const docId = String(req.params.id);
  const issueId = typeof req.body?.issueId === 'string' ? req.body.issueId : '';
  if (!issueId) {
    res.status(400).json({ error: 'Thiếu issueId' });
    return;
  }

  const [doc, issue] = await Promise.all([
    prisma.docPage.findFirst({ where: { id: docId, workspaceId: req.workspaceId! } }),
    prisma.issue.findFirst({ where: { id: issueId, project: { workspaceId: req.workspaceId! } } }),
  ]);

  if (!doc || !issue) {
    res.status(404).json({ error: 'Không tìm thấy tài liệu hoặc công việc' });
    return;
  }

  await prisma.docIssueLink.upsert({
    where: { docId_issueId: { docId: doc.id, issueId: issue.id } },
    create: { docId: doc.id, issueId: issue.id },
    update: {},
  });

  const refreshed = await prisma.docPage.findUnique({ where: { id: doc.id }, include: DOC_INCLUDE });
  res.json(serializeDoc(refreshed!));
});

// Unlink an issue from a doc
docsRouter.delete('/:id/links/:issueId', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const doc = await prisma.docPage.findFirst({
    where: { id: String(req.params.id), workspaceId: req.workspaceId! },
  });
  if (!doc) {
    res.status(404).json({ error: 'Không tìm thấy tài liệu' });
    return;
  }

  await prisma.docIssueLink.deleteMany({
    where: { docId: doc.id, issueId: String(req.params.issueId) },
  });

  res.status(204).send();
});

// Delete doc (reparent children to deleted doc's parent so nothing gets orphaned)
docsRouter.delete('/:id', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const existing = await prisma.docPage.findFirst({
    where: { id: String(req.params.id), workspaceId: req.workspaceId! },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy tài liệu' });
    return;
  }

  await prisma.docPage.updateMany({
    where: { parentId: existing.id },
    data: { parentId: existing.parentId },
  });
  await prisma.docPage.delete({ where: { id: existing.id } });

  await recordActivity({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    entityType: 'doc',
    entityId: existing.id,
    action: 'deleted',
    payload: { title: existing.title },
  });

  res.status(204).send();
});

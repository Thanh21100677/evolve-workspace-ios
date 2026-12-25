import { Router } from 'express';
import { recordActivity, safeJsonParse } from '../lib/activity';
import { toPublicUser } from '../lib/auth';
import { resolveMentionsAndNotify } from '../lib/mentions';
import { prisma } from '../lib/prisma';
import { createCommentSchema, updateCommentSchema } from '../lib/validation';
import { type AuthedRequest, requireAuth } from '../middleware/auth';
import { requireWorkspace } from '../middleware/workspace';

export const commentsRouter = Router();

commentsRouter.use(requireAuth);

function serializeComment(c: {
  id: string;
  issueId: string | null;
  docId: string | null;
  authorId: string;
  body: string;
  mentions: string;
  createdAt: Date;
  updatedAt: Date;
  author: { id: string; name: string; email: string; avatarColor: string; avatarUrl: string | null };
}) {
  return {
    id: c.id,
    issueId: c.issueId,
    docId: c.docId,
    authorId: c.authorId,
    body: c.body,
    mentions: safeJsonParse<string[]>(c.mentions, []),
    author: toPublicUser(c.author),
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

// List comments for an issue or doc
commentsRouter.get('/', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const issueId = typeof req.query.issueId === 'string' ? req.query.issueId : undefined;
  const docId = typeof req.query.docId === 'string' ? req.query.docId : undefined;

  if (!issueId && !docId) {
    res.status(400).json({ error: 'Cần truyền issueId hoặc docId' });
    return;
  }

  if (issueId) {
    const issue = await prisma.issue.findFirst({
      where: { id: issueId, project: { workspaceId: req.workspaceId! } },
      select: { id: true },
    });
    if (!issue) {
      res.status(404).json({ error: 'Không tìm thấy công việc' });
      return;
    }
  } else if (docId) {
    const doc = await prisma.docPage.findFirst({
      where: { id: docId, workspaceId: req.workspaceId! },
      select: { id: true },
    });
    if (!doc) {
      res.status(404).json({ error: 'Không tìm thấy tài liệu' });
      return;
    }
  }

  const comments = await prisma.comment.findMany({
    where: issueId ? { issueId } : { docId },
    include: { author: true },
    orderBy: { createdAt: 'asc' },
  });

  res.json(comments.map(serializeComment));
});

// Create comment (even VIEWER can participate in discussions or MEMBER? Let's allow VIEWER to comment OR keep MEMBER? Wait: teacher/viewer commenting on project is realistic & helpful; let's allow all workspace members to comment, while mutating issues/docs requires MEMBER!)
commentsRouter.post('/', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const body = createCommentSchema.parse(req.body);

  if ((!body.issueId && !body.docId) || (body.issueId && body.docId)) {
    res.status(400).json({ error: 'Bình luận phải gắn với đúng 1 issueId hoặc 1 docId' });
    return;
  }

  let entityType: 'issue' | 'doc' = 'issue';
  let entityId = '';
  let entityLabel = '';
  let extraNotifyUserIds: (string | null | undefined)[] = [];

  if (body.issueId) {
    const issue = await prisma.issue.findFirst({
      where: { id: body.issueId, project: { workspaceId: req.workspaceId! } },
    });
    if (!issue) {
      res.status(404).json({ error: 'Không tìm thấy công việc' });
      return;
    }
    entityType = 'issue';
    entityId = issue.id;
    entityLabel = issue.identifier;
    extraNotifyUserIds = [issue.assigneeId, issue.creatorId];
  } else if (body.docId) {
    const doc = await prisma.docPage.findFirst({
      where: { id: body.docId, workspaceId: req.workspaceId! },
    });
    if (!doc) {
      res.status(404).json({ error: 'Không tìm thấy tài liệu' });
      return;
    }
    entityType = 'doc';
    entityId = doc.id;
    entityLabel = `"${doc.title}"`;
    extraNotifyUserIds = [doc.authorId];
  }

  const mentionedIds = await resolveMentionsAndNotify({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    actorName: req.user!.name,
    body: body.body,
    explicitMentionIds: body.mentionIds,
    entityType,
    entityId,
    entityLabel,
    extraNotifyUserIds,
  });

  const comment = await prisma.comment.create({
    data: {
      issueId: body.issueId ?? null,
      docId: body.docId ?? null,
      authorId: req.user!.id,
      body: body.body,
      mentions: JSON.stringify(mentionedIds),
    },
    include: { author: true },
  });

  await recordActivity({
    workspaceId: req.workspaceId!,
    actorId: req.user!.id,
    entityType,
    entityId,
    action: 'commented',
    payload: { label: entityLabel, preview: body.body.slice(0, 80) },
  });

  res.status(201).json(serializeComment(comment));
});

// Edit own comment
commentsRouter.patch('/:id', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const body = updateCommentSchema.parse(req.body);
  const existing = await prisma.comment.findUnique({
    where: { id: String(req.params.id) },
    include: { author: true },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy bình luận' });
    return;
  }
  if (existing.authorId !== req.user!.id) {
    res.status(403).json({ error: 'Bạn chỉ có thể sửa bình luận của chính mình' });
    return;
  }

  const updated = await prisma.comment.update({
    where: { id: existing.id },
    data: {
      body: body.body,
      ...(body.mentionIds ? { mentions: JSON.stringify(body.mentionIds) } : {}),
    },
    include: { author: true },
  });

  res.json(serializeComment(updated));
});

// Delete own comment or OWNER delete any
commentsRouter.delete('/:id', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const existing = await prisma.comment.findUnique({ where: { id: String(req.params.id) } });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy bình luận' });
    return;
  }
  if (existing.authorId !== req.user!.id && req.workspaceRole !== 'OWNER') {
    res.status(403).json({ error: 'Bạn không có quyền xóa bình luận này' });
    return;
  }

  await prisma.comment.delete({ where: { id: existing.id } });
  res.status(204).send();
});

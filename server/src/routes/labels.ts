import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { createLabelSchema } from '../lib/validation';
import { type AuthedRequest, requireAuth } from '../middleware/auth';
import { requireWorkspace } from '../middleware/workspace';

export const labelsRouter = Router();

labelsRouter.use(requireAuth);

labelsRouter.get('/', requireWorkspace('VIEWER'), async (req: AuthedRequest, res) => {
  const labels = await prisma.label.findMany({
    where: { workspaceId: req.workspaceId! },
    orderBy: { name: 'asc' },
  });
  res.json(labels);
});

labelsRouter.post('/', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const body = createLabelSchema.parse(req.body);
  const label = await prisma.label.create({
    data: {
      workspaceId: req.workspaceId!,
      name: body.name,
      color: body.color,
    },
  });
  res.status(201).json(label);
});

labelsRouter.delete('/:id', requireWorkspace('MEMBER'), async (req: AuthedRequest, res) => {
  const existing = await prisma.label.findFirst({
    where: { id: String(req.params.id), workspaceId: req.workspaceId! },
  });
  if (!existing) {
    res.status(404).json({ error: 'Không tìm thấy nhãn' });
    return;
  }
  await prisma.label.delete({ where: { id: existing.id } });
  res.status(204).send();
});

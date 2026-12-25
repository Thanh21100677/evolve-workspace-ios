import { Router } from 'express';
import { hashPassword, signToken, toPublicUser, verifyPassword } from '../lib/auth';
import { prisma } from '../lib/prisma';
import { loginSchema, registerSchema } from '../lib/validation';
import { type AuthedRequest, requireAuth } from '../middleware/auth';

export const authRouter = Router();

const AVATAR_COLORS = ['#E8B07C', '#7CC6E8', '#9CE8A6', '#D6A4E8', '#F2E3BC', '#F48FB1'];

function slugify(input: string): string {
  const base = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28);
  return `${base || 'ws'}-${Math.random().toString(36).slice(2, 6)}`;
}

authRouter.post('/register', async (req, res) => {
  const body = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: body.email } });
  if (existing) {
    res.status(409).json({ error: 'Email này đã được đăng ký' });
    return;
  }

  const passwordHash = await hashPassword(body.password);
  const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

  const user = await prisma.user.create({
    data: {
      name: body.name,
      email: body.email,
      passwordHash,
      avatarColor,
    },
  });

  // Create default personal workspace with starter project & doc
  const workspace = await prisma.workspace.create({
    data: {
      name: `Workspace của ${user.name}`,
      slug: slugify(user.name),
      icon: '⚡',
      members: { create: [{ userId: user.id, role: 'OWNER' }] },
      labels: {
        create: [
          { name: 'Feature', color: '#E8B07C' },
          { name: 'Bug', color: '#E5484D' },
          { name: 'Docs', color: '#7CC6E8' },
        ],
      },
      projects: {
        create: [
          {
            name: 'Dự án đầu tiên',
            key: 'EVO',
            icon: '🚀',
            color: '#E8B07C',
            description: 'Không gian khởi đầu của bạn trên Evolve.',
          },
        ],
      },
    },
  });

  await prisma.docPage.create({
    data: {
      workspaceId: workspace.id,
      authorId: user.id,
      title: 'Bắt đầu với Evolve',
      icon: '📘',
      content: JSON.stringify({
        type: 'doc',
        content: [
          { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'Chào mừng đến với Evolve!' }] },
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Bạn có thể tạo công việc, kéo thả Kanban, lập lịch Gantt và viết tài liệu dạng block tại đây.' }],
          },
        ],
      }),
    },
  });

  const token = signToken({ sub: user.id, email: user.email });
  res.status(201).json({
    token,
    user: toPublicUser(user),
    defaultWorkspaceId: workspace.id,
  });
});

authRouter.post('/login', async (req, res) => {
  const body = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: body.email } });
  if (!user) {
    res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
    return;
  }

  const ok = await verifyPassword(body.password, user.passwordHash);
  if (!ok) {
    res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
    return;
  }

  const token = signToken({ sub: user.id, email: user.email });
  res.json({ token, user: toPublicUser(user) });
});

authRouter.get('/me', requireAuth, async (req: AuthedRequest, res) => {
  res.json({ user: req.user });
});

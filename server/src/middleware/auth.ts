import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../lib/auth';
import { prisma } from '../lib/prisma';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  avatarUrl: string | null;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
  workspaceId?: string;
  workspaceRole?: 'OWNER' | 'MEMBER' | 'VIEWER';
}

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Vui lòng đăng nhập' });
    return;
  }

  try {
    const token = header.slice(7);
    const payload = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, avatarColor: true, avatarUrl: true },
    });
    if (!user) {
      res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ' });
      return;
    }
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Token hết hạn hoặc không hợp lệ' });
  }
}

import type { NextFunction, Response } from 'express';
import { prisma } from '../lib/prisma';
import type { AuthedRequest } from './auth';

const ROLE_WEIGHT: Record<'VIEWER' | 'MEMBER' | 'OWNER', number> = {
  VIEWER: 1,
  MEMBER: 2,
  OWNER: 3,
};

export function requireWorkspace(minRole: 'VIEWER' | 'MEMBER' | 'OWNER' = 'VIEWER') {
  return async (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Vui lòng đăng nhập' });
      return;
    }

    const headerWs = req.headers['x-workspace-id'];
    const queryWs = typeof req.query.workspaceId === 'string' ? req.query.workspaceId : undefined;
    const paramWs = typeof req.params.workspaceId === 'string' ? req.params.workspaceId : undefined;
    const workspaceId = paramWs || (typeof headerWs === 'string' ? headerWs : undefined) || queryWs;

    if (!workspaceId) {
      // Fall back to user's first workspace for convenience
      const first = await prisma.workspaceMember.findFirst({
        where: { userId: req.user.id },
        orderBy: { joinedAt: 'asc' },
      });
      if (!first) {
        res.status(400).json({ error: 'Chưa có workspace nào được chọn' });
        return;
      }
      const role = first.role as 'OWNER' | 'MEMBER' | 'VIEWER';
      if (ROLE_WEIGHT[role] < ROLE_WEIGHT[minRole]) {
        res.status(403).json({ error: 'Bạn không có quyền thực hiện thao tác này (yêu cầu quyền ' + minRole + ')' });
        return;
      }
      req.workspaceId = first.workspaceId;
      req.workspaceRole = role;
      next();
      return;
    }

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId: req.user.id,
        },
      },
    });

    if (!membership) {
      res.status(403).json({ error: 'Bạn không phải thành viên của workspace này' });
      return;
    }

    const role = membership.role as 'OWNER' | 'MEMBER' | 'VIEWER';
    if (ROLE_WEIGHT[role] < ROLE_WEIGHT[minRole]) {
      res.status(403).json({ error: 'Tài khoản Viewer chỉ có quyền xem, không thể chỉnh sửa dữ liệu' });
      return;
    }

    req.workspaceId = workspaceId;
    req.workspaceRole = role;
    next();
  };
}

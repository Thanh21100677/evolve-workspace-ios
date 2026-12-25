import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: err.issues[0]?.message || 'Dữ liệu không hợp lệ',
      details: err.issues,
    });
    return;
  }

  if (typeof err === 'object' && err !== null && 'code' in err) {
    const prismaCode = (err as { code?: string }).code;
    if (prismaCode === 'P2002') {
      res.status(409).json({ error: 'Dữ liệu đã tồn tại (trùng khóa duy nhất)' });
      return;
    }
    if (prismaCode === 'P2025') {
      res.status(404).json({ error: 'Không tìm thấy bản ghi' });
      return;
    }
  }

  console.error('[API Error]', err);
  res.status(500).json({ error: 'Lỗi hệ thống nội bộ' });
}

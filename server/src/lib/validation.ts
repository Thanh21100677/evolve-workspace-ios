import { z } from 'zod';

export const STATUS_VALUES = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'DONE', 'CANCELED'] as const;
export const PRIORITY_VALUES = ['NO_PRIORITY', 'URGENT', 'HIGH', 'MEDIUM', 'LOW'] as const;
export const ROLE_VALUES = ['OWNER', 'MEMBER', 'VIEWER'] as const;
export const VIEW_TYPES = ['list', 'board', 'table', 'calendar', 'timeline'] as const;

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự').max(80),
  email: z.string().trim().email('Email không hợp lệ').toLowerCase(),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự').max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ').toLowerCase(),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2, 'Tên workspace tối thiểu 2 ký tự').max(80),
  icon: z.string().trim().min(1).max(8).optional(),
  description: z.string().trim().max(400).optional().nullable(),
});

export const updateWorkspaceSchema = createWorkspaceSchema.partial();

export const inviteMemberSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ').toLowerCase(),
  role: z.enum(ROLE_VALUES).default('MEMBER'),
});

export const updateMemberRoleSchema = z.object({
  role: z.enum(ROLE_VALUES),
});

export const createProjectSchema = z.object({
  name: z.string().trim().min(1, 'Tên dự án không được trống').max(100),
  key: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{2,8}$/, 'Mã dự án gồm 2-8 ký tự chữ hoa hoặc số'),
  description: z.string().trim().max(500).optional().nullable(),
  icon: z.string().trim().max(8).optional(),
  color: z.string().trim().max(32).optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const createIssueSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().trim().min(1, 'Tiêu đề không được trống').max(240),
  description: z.string().optional().nullable(),
  status: z.enum(STATUS_VALUES).optional(),
  priority: z.enum(PRIORITY_VALUES).optional(),
  assigneeId: z.string().optional().nullable(),
  labelIds: z.array(z.string()).optional(),
  startDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional().nullable(),
  dueDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional().nullable(),
});

export const updateIssueSchema = z.object({
  projectId: z.string().min(1).optional(),
  title: z.string().trim().min(1).max(240).optional(),
  description: z.string().optional().nullable(),
  status: z.enum(STATUS_VALUES).optional(),
  priority: z.enum(PRIORITY_VALUES).optional(),
  assigneeId: z.string().optional().nullable(),
  labelIds: z.array(z.string()).optional(),
  startDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional().nullable(),
  dueDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional().nullable(),
});

export const moveIssueSchema = z.object({
  status: z.enum(STATUS_VALUES),
  afterId: z.string().optional().nullable(),
  beforeId: z.string().optional().nullable(),
});

export const createLabelSchema = z.object({
  name: z.string().trim().min(1).max(40),
  color: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/, 'Màu phải ở dạng hex #RRGGBB'),
});

export const createDocSchema = z.object({
  title: z.string().trim().min(1, 'Tiêu đề tài liệu không được trống').max(200),
  icon: z.string().trim().max(8).optional(),
  coverColor: z.string().trim().max(200).optional().nullable(),
  projectId: z.string().optional().nullable(),
  parentId: z.string().optional().nullable(),
  content: z.string().optional(),
});

export const updateDocSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  icon: z.string().trim().max(8).optional(),
  coverColor: z.string().trim().max(200).optional().nullable(),
  projectId: z.string().optional().nullable(),
  parentId: z.string().optional().nullable(),
  content: z.string().optional(),
  position: z.number().int().min(0).optional(),
});

export const createCommentSchema = z.object({
  issueId: z.string().optional(),
  docId: z.string().optional(),
  body: z.string().trim().min(1, 'Nội dung bình luận không được trống').max(5000),
  mentionIds: z.array(z.string()).optional(),
});

export const updateCommentSchema = z.object({
  body: z.string().trim().min(1).max(5000),
  mentionIds: z.array(z.string()).optional(),
});

export const createSavedViewSchema = z.object({
  name: z.string().trim().min(1, 'Tên view không được trống').max(80),
  type: z.enum(VIEW_TYPES),
  projectId: z.string().optional().nullable(),
  config: z.record(z.any()).default({}),
});

export const updateSavedViewSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  type: z.enum(VIEW_TYPES).optional(),
  config: z.record(z.any()).optional(),
});

export function parseDateInput(value: string | null | undefined): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T09:00:00.000Z`);
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

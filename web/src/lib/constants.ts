import type { Priority, Status, ViewType, WorkspaceRole } from '@/types';

export const STATUSES: { id: Status; name: string; color: string; bg: string }[] = [
  { id: 'BACKLOG', name: 'Backlog', color: '#94A3B8', bg: 'rgba(148,163,184,0.14)' },
  { id: 'TODO', name: 'Cần làm', color: '#7CC6E8', bg: 'rgba(124,198,232,0.16)' },
  { id: 'IN_PROGRESS', name: 'Đang làm', color: '#E8B07C', bg: 'rgba(232,176,124,0.18)' },
  { id: 'DONE', name: 'Hoàn thành', color: '#34D399', bg: 'rgba(52,211,153,0.16)' },
  { id: 'CANCELED', name: 'Đã hủy', color: '#F87171', bg: 'rgba(248,113,113,0.15)' },
];

export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.id, s])) as Record<
  Status,
  (typeof STATUSES)[number]
>;

export const PRIORITIES: { id: Priority; name: string; color: string; order: number }[] = [
  { id: 'URGENT', name: 'Khẩn cấp', color: '#EF4444', order: 0 },
  { id: 'HIGH', name: 'Cao', color: '#F59E0B', order: 1 },
  { id: 'MEDIUM', name: 'Trung bình', color: '#7CC6E8', order: 2 },
  { id: 'LOW', name: 'Thấp', color: '#94A3B8', order: 3 },
  { id: 'NO_PRIORITY', name: 'Không ưu tiên', color: '#64748B', order: 4 },
];

export const PRIORITY_MAP = Object.fromEntries(PRIORITIES.map((p) => [p.id, p])) as Record<
  Priority,
  (typeof PRIORITIES)[number]
>;

export const ROLES: { id: WorkspaceRole; label: string; desc: string; color: string }[] = [
  { id: 'OWNER', label: 'Owner', desc: 'Toàn quyền quản trị workspace & thành viên', color: '#E8B07C' },
  { id: 'MEMBER', label: 'Member', desc: 'Tạo, sửa, xóa dự án, công việc và tài liệu', color: '#7CC6E8' },
  { id: 'VIEWER', label: 'Viewer', desc: 'Chỉ xem nội dung và tham gia bình luận', color: '#94A3B8' },
];

export const VIEW_TABS: { id: ViewType; label: string }[] = [
  { id: 'list', label: 'List' },
  { id: 'board', label: 'Board' },
  { id: 'table', label: 'Table' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'timeline', label: 'Timeline' },
];

export const PROJECT_COLORS = ['#E8B07C', '#7CC6E8', '#9CE8A6', '#D6A4E8', '#F2E3BC', '#F472B6', '#60A5FA'];

export const DOC_COVERS = [
  'linear-gradient(120deg, #1d2d44, #3e6c76)',
  'linear-gradient(120deg, #1f2438, #4b3d5c)',
  'linear-gradient(120deg, #2b2118, #704926)',
  'linear-gradient(120deg, #122922, #1f5c4a)',
  'linear-gradient(120deg, #2b1824, #662847)',
];

export const EMOJI_PRESETS = ['🚀', '📱', '📚', '⚡', '📘', '🏗️', '🎬', '🗓️', '📝', '✨', '🎯', '🔥', '💡', '🧪'];

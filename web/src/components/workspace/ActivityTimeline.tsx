import { Activity as ActivityIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { UserAvatar } from '@/components/common/Badges';
import { STATUS_MAP } from '@/lib/constants';
import { formatRelativeTime } from '@/lib/date';
import type { ActivityItem, Status } from '@/types';

function formatActivityMessage(item: ActivityItem): string {
  const p = item.payload || {};
  const idLabel = typeof p.identifier === 'string' ? p.identifier : '';
  const title = typeof p.title === 'string' ? p.title : typeof p.name === 'string' ? p.name : '';

  if (item.action === 'invited') {
    return `đã mời ${p.memberName || p.email} vào workspace (${p.role})`;
  }
  if (item.action === 'role_changed') {
    return `đã đổi quyền của ${p.memberName} từ ${p.from} sang ${p.to}`;
  }
  if (item.action === 'moved') {
    const fromName = STATUS_MAP[p.from as Status]?.name ?? String(p.from ?? '');
    const toName = STATUS_MAP[p.to as Status]?.name ?? String(p.to ?? '');
    return `đã chuyển ${idLabel} từ ${fromName} → ${toName}`;
  }
  if (item.action === 'commented') {
    return `đã bình luận trong ${p.label || idLabel || title}`;
  }
  if (item.action === 'created') {
    if (item.entityType === 'doc') return `đã tạo tài liệu "${title}"`;
    if (item.entityType === 'project') return `đã tạo dự án ${p.key || ''} "${title}"`;
    if (item.entityType === 'workspace') return `đã tạo workspace "${title}"`;
    return `đã tạo ${idLabel} "${title}"`;
  }
  if (item.action === 'updated') {
    if (item.entityType === 'doc') return `đã cập nhật tài liệu "${title}"`;
    if (p.field === 'status') {
      const fromName = STATUS_MAP[p.from as Status]?.name ?? String(p.from ?? '');
      const toName = STATUS_MAP[p.to as Status]?.name ?? String(p.to ?? '');
      return `đổi trạng thái ${idLabel}: ${fromName} → ${toName}`;
    }
    if (p.field) return `đã cập nhật ${String(p.field)} của ${idLabel}`;
    return `đã cập nhật ${idLabel || title}`;
  }
  if (item.action === 'deleted') {
    return `đã xóa ${idLabel || title}`;
  }
  return `${item.action} ${idLabel || title}`;
}

export function ActivityTimeline({ items, compact = false }: { items: ActivityItem[]; compact?: boolean }) {
  if (items.length === 0) {
    return (
      <div className="flex items-center gap-2 py-4 text-xs text-slate-500">
        <ActivityIcon className="h-4 w-4" /> Chưa có lịch sử hoạt động nào.
      </div>
    );
  }

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
      {items.map((item) => {
        const href =
          item.entityType === 'issue' && item.action !== 'deleted'
            ? `/issues/${item.entityId}`
            : item.entityType === 'doc' && item.action !== 'deleted'
              ? `/docs/${item.entityId}`
              : null;

        return (
          <div key={item.id} className="flex items-start gap-2.5 text-xs">
            <UserAvatar user={item.actor} size="xs" />
            <div className="min-w-0 flex-1 leading-relaxed text-slate-300">
              <span className="font-semibold text-white">{item.actor.name}</span>{' '}
              {href ? (
                <Link to={href} className="hover:text-[#E8B07C] hover:underline">
                  {formatActivityMessage(item)}
                </Link>
              ) : (
                <span>{formatActivityMessage(item)}</span>
              )}
              <div className="text-[10px] text-slate-500">{formatRelativeTime(item.createdAt)}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

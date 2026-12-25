import { AlertCircle, ArrowDown, ArrowUp, CheckCircle2, Circle, CircleDashed, Clock, Minus, XCircle } from 'lucide-react';
import { PRIORITY_MAP, STATUS_MAP } from '@/lib/constants';
import type { Priority, Status, User } from '@/types';

export function StatusIcon({ status, className = 'w-4 h-4' }: { status: Status; className?: string }) {
  const color = STATUS_MAP[status]?.color ?? '#94A3B8';
  switch (status) {
    case 'BACKLOG':
      return <CircleDashed className={className} style={{ color }} />;
    case 'TODO':
      return <Circle className={className} style={{ color }} />;
    case 'IN_PROGRESS':
      return <Clock className={className} style={{ color }} />;
    case 'DONE':
      return <CheckCircle2 className={className} style={{ color }} />;
    case 'CANCELED':
      return <XCircle className={className} style={{ color }} />;
  }
}

export function StatusBadge({ status }: { status: Status }) {
  const info = STATUS_MAP[status] ?? STATUS_MAP.TODO;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
      style={{ backgroundColor: info.bg, color: info.color }}
    >
      <StatusIcon status={status} className="w-3.5 h-3.5" />
      {info.name}
    </span>
  );
}

export function PriorityIcon({ priority, className = 'w-3.5 h-3.5' }: { priority: Priority; className?: string }) {
  const color = PRIORITY_MAP[priority]?.color ?? '#64748B';
  switch (priority) {
    case 'URGENT':
      return <AlertCircle className={className} style={{ color }} />;
    case 'HIGH':
      return <ArrowUp className={className} style={{ color }} />;
    case 'MEDIUM':
      return <Minus className={className} style={{ color }} />;
    case 'LOW':
      return <ArrowDown className={className} style={{ color }} />;
    default:
      return <Minus className={`${className} opacity-50`} style={{ color }} />;
  }
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const info = PRIORITY_MAP[priority] ?? PRIORITY_MAP.MEDIUM;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap"
      style={{ borderColor: `${info.color}40`, color: info.color, backgroundColor: `${info.color}14` }}
    >
      <PriorityIcon priority={priority} className="w-3 h-3" />
      {info.name}
    </span>
  );
}

export function UserAvatar({
  user,
  size = 'sm',
}: {
  user: Pick<User, 'name' | 'avatarColor'> | null | undefined;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}) {
  const dims =
    size === 'xs'
      ? 'w-5 h-5 text-[10px]'
      : size === 'sm'
        ? 'w-6 h-6 text-[11px]'
        : size === 'md'
          ? 'w-8 h-8 text-xs'
          : 'w-10 h-10 text-sm';

  if (!user) {
    return (
      <span
        className={`${dims} inline-flex items-center justify-center rounded-full border border-dashed border-white/20 text-slate-500 shrink-0`}
        title="Chưa giao"
      >
        ?
      </span>
    );
  }

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <span
      className={`${dims} inline-flex items-center justify-center rounded-full font-semibold text-[#0b101b] shrink-0 select-none`}
      style={{ backgroundColor: user.avatarColor || '#E8B07C' }}
      title={user.name}
    >
      {initials || 'U'}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const styles: Record<string, string> = {
    OWNER: 'bg-[#E8B07C]/15 text-[#E8B07C] border-[#E8B07C]/30',
    MEMBER: 'bg-[#7CC6E8]/15 text-[#7CC6E8] border-[#7CC6E8]/30',
    VIEWER: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${styles[role] ?? styles.MEMBER}`}
    >
      {role}
    </span>
  );
}

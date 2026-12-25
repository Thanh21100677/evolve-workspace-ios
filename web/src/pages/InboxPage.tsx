import { AtSign, Bell, CheckCheck, FileText, ListTodo, MessageSquare, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/common/Badges';
import { formatRelativeTime } from '@/lib/date';
import { useInboxStore } from '@/store/inboxStore';
import type { NotificationItem } from '@/types';

export function InboxPage() {
  const navigate = useNavigate();
  const { items, unreadCount, markRead, markAllRead } = useInboxStore();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const visible = filter === 'unread' ? items.filter((n) => !n.readAt) : items;

  const openNotification = async (n: NotificationItem) => {
    if (!n.readAt) {
      void markRead(n.id, true);
    }
    if (n.entityType === 'issue') navigate(`/issues/${n.entityId}`);
    else if (n.entityType === 'doc') navigate(`/docs/${n.entityId}`);
    else navigate('/settings');
  };

  const renderIcon = (type: string) => {
    switch (type) {
      case 'MENTION':
        return <AtSign className="h-4 w-4 text-[#E8B07C]" />;
      case 'ASSIGNED':
        return <ListTodo className="h-4 w-4 text-[#7CC6E8]" />;
      case 'INVITE':
        return <UserPlus className="h-4 w-4 text-emerald-400" />;
      default:
        return <MessageSquare className="h-4 w-4 text-[#F2E3BC]" />;
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Hộp thư thông báo (Inbox)</h1>
          <p className="text-xs text-slate-400">
            Tự động nhận tin khi có @mention, bình luận mới, được giao việc hoặc mời vào Workspace.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-white/10 bg-[#0b101b] p-1 text-xs">
            <button
              onClick={() => setFilter('all')}
              className={`rounded-lg px-3 py-1 font-medium ${
                filter === 'all' ? 'bg-[#E8B07C] text-[#0b101b]' : 'text-slate-400 hover:text-white'
              }`}
            >
              Tất cả ({items.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`rounded-lg px-3 py-1 font-medium ${
                filter === 'unread' ? 'bg-[#E8B07C] text-[#0b101b]' : 'text-slate-400 hover:text-white'
              }`}
            >
              Chưa đọc ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={async () => {
                await markAllRead();
                toast.success('Đã đánh dấu tất cả là đã đọc');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <CheckCheck className="h-3.5 w-3.5 text-[#E8B07C]" /> Đọc hết
            </button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 py-16 text-center">
          <Bell className="h-10 w-10 text-slate-600" />
          <p className="mt-3 text-sm text-slate-400">
            {filter === 'unread' ? 'Tuyệt vời! Bạn đã đọc hết tất cả thông báo.' : 'Chưa có thông báo nào.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/8 overflow-hidden rounded-2xl border border-white/10 bg-[#141b2b]">
          {visible.map((n) => {
            const unread = !n.readAt;
            return (
              <div
                key={n.id}
                className={`flex items-start gap-3 p-4 transition hover:bg-white/[0.03] ${
                  unread ? 'bg-[#E8B07C]/[0.05]' : ''
                }`}
              >
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0b101b] border border-white/10">
                  {renderIcon(n.type)}
                </div>

                <button onClick={() => void openNotification(n)} className="min-w-0 flex-1 text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    {unread && <span className="h-2 w-2 rounded-full bg-[#E8B07C]" />}
                    <span className={`text-sm ${unread ? 'font-bold text-white' : 'font-medium text-slate-300'}`}>
                      {n.title}
                    </span>
                    <span className="text-[11px] text-slate-500">{formatRelativeTime(n.createdAt)}</span>
                  </div>
                  {n.body && <p className="mt-1 line-clamp-2 text-xs text-slate-400">{n.body}</p>}
                  <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500">
                    {n.actor && (
                      <span className="inline-flex items-center gap-1">
                        <UserAvatar user={n.actor} size="xs" /> {n.actor.name}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[#7CC6E8]">
                      {n.entityType === 'doc' ? <FileText className="h-3 w-3" /> : <ListTodo className="h-3 w-3" />}
                      Mở {n.entityType === 'doc' ? 'Tài liệu' : n.entityType === 'issue' ? 'Công việc' : 'Workspace'}
                    </span>
                  </div>
                </button>

                <button
                  onClick={() => void markRead(n.id, unread)}
                  className="shrink-0 rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-slate-400 hover:bg-white/5 hover:text-white"
                >
                  {unread ? 'Đánh dấu đọc' : 'Chưa đọc'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

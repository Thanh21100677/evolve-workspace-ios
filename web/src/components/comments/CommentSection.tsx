import { AtSign, Check, Edit3, MessageSquare, Send, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { RoleBadge, UserAvatar } from '@/components/common/Badges';
import { apiFetch } from '@/lib/api';
import { formatRelativeTime } from '@/lib/date';
import { useAuthStore } from '@/store/authStore';
import { useInboxStore } from '@/store/inboxStore';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { CommentItem } from '@/types';

interface Props {
  issueId?: string;
  docId?: string;
  onCountChange?: (count: number) => void;
}

export function CommentSection({ issueId, docId, onCountChange }: Props) {
  const { user } = useAuthStore();
  const { members, workspaces, activeWorkspaceId } = useWorkspaceStore();
  const { fetchInbox } = useInboxStore();
  const activeWs = workspaces.find((w) => w.id === activeWorkspaceId);

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [mentionIds, setMentionIds] = useState<string[]>([]);
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const onCountRef = useRef(onCountChange);
  onCountRef.current = onCountChange;

  const loadComments = useCallback(async () => {
    if (!issueId && !docId) return;
    setLoading(true);
    try {
      const qs = issueId ? `issueId=${issueId}` : `docId=${docId}`;
      const list = await apiFetch<CommentItem[]>(`/comments?${qs}`);
      setComments(list);
      onCountRef.current?.(list.length);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [issueId, docId]);

  useEffect(() => {
    void loadComments();
  }, [loadComments]);

  const handleTextChange = (val: string) => {
    setBody(val);
    const match = val.match(/@([^\s@]*)$/);
    if (match) {
      setMentionQuery(match[1].toLowerCase());
    } else {
      setMentionQuery(null);
    }
  };

  const insertMention = (member: { userId: string; user: { name: string } }) => {
    const replaced = body.replace(/@([^\s@]*)$/, `@${member.user.name} `);
    setBody(replaced.includes(`@${member.user.name}`) ? replaced : `${body}${body.endsWith(' ') || !body ? '' : ' '}@${member.user.name} `);
    setMentionIds((prev) => (prev.includes(member.userId) ? prev : [...prev, member.userId]));
    setMentionQuery(null);
  };

  const filteredMembers =
    mentionQuery !== null
      ? members.filter(
          (m) =>
            m.user.name.toLowerCase().includes(mentionQuery) ||
            m.user.email.toLowerCase().includes(mentionQuery),
        )
      : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      const created = await apiFetch<CommentItem>('/comments', {
        method: 'POST',
        body: JSON.stringify({
          ...(issueId ? { issueId } : { docId }),
          body: body.trim(),
          mentionIds,
        }),
      });
      const next = [...comments, created];
      setComments(next);
      onCountChange?.(next.length);
      setBody('');
      setMentionIds([]);
      setMentionQuery(null);
      void fetchInbox();
      toast.success('Đã gửi bình luận');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể gửi bình luận');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!editDraft.trim()) return;
    try {
      const updated = await apiFetch<CommentItem>(`/comments/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ body: editDraft.trim() }),
      });
      setComments((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setEditingId(null);
      toast.success('Đã cập nhật bình luận');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể sửa bình luận');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Xóa bình luận này?')) return;
    try {
      await apiFetch<void>(`/comments/${id}`, { method: 'DELETE' });
      const next = comments.filter((c) => c.id !== id);
      setComments(next);
      onCountChange?.(next.length);
      toast.success('Đã xóa bình luận');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể xóa');
    }
  };

  const renderHighlightedBody = (text: string) => {
    const names = members.map((m) => m.user.name).sort((a, b) => b.length - a.length);
    if (names.length === 0) return text;
    const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(@(?:${escaped.join('|')}))`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, idx) =>
      part.startsWith('@') ? (
        <span key={idx} className="rounded bg-[#E8B07C]/20 px-1 py-0.5 font-semibold text-[#E8B07C]">
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      ),
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-[#E8B07C]" />
        <h3 className="font-display text-sm font-semibold text-white">
          Thảo luận & Bình luận ({comments.length})
        </h3>
      </div>

      {/* Comments list */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-xs text-slate-500">Đang tải bình luận...</div>
        ) : comments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-xs text-slate-500">
            Chưa có bình luận nào. Gõ <span className="text-[#E8B07C]">@</span> để nhắc tên đồng đội!
          </div>
        ) : (
          comments.map((c) => {
            const isMine = c.authorId === user?.id;
            const canDel = isMine || activeWs?.role === 'OWNER';
            return (
              <div key={c.id} className="rounded-xl border border-white/8 bg-[#141b2b] p-3.5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <UserAvatar user={c.author} size="sm" />
                    <div>
                      <span className="text-xs font-semibold text-white">{c.author.name}</span>
                      <span className="ml-2 text-[11px] text-slate-500">{formatRelativeTime(c.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {isMine && editingId !== c.id && (
                      <button
                        onClick={() => {
                          setEditingId(c.id);
                          setEditDraft(c.body);
                        }}
                        className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
                        title="Sửa"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {canDel && (
                      <button
                        onClick={() => void handleDelete(c.id)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                        title="Xóa"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {editingId === c.id ? (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      className="w-full rounded-xl border border-[#E8B07C]/50 bg-[#0b101b] p-2.5 text-sm text-white focus:outline-none"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs text-slate-400 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" /> Hủy
                      </button>
                      <button
                        onClick={() => void handleSaveEdit(c.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#E8B07C] px-3 py-1 text-xs font-semibold text-[#0b101b]"
                      >
                        <Check className="h-3.5 w-3.5" /> Lưu
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                    {renderHighlightedBody(c.body)}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Composer with @mention autocomplete */}
      <form onSubmit={handleSubmit} className="relative rounded-2xl border border-white/10 bg-[#0b101b] p-3">
        {mentionQuery !== null && filteredMembers.length > 0 && (
          <div className="absolute bottom-full left-3 mb-2 z-30 w-72 rounded-xl border border-white/15 bg-[#161e30] p-1.5 shadow-2xl">
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Nhắc tới thành viên (@mention)
            </div>
            {filteredMembers.map((m) => (
              <button
                type="button"
                key={m.userId}
                onClick={() => insertMention(m)}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-white/10"
              >
                <span className="flex items-center gap-2 truncate text-white">
                  <UserAvatar user={m.user} size="xs" />
                  <span className="truncate font-medium">{m.user.name}</span>
                </span>
                <RoleBadge role={m.role} />
              </button>
            ))}
          </div>
        )}

        <textarea
          rows={2}
          value={body}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder="Viết bình luận thảo luận... Gõ @ để nhắc thành viên (tự gửi thông báo Inbox)"
          className="w-full resize-none bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
        />

        <div className="mt-2 flex items-center justify-between border-t border-white/8 pt-2">
          <button
            type="button"
            onClick={() => {
              const next = `${body}${body && !body.endsWith(' ') ? ' ' : ''}@`;
              setBody(next);
              setMentionQuery('');
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-white/5 hover:text-[#E8B07C]"
          >
            <AtSign className="h-3.5 w-3.5" /> Nhắc thành viên
          </button>

          <button
            type="submit"
            disabled={submitting || !body.trim()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E8B07C] px-4 py-1.5 text-xs font-semibold text-[#0b101b] hover:bg-[#f0be8f] disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" /> {submitting ? 'Đang gửi...' : 'Gửi bình luận'}
          </button>
        </div>
      </form>
    </div>
  );
}

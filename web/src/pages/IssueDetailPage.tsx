import {
  Activity as ActivityIcon,
  ArrowLeft,
  Calendar,
  FileText,
  Save,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { CommentSection } from '@/components/comments/CommentSection';
import { PriorityBadge, StatusBadge, UserAvatar } from '@/components/common/Badges';
import { NotionBlockEditor } from '@/components/editor/NotionBlockEditor';
import { ActivityTimeline } from '@/components/workspace/ActivityTimeline';
import { apiFetch } from '@/lib/api';
import { PRIORITIES, STATUSES } from '@/lib/constants';
import { formatFullDate, toDateInputValue } from '@/lib/date';
import { useIssuesStore } from '@/store/issuesStore';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { ActivityItem, Issue, Priority, Status } from '@/types';

export function IssueDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { updateIssue, deleteIssue } = useIssuesStore();
  const { workspaces, activeWorkspaceId, members, labels, refreshWorkspaceData } = useWorkspaceStore();

  const activeWs = workspaces.find((w) => w.id === activeWorkspaceId);
  const canEdit = activeWs?.role !== 'VIEWER';

  const [issue, setIssue] = useState<Issue | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [titleDraft, setTitleDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');
  const [descDirty, setDescDirty] = useState(false);
  const [savingDesc, setSavingDesc] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [iss, act] = await Promise.all([
        apiFetch<Issue>(`/issues/${id}`),
        apiFetch<ActivityItem[]>(`/issues/${id}/activity`),
      ]);
      setIssue(iss);
      setTitleDraft(iss.title);
      setDescDraft(iss.description || '');
      setDescDirty(false);
      setActivity(act);
    } catch {
      setIssue(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const reloadActivity = async () => {
    if (!id) return;
    try {
      const act = await apiFetch<ActivityItem[]>(`/issues/${id}/activity`);
      setActivity(act);
    } catch {
      // ignore
    }
  };

  const patchField = async (data: Parameters<typeof updateIssue>[1], msg?: string) => {
    if (!issue) return;
    try {
      const updated = await updateIssue(issue.id, data);
      setIssue(updated);
      void reloadActivity();
      void refreshWorkspaceData();
      if (msg) toast.success(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể cập nhật');
    }
  };

  const handleSaveDesc = async () => {
    if (!issue) return;
    setSavingDesc(true);
    try {
      const updated = await updateIssue(issue.id, { description: descDraft });
      setIssue(updated);
      setDescDirty(false);
      toast.success('Đã lưu mô tả');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu mô tả');
    } finally {
      setSavingDesc(false);
    }
  };

  const toggleLabel = (labelId: string) => {
    if (!issue || !canEdit) return;
    const currentIds = issue.labels.map((l) => l.id);
    const nextIds = currentIds.includes(labelId)
      ? currentIds.filter((x) => x !== labelId)
      : [...currentIds, labelId];
    void patchField({ labelIds: nextIds });
  };

  const handleDelete = async () => {
    if (!issue) return;
    if (!window.confirm(`Xóa vĩnh viễn công việc ${issue.identifier}?`)) return;
    try {
      await deleteIssue(issue.id);
      toast.success(`Đã xóa ${issue.identifier}`);
      navigate('/issues');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể xóa');
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-slate-400">Đang tải chi tiết công việc...</div>;
  }

  if (!issue) {
    return (
      <div className="p-8 space-y-3">
        <p className="text-sm text-slate-400">Không tìm thấy công việc hoặc bạn không có quyền xem.</p>
        <Link to="/issues" className="inline-flex items-center gap-1 text-sm text-[#E8B07C] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 sm:p-6">
      {/* Breadcrumb bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Link to="/issues" className="inline-flex items-center gap-1 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Công việc
          </Link>
          <span>/</span>
          <Link to={`/projects/${issue.project.id}`} className="hover:text-[#E8B07C]">
            {issue.project.icon} {issue.project.name}
          </Link>
          <span>/</span>
          <span className="font-mono font-semibold text-[#E8B07C]">{issue.identifier}</span>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge status={issue.status} />
          <PriorityBadge priority={issue.priority} />
          {canEdit && (
            <button
              onClick={() => void handleDelete()}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" /> Xóa
            </button>
          )}
        </div>
      </div>

      {/* Two-column Detail Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Title + Block Description + Comments */}
        <div className="space-y-6 lg:col-span-2">
          <div>
            {canEdit ? (
              <textarea
                rows={2}
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={() => {
                  const clean = titleDraft.trim();
                  if (clean && clean !== issue.title) void patchField({ title: clean }, 'Đã đổi tiêu đề');
                  else setTitleDraft(issue.title);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    (e.target as HTMLTextAreaElement).blur();
                  }
                }}
                className="w-full resize-none rounded-xl border border-transparent bg-transparent font-display text-xl font-bold leading-snug text-white hover:border-white/10 focus:border-[#E8B07C] focus:bg-[#0b101b] focus:px-3 focus:py-1.5 focus:outline-none sm:text-2xl"
              />
            ) : (
              <h1 className="font-display text-xl font-bold leading-snug text-white sm:text-2xl">{issue.title}</h1>
            )}
          </div>

          {/* Notion-like block description */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Mô tả chi tiết (Block Editor)
              </span>
              {canEdit && descDirty && (
                <button
                  onClick={() => void handleSaveDesc()}
                  disabled={savingDesc}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E8B07C] px-3.5 py-1 text-xs font-semibold text-[#0b101b] hover:bg-[#f0be8f]"
                >
                  <Save className="h-3.5 w-3.5" /> {savingDesc ? 'Đang lưu...' : 'Lưu mô tả'}
                </button>
              )}
            </div>
            <NotionBlockEditor
              content={descDraft}
              editable={canEdit}
              onChange={(json) => {
                setDescDraft(json);
                setDescDirty(true);
              }}
            />
          </div>

          {/* Linked Docs */}
          {issue.linkedDocs.length > 0 && (
            <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <FileText className="h-3.5 w-3.5 text-[#F2E3BC]" /> Tài liệu liên quan ({issue.linkedDocs.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {issue.linkedDocs.map((d) => (
                  <Link
                    key={d.id}
                    to={`/docs/${d.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0b101b] px-3 py-1.5 text-xs text-slate-200 hover:border-[#E8B07C] hover:text-[#E8B07C]"
                  >
                    <span>{d.icon}</span> {d.title}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Comments with @mention */}
          <div className="border-t border-white/8 pt-5">
            <CommentSection issueId={issue.id} onCountChange={() => void reloadActivity()} />
          </div>
        </div>

        {/* Right: Properties + Activity History */}
        <div className="space-y-5">
          <div className="space-y-4 rounded-2xl border border-white/10 bg-[#141b2b] p-4">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-400">
              Thuộc tính công việc
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-slate-400">Trạng thái</label>
                <select
                  disabled={!canEdit}
                  value={issue.status}
                  onChange={(e) => void patchField({ status: e.target.value as Status }, 'Đã cập nhật trạng thái')}
                  className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none disabled:opacity-60"
                >
                  {STATUSES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-slate-400">Độ ưu tiên</label>
                <select
                  disabled={!canEdit}
                  value={issue.priority}
                  onChange={(e) => void patchField({ priority: e.target.value as Priority }, 'Đã cập nhật độ ưu tiên')}
                  className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none disabled:opacity-60"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-slate-400">Người thực hiện</label>
                <div className="flex items-center gap-2">
                  <UserAvatar user={issue.assignee} size="sm" />
                  <select
                    disabled={!canEdit}
                    value={issue.assigneeId || ''}
                    onChange={(e) => void patchField({ assigneeId: e.target.value || null }, 'Đã đổi người thực hiện')}
                    className="flex-1 rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none disabled:opacity-60"
                  >
                    <option value="">Chưa giao</option>
                    {members.map((m) => (
                      <option key={m.userId} value={m.userId}>
                        {m.user.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-slate-400">
                    <Calendar className="h-3 w-3" /> Bắt đầu
                  </label>
                  <input
                    type="date"
                    disabled={!canEdit}
                    value={toDateInputValue(issue.startDate)}
                    onChange={(e) => void patchField({ startDate: e.target.value || null }, 'Đã lưu ngày bắt đầu')}
                    className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-2.5 py-2 text-xs text-white focus:border-[#E8B07C] focus:outline-none disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-slate-400">
                    <Calendar className="h-3 w-3" /> Hạn chót
                  </label>
                  <input
                    type="date"
                    disabled={!canEdit}
                    value={toDateInputValue(issue.dueDate)}
                    onChange={(e) => void patchField({ dueDate: e.target.value || null }, 'Đã lưu hạn chót')}
                    className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-2.5 py-2 text-xs text-white focus:border-[#E8B07C] focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-slate-400">Nhãn</label>
                <div className="flex flex-wrap gap-1.5">
                  {labels.map((lb) => {
                    const active = issue.labels.some((x) => x.id === lb.id);
                    return (
                      <button
                        type="button"
                        key={lb.id}
                        disabled={!canEdit}
                        onClick={() => toggleLabel(lb.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition ${
                          active
                            ? 'border-white/40 bg-white/15 text-white font-medium'
                            : 'border-white/10 bg-[#0b101b] text-slate-400 hover:text-white'
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: lb.color }} />
                        {lb.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-white/8 pt-3 text-[11px] text-slate-500 space-y-1">
                <div>Tạo ngày: {formatFullDate(issue.createdAt)}</div>
                <div>Cập nhật: {formatFullDate(issue.updatedAt)}</div>
              </div>
            </div>
          </div>

          {/* Issue Activity History */}
          <div className="rounded-2xl border border-white/10 bg-[#141b2b] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <ActivityIcon className="h-3.5 w-3.5 text-[#E8B07C]" /> Lịch sử thay đổi ({activity.length})
            </div>
            <ActivityTimeline items={activity} compact />
          </div>
        </div>
      </div>
    </div>
  );
}

import { ArrowUpDown, ExternalLink, MessageSquare } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/common/Badges';
import { PRIORITIES, PRIORITY_MAP, STATUSES, STATUS_MAP } from '@/lib/constants';
import { isOverdue, toDateInputValue } from '@/lib/date';
import { useIssuesStore } from '@/store/issuesStore';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { Issue, Priority, Status } from '@/types';

interface Props {
  issues: Issue[];
  canEdit: boolean;
}

type SortField = 'identifier' | 'title' | 'status' | 'priority' | 'dueDate' | 'updatedAt';

export function IssueTableView({ issues, canEdit }: Props) {
  const { updateIssue } = useIssuesStore();
  const { members } = useWorkspaceStore();

  const [sortBy, setSortBy] = useState<SortField>('dueDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');

  const toggleSort = (field: SortField) => {
    if (sortBy === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(field);
      setSortDir('asc');
    }
  };

  const sorted = useMemo(() => {
    const arr = [...issues];
    const dir = sortDir === 'asc' ? 1 : -1;
    arr.sort((a, b) => {
      switch (sortBy) {
        case 'identifier':
          return a.identifier.localeCompare(b.identifier) * dir;
        case 'title':
          return a.title.localeCompare(b.title) * dir;
        case 'status':
          return a.status.localeCompare(b.status) * dir;
        case 'priority':
          return ((PRIORITY_MAP[a.priority]?.order ?? 9) - (PRIORITY_MAP[b.priority]?.order ?? 9)) * dir;
        case 'dueDate': {
          const da = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
          const db = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
          return (da - db) * dir;
        }
        default:
          return (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()) * dir;
      }
    });
    return arr;
  }, [issues, sortBy, sortDir]);

  const patch = async (id: string, data: Parameters<typeof updateIssue>[1]) => {
    try {
      await updateIssue(id, data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể cập nhật ô');
    }
  };

  const commitTitle = async (issue: Issue) => {
    const clean = draftTitle.trim();
    setEditingTitleId(null);
    if (!clean || clean === issue.title) return;
    await patch(issue.id, { title: clean });
    toast.success(`Đã cập nhật ${issue.identifier}`);
  };

  const HeaderBtn = ({ field, label }: { field: SortField; label: string }) => (
    <button
      onClick={() => toggleSort(field)}
      className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 hover:text-white"
    >
      {label}
      <ArrowUpDown className={`h-3 w-3 ${sortBy === field ? 'text-[#E8B07C]' : 'opacity-40'}`} />
    </button>
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#141b2b]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-[#0f1624]">
              <th className="w-24 px-3 py-2.5">
                <HeaderBtn field="identifier" label="Mã" />
              </th>
              <th className="min-w-[240px] px-3 py-2.5">
                <HeaderBtn field="title" label="Công việc (bấm để sửa trực tiếp)" />
              </th>
              <th className="w-36 px-3 py-2.5">
                <HeaderBtn field="status" label="Trạng thái" />
              </th>
              <th className="w-32 px-3 py-2.5">
                <HeaderBtn field="priority" label="Ưu tiên" />
              </th>
              <th className="w-44 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Người làm
              </th>
              <th className="w-36 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Bắt đầu
              </th>
              <th className="w-36 px-3 py-2.5">
                <HeaderBtn field="dueDate" label="Hạn chót" />
              </th>
              <th className="w-24 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Dự án
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6">
            {sorted.map((issue) => {
              const stInfo = STATUS_MAP[issue.status] ?? STATUS_MAP.TODO;
              const prInfo = PRIORITY_MAP[issue.priority] ?? PRIORITY_MAP.MEDIUM;
              const overdue = isOverdue(issue.dueDate, issue.status);

              return (
                <tr key={issue.id} className="hover:bg-white/[0.025]">
                  <td className="px-3 py-2 font-mono text-xs text-slate-400">
                    <Link
                      to={`/issues/${issue.id}`}
                      className="inline-flex items-center gap-1 hover:text-[#E8B07C]"
                    >
                      {issue.identifier}
                      <ExternalLink className="h-3 w-3 opacity-50" />
                    </Link>
                  </td>

                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      {editingTitleId === issue.id && canEdit ? (
                        <input
                          autoFocus
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          onBlur={() => void commitTitle(issue)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') void commitTitle(issue);
                            if (e.key === 'Escape') setEditingTitleId(null);
                          }}
                          className="w-full rounded-lg border border-[#E8B07C] bg-[#0b101b] px-2 py-1 text-sm text-white focus:outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (!canEdit) return;
                            setEditingTitleId(issue.id);
                            setDraftTitle(issue.title);
                          }}
                          className="flex-1 truncate text-left font-medium text-slate-100 hover:text-[#E8B07C]"
                          title={canEdit ? 'Bấm để sửa trực tiếp tiêu đề' : issue.title}
                        >
                          {issue.title}
                        </button>
                      )}
                      {issue.commentCount > 0 && (
                        <Link
                          to={`/issues/${issue.id}`}
                          className="inline-flex shrink-0 items-center gap-0.5 rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400 hover:text-white"
                        >
                          <MessageSquare className="h-3 w-3" /> {issue.commentCount}
                        </Link>
                      )}
                    </div>
                  </td>

                  {/* Colored Monday-style status pill select */}
                  <td className="px-2 py-1.5">
                    <select
                      disabled={!canEdit}
                      value={issue.status}
                      onChange={(e) => void patch(issue.id, { status: e.target.value as Status })}
                      className="w-full cursor-pointer rounded-lg border px-2 py-1.5 text-xs font-semibold focus:outline-none disabled:cursor-default"
                      style={{
                        backgroundColor: stInfo.bg,
                        color: stInfo.color,
                        borderColor: `${stInfo.color}40`,
                      }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.id} value={s.id} className="bg-[#141b2b] text-white">
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-2 py-1.5">
                    <select
                      disabled={!canEdit}
                      value={issue.priority}
                      onChange={(e) => void patch(issue.id, { priority: e.target.value as Priority })}
                      className="w-full cursor-pointer rounded-lg border px-2 py-1.5 text-xs font-medium focus:outline-none disabled:cursor-default"
                      style={{
                        backgroundColor: `${prInfo.color}18`,
                        color: prInfo.color,
                        borderColor: `${prInfo.color}40`,
                      }}
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p.id} value={p.id} className="bg-[#141b2b] text-white">
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-2 py-1.5">
                    <div className="flex items-center gap-1.5">
                      <UserAvatar user={issue.assignee} size="xs" />
                      <select
                        disabled={!canEdit}
                        value={issue.assigneeId || ''}
                        onChange={(e) => void patch(issue.id, { assigneeId: e.target.value || null })}
                        className="min-w-0 flex-1 rounded-lg border border-white/8 bg-[#0b101b] px-2 py-1 text-xs text-slate-200 focus:border-[#E8B07C] focus:outline-none disabled:opacity-70"
                      >
                        <option value="">Chưa giao</option>
                        {members.map((m) => (
                          <option key={m.userId} value={m.userId}>
                            {m.user.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>

                  <td className="px-2 py-1.5">
                    <input
                      type="date"
                      disabled={!canEdit}
                      value={toDateInputValue(issue.startDate)}
                      onChange={(e) => void patch(issue.id, { startDate: e.target.value || null })}
                      className="w-full rounded-lg border border-white/8 bg-[#0b101b] px-2 py-1 text-xs text-slate-200 focus:border-[#E8B07C] focus:outline-none disabled:opacity-70"
                    />
                  </td>

                  <td className="px-2 py-1.5">
                    <input
                      type="date"
                      disabled={!canEdit}
                      value={toDateInputValue(issue.dueDate)}
                      onChange={(e) => void patch(issue.id, { dueDate: e.target.value || null })}
                      className={`w-full rounded-lg border px-2 py-1 text-xs focus:border-[#E8B07C] focus:outline-none disabled:opacity-70 ${
                        overdue
                          ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                          : 'border-white/8 bg-[#0b101b] text-slate-200'
                      }`}
                    />
                  </td>

                  <td className="px-3 py-2 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <span>{issue.project.icon}</span>
                      <span className="font-mono text-[11px]">{issue.project.key}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-500">
                  Không có công việc nào khớp bộ lọc.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

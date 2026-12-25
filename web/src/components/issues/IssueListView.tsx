import { Calendar, ChevronDown, ChevronRight, MessageSquare, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { PriorityIcon, StatusIcon, UserAvatar } from '@/components/common/Badges';
import { STATUSES } from '@/lib/constants';
import { formatShortDate, isOverdue } from '@/lib/date';
import { useIssuesStore } from '@/store/issuesStore';
import type { Issue, Status } from '@/types';

interface Props {
  issues: Issue[];
  canEdit: boolean;
  onQuickCreate: (status: Status) => void;
}

export function IssueListView({ issues, canEdit, onQuickCreate }: Props) {
  const { updateIssue, deleteIssue } = useIssuesStore();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggle = (st: string) => setCollapsed((prev) => ({ ...prev, [st]: !prev[st] }));

  const handleStatusChange = async (issue: Issue, status: Status) => {
    try {
      await updateIssue(issue.id, { status });
      toast.success(`${issue.identifier} → ${STATUSES.find((s) => s.id === status)?.name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể đổi trạng thái');
    }
  };

  const handleDelete = async (issue: Issue) => {
    if (!window.confirm(`Xóa công việc ${issue.identifier} "${issue.title}"?`)) return;
    try {
      await deleteIssue(issue.id);
      toast.success(`Đã xóa ${issue.identifier}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể xóa');
    }
  };

  return (
    <div className="space-y-4">
      {STATUSES.map((st) => {
        const group = issues
          .filter((i) => i.status === st.id)
          .sort((a, b) => a.rank.localeCompare(b.rank));
        const isClosed = !!collapsed[st.id];

        return (
          <div key={st.id} className="overflow-hidden rounded-2xl border border-white/8 bg-[#141b2b]/75">
            <div className="flex items-center justify-between border-b border-white/6 bg-[#182135]/70 px-3.5 py-2.5">
              <button
                onClick={() => toggle(st.id)}
                className="flex items-center gap-2 text-sm font-semibold text-white"
              >
                {isClosed ? (
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
                <StatusIcon status={st.id} className="h-4 w-4" />
                <span>{st.name}</span>
                <span className="rounded-full bg-white/8 px-2 py-0.5 text-xs font-normal text-slate-400">
                  {group.length}
                </span>
              </button>
              {canEdit && (
                <button
                  onClick={() => onQuickCreate(st.id)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-white/8 hover:text-[#E8B07C]"
                >
                  <Plus className="h-3.5 w-3.5" /> Thêm
                </button>
              )}
            </div>

            {!isClosed && (
              <div className="divide-y divide-white/6">
                {group.length === 0 ? (
                  <div className="px-4 py-4 text-xs text-slate-500">Không có công việc nào trong nhóm này.</div>
                ) : (
                  group.map((issue) => {
                    const overdue = isOverdue(issue.dueDate, issue.status);
                    return (
                      <div
                        key={issue.id}
                        className="group flex flex-col gap-2 px-3.5 py-3 transition hover:bg-white/[0.03] sm:flex-row sm:items-center sm:gap-2.5 sm:py-2.5"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-2 sm:items-center">
                          <PriorityIcon priority={issue.priority} className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" />
                          <span className="shrink-0 font-mono text-xs text-slate-400 sm:w-16">{issue.identifier}</span>
                          <Link
                            to={`/issues/${issue.id}`}
                            className="min-w-0 flex-1 line-clamp-2 text-sm font-medium leading-snug text-slate-100 hover:text-[#E8B07C] sm:line-clamp-1 sm:truncate"
                          >
                            {issue.title}
                          </Link>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pl-5 sm:ml-auto sm:flex-nowrap sm:pl-0">
                          {canEdit ? (
                            <select
                              aria-label="Đổi trạng thái"
                              value={issue.status}
                              onChange={(e) => void handleStatusChange(issue, e.target.value as Status)}
                              className="rounded-lg border border-white/10 bg-[#0b101b] px-1.5 py-0.5 text-[11px] text-slate-300 focus:border-[#E8B07C] focus:outline-none"
                            >
                              {STATUSES.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <StatusIcon status={issue.status} className="h-3.5 w-3.5 shrink-0" />
                          )}

                          <div className="hidden items-center gap-1 md:flex">
                            {issue.labels.slice(0, 2).map((lb) => (
                              <span
                                key={lb.id}
                                className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-300"
                              >
                                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: lb.color }} />
                                {lb.name}
                              </span>
                            ))}
                          </div>

                          {issue.dueDate && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] ${
                                overdue ? 'bg-rose-500/15 text-rose-300' : 'text-slate-400'
                              }`}
                            >
                              <Calendar className="h-3 w-3" />
                              {formatShortDate(issue.dueDate)}
                            </span>
                          )}

                          {issue.commentCount > 0 && (
                            <Link
                              to={`/issues/${issue.id}`}
                              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white"
                            >
                              <MessageSquare className="h-3 w-3" />
                              {issue.commentCount}
                            </Link>
                          )}

                          <UserAvatar user={issue.assignee} size="xs" />

                          {canEdit && (
                            <button
                              onClick={() => void handleDelete(issue)}
                              title="Xóa công việc"
                              className="ml-auto rounded-lg p-1 text-slate-500 opacity-70 transition hover:bg-rose-500/15 hover:text-rose-300 sm:ml-0 sm:opacity-60 group-hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

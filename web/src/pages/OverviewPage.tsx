import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  FolderKanban,
  ListTodo,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PriorityIcon, StatusIcon, UserAvatar } from '@/components/common/Badges';
import { ActivityTimeline } from '@/components/workspace/ActivityTimeline';
import { STATUSES } from '@/lib/constants';
import { formatShortDate, isOverdue } from '@/lib/date';
import { useAuthStore } from '@/store/authStore';
import { useDocsStore } from '@/store/docsStore';
import { useIssuesStore } from '@/store/issuesStore';
import { useWorkspaceStore } from '@/store/workspaceStore';

export function OverviewPage() {
  const { user } = useAuthStore();
  const { workspaces, activeWorkspaceId, analytics, activities } = useWorkspaceStore();
  const { issues } = useIssuesStore();
  const { docs } = useDocsStore();

  const activeWs = workspaces.find((w) => w.id === activeWorkspaceId);
  const myIssues = issues
    .filter((i) => i.assigneeId === user?.id && i.status !== 'DONE' && i.status !== 'CANCELED')
    .slice(0, 6);

  const completionPct =
    analytics && analytics.totalIssues > 0
      ? Math.round((analytics.doneIssues / analytics.totalIssues) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-gradient-to-br from-[#162035] via-[#141b2b] to-[#111827] p-5 sm:p-6">
        <div>
          <div className="text-xs font-medium text-[#E8B07C]">
            {activeWs?.icon} {activeWs?.name}
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Xin chào, <span className="text-brand-gradient">{user?.name}</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            {activeWs?.description || 'Theo dõi tiến độ công việc, tài liệu nhóm và thảo luận trong một không gian thống nhất.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/issues"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E8B07C] px-4 py-2 text-xs font-bold text-[#0b101b] hover:bg-[#f0be8f]"
          >
            <ListTodo className="h-3.5 w-3.5" /> Mở bảng công việc
          </Link>
          <Link
            to="/docs"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            <FileText className="h-3.5 w-3.5 text-[#D5EFF4]" /> Mở Tài liệu Docs
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tổng công việc</span>
            <ListTodo className="h-4 w-4 text-[#7CC6E8]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-white">{analytics?.totalIssues ?? issues.length}</div>
          <div className="mt-1 text-[11px] text-slate-500">Hoàn thành {completionPct}%</div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Đang thực hiện</span>
            <Clock className="h-4 w-4 text-[#E8B07C]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#E8B07C]">
            {analytics?.inProgressIssues ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Sprint đang chạy</div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Đã hoàn thành</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-emerald-400">{analytics?.doneIssues ?? 0}</div>
          <div className="mt-1 text-[11px] text-slate-500">Đạt tiến độ</div>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Quá hạn</span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-rose-400">{analytics?.overdueIssues ?? 0}</div>
          <div className="mt-1 text-[11px] text-slate-500">Cần xử lý sớm</div>
        </div>

        <div className="col-span-2 rounded-2xl border border-white/8 bg-[#141b2b] p-4 lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tài liệu Docs</span>
            <FileText className="h-4 w-4 text-[#F2E3BC]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#F2E3BC]">{analytics?.totalDocs ?? docs.length}</div>
          <div className="mt-1 text-[11px] text-slate-500">{analytics?.totalMembers ?? 1} thành viên</div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left 2 cols: Projects progress + My tasks + Status chart */}
        <div className="space-y-5 lg:col-span-2">
          {/* Status Distribution Bar */}
          <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-white">Phân bổ công việc theo trạng thái</h2>
              <span className="text-xs text-slate-400">{completionPct}% hoàn tất</span>
            </div>
            <div className="flex h-3 overflow-hidden rounded-full bg-[#0b101b]">
              {STATUSES.map((st) => {
                const count = analytics?.byStatus[st.id] ?? 0;
                const total = analytics?.totalIssues || 1;
                const pct = (count / total) * 100;
                if (pct === 0) return null;
                return (
                  <div
                    key={st.id}
                    style={{ width: `${pct}%`, backgroundColor: st.color }}
                    title={`${st.name}: ${count}`}
                  />
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-xs">
              {STATUSES.map((st) => (
                <span key={st.id} className="inline-flex items-center gap-1.5 text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: st.color }} />
                  {st.name}: <strong className="text-white">{analytics?.byStatus[st.id] ?? 0}</strong>
                </span>
              ))}
            </div>
          </div>

          {/* Projects Progress */}
          <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-[#E8B07C]" />
                <h2 className="font-display text-sm font-semibold text-white">Tiến độ các dự án</h2>
              </div>
              <Link to="/projects" className="inline-flex items-center gap-1 text-xs text-[#E8B07C] hover:underline">
                Xem tất cả <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(analytics?.projectProgress ?? []).map((p) => {
                const pct = p.totalIssues > 0 ? Math.round((p.doneIssues / p.totalIssues) * 100) : 0;
                return (
                  <Link
                    key={p.id}
                    to={`/projects/${p.id}`}
                    className="rounded-xl border border-white/8 bg-[#0b101b]/80 p-3.5 transition hover:border-[#E8B07C]/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-semibold text-white text-sm">
                        <span>{p.icon}</span> {p.name}
                      </span>
                      <span className="font-mono text-xs text-slate-400">{p.key}</span>
                    </div>
                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: p.color }} />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>
                        {p.doneIssues}/{p.totalIssues} xong ({pct}%)
                      </span>
                      <span>{p.docCount} tài liệu</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Assigned to me */}
          <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-white">Việc được giao cho bạn ({myIssues.length})</h2>
              <Link to="/issues" className="text-xs text-[#E8B07C] hover:underline">
                Tới danh sách
              </Link>
            </div>
            {myIssues.length === 0 ? (
              <p className="py-4 text-xs text-slate-500">Bạn không có việc nào đang mở.</p>
            ) : (
              <div className="divide-y divide-white/6">
                {myIssues.map((iss) => (
                  <Link
                    key={iss.id}
                    to={`/issues/${iss.id}`}
                    className="flex items-center gap-2.5 py-2.5 text-sm hover:text-[#E8B07C]"
                  >
                    <StatusIcon status={iss.status} className="h-4 w-4 shrink-0" />
                    <span className="font-mono text-xs text-slate-400">{iss.identifier}</span>
                    <span className="flex-1 truncate text-slate-200">{iss.title}</span>
                    <PriorityIcon priority={iss.priority} />
                    {iss.dueDate && (
                      <span className={`text-xs ${isOverdue(iss.dueDate, iss.status) ? 'text-rose-300' : 'text-slate-400'}`}>
                        {formatShortDate(iss.dueDate)}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right col: Team workload + Recent Docs + Activity */}
        <div className="space-y-5">
          {/* Team Workload */}
          <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#7CC6E8]" />
                <h2 className="font-display text-sm font-semibold text-white">Thành viên nhóm</h2>
              </div>
              <Link to="/settings" className="text-xs text-[#E8B07C] hover:underline">
                Quản lý
              </Link>
            </div>
            <div className="space-y-2.5">
              {(analytics?.byAssignee ?? []).map((row) => (
                <div key={row.user.id} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <UserAvatar user={row.user} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate font-medium text-white">{row.user.name}</div>
                      <div className="text-[10px] text-slate-500">{row.role}</div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                    {row.done}/{row.total} việc
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Docs */}
          <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#F2E3BC]" />
                <h2 className="font-display text-sm font-semibold text-white">Tài liệu gần đây</h2>
              </div>
              <Link to="/docs" className="text-xs text-[#E8B07C] hover:underline">
                Mở Docs
              </Link>
            </div>
            <div className="space-y-1.5">
              {docs.slice(0, 5).map((doc) => (
                <Link
                  key={doc.id}
                  to={`/docs/${doc.id}`}
                  className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/5 hover:text-white"
                >
                  <span>{doc.icon}</span>
                  <span className="flex-1 truncate font-medium">{doc.title}</span>
                  {doc.project && <span className="font-mono text-[10px] text-slate-500">{doc.project.key}</span>}
                </Link>
              ))}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
            <h2 className="mb-3 font-display text-sm font-semibold text-white">Hoạt động gần đây</h2>
            <ActivityTimeline items={activities.slice(0, 8)} compact />
          </div>
        </div>
      </div>
    </div>
  );
}

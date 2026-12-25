import {
  Bookmark,
  Calendar,
  Filter,
  GanttChart,
  Kanban,
  List,
  Plus,
  Search,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CreateIssueModal } from '@/components/issues/CreateIssueModal';
import { IssueBoardView } from '@/components/issues/IssueBoardView';
import { IssueCalendarView } from '@/components/issues/IssueCalendarView';
import { IssueListView } from '@/components/issues/IssueListView';
import { IssueTableView } from '@/components/issues/IssueTableView';
import { IssueTimelineView } from '@/components/issues/IssueTimelineView';
import { PRIORITIES, STATUSES } from '@/lib/constants';
import { useIssuesStore } from '@/store/issuesStore';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { Priority, SavedView, Status, ViewType } from '@/types';

interface Props {
  lockedProjectId?: string;
  heading?: string;
}

const VIEW_META: { id: ViewType; label: string; icon: typeof List }[] = [
  { id: 'list', label: 'List', icon: List },
  { id: 'board', label: 'Board', icon: Kanban },
  { id: 'table', label: 'Table', icon: Table2 },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'timeline', label: 'Timeline', icon: GanttChart },
];

export function IssuesWorkspace({ lockedProjectId, heading = 'Công việc' }: Props) {
  const { issues, savedViews, createSavedView, deleteSavedView } = useIssuesStore();
  const { workspaces, activeWorkspaceId, projects, members, labels } = useWorkspaceStore();

  const activeWs = workspaces.find((w) => w.id === activeWorkspaceId);
  const canEdit = activeWs?.role !== 'VIEWER';

  const [view, setView] = useState<ViewType>('list');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<Status[]>([]);
  const [priorityFilter, setPriorityFilter] = useState<Priority[]>([]);
  const [assigneeFilter, setAssigneeFilter] = useState<string>('');
  const [projectFilter, setProjectFilter] = useState<string>(lockedProjectId || '');
  const [labelFilter, setLabelFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  const [activeSavedViewId, setActiveSavedViewId] = useState<string | null>(null);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveViewName, setSaveViewName] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [createDefaultStatus, setCreateDefaultStatus] = useState<Status>('TODO');
  const [createDefaultDue, setCreateDefaultDue] = useState<string>('');

  const effectiveProjectId = lockedProjectId || projectFilter;

  const filteredIssues = useMemo(() => {
    const q = search.trim().toLowerCase();
    return issues.filter((iss) => {
      if (effectiveProjectId && iss.projectId !== effectiveProjectId) return false;
      if (statusFilter.length > 0 && !statusFilter.includes(iss.status)) return false;
      if (priorityFilter.length > 0 && !priorityFilter.includes(iss.priority)) return false;
      if (assigneeFilter === 'unassigned' && iss.assigneeId !== null) return false;
      if (assigneeFilter && assigneeFilter !== 'unassigned' && iss.assigneeId !== assigneeFilter) return false;
      if (labelFilter && !iss.labels.some((l) => l.id === labelFilter)) return false;
      if (q && !iss.title.toLowerCase().includes(q) && !iss.identifier.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [issues, effectiveProjectId, statusFilter, priorityFilter, assigneeFilter, labelFilter, search]);

  const activeFilterCount =
    statusFilter.length +
    priorityFilter.length +
    (assigneeFilter ? 1 : 0) +
    (!lockedProjectId && projectFilter ? 1 : 0) +
    (labelFilter ? 1 : 0);

  const clearFilters = () => {
    setSearch('');
    setStatusFilter([]);
    setPriorityFilter([]);
    setAssigneeFilter('');
    if (!lockedProjectId) setProjectFilter('');
    setLabelFilter('');
    setActiveSavedViewId(null);
  };

  const applySavedView = (sv: SavedView) => {
    setActiveSavedViewId(sv.id);
    setView(sv.type);
    setStatusFilter(sv.config.statuses ?? []);
    setPriorityFilter(sv.config.priorities ?? []);
    setAssigneeFilter(sv.config.assigneeIds?.[0] ?? '');
    if (!lockedProjectId) setProjectFilter(sv.config.projectIds?.[0] ?? '');
    setLabelFilter(sv.config.labelIds?.[0] ?? '');
    setSearch(sv.config.q ?? '');
    toast.success(`Đã mở view "${sv.name}"`);
  };

  const handleSaveCurrentView = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveViewName.trim()) return;
    try {
      const created = await createSavedView({
        name: saveViewName.trim(),
        type: view,
        projectId: lockedProjectId || null,
        config: {
          statuses: statusFilter,
          priorities: priorityFilter,
          assigneeIds: assigneeFilter ? [assigneeFilter] : [],
          projectIds: !lockedProjectId && projectFilter ? [projectFilter] : [],
          labelIds: labelFilter ? [labelFilter] : [],
          q: search,
        },
      });
      setActiveSavedViewId(created.id);
      setSaveViewName('');
      setSaveModalOpen(false);
      toast.success(`Đã lưu view "${created.name}"`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể lưu view');
    }
  };

  const toggleStatus = (st: Status) =>
    setStatusFilter((prev) => (prev.includes(st) ? prev.filter((x) => x !== st) : [...prev, st]));

  const togglePriority = (pr: Priority) =>
    setPriorityFilter((prev) => (prev.includes(pr) ? prev.filter((x) => x !== pr) : [...prev, pr]));

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-xl font-bold text-white sm:text-2xl">{heading}</h1>
            <p className="text-xs text-slate-400">
              Hiển thị <span className="font-semibold text-white">{filteredIssues.length}</span> / {issues.length} công việc
              {activeWs?.role === 'VIEWER' && ' · Chế độ chỉ xem (Viewer)'}
            </p>
          </div>
          {canEdit && (
            <button
              onClick={() => {
                setCreateDefaultStatus('TODO');
                setCreateDefaultDue('');
                setCreateOpen(true);
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E8B07C] bg-[#E8B07C]/15 px-3.5 py-1.5 text-xs font-semibold text-[#E8B07C] transition hover:bg-[#E8B07C] hover:text-[#0b101b] sm:hidden"
            >
              <Plus className="h-3.5 w-3.5" /> Tạo việc
            </button>
          )}
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          {/* 5-View Switcher */}
          <div className="grid w-full grid-cols-5 rounded-xl border border-white/10 bg-[#0b101b] p-1 sm:flex sm:w-auto sm:items-center">
            {VIEW_META.map((tab) => {
              const Icon = tab.icon;
              const active = view === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setView(tab.id)}
                  className={`inline-flex flex-col items-center justify-center gap-0.5 rounded-lg px-1.5 py-1.5 text-[10px] font-medium transition whitespace-nowrap sm:flex-row sm:gap-1.5 sm:px-2.5 sm:text-xs ${
                    active ? 'bg-[#E8B07C] text-[#0b101b] font-semibold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {canEdit && (
            <button
              onClick={() => {
                setCreateDefaultStatus('TODO');
                setCreateDefaultDue('');
                setCreateOpen(true);
              }}
              className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[#E8B07C] bg-[#E8B07C]/15 px-4 py-2 text-xs font-semibold text-[#E8B07C] transition hover:bg-[#E8B07C] hover:text-[#0b101b] sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" /> Tạo việc
            </button>
          )}
        </div>
      </div>

      {/* Saved Views Strip (Monday-style presets) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <Bookmark className="h-3.5 w-3.5 text-[#E8B07C]" /> Saved Views:
        </span>
        {savedViews.map((sv) => {
          const isCurrent = activeSavedViewId === sv.id;
          return (
            <div
              key={sv.id}
              className={`group inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition ${
                isCurrent
                  ? 'border-[#E8B07C] bg-[#E8B07C]/15 text-[#E8B07C]'
                  : 'border-white/10 bg-[#141b2b] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              <button onClick={() => applySavedView(sv)} className="flex items-center gap-1.5">
                <span className="uppercase text-[9px] opacity-65">{sv.type}</span>
                <span className="font-medium">{sv.name}</span>
              </button>
              {canEdit && (
                <button
                  onClick={async () => {
                    await deleteSavedView(sv.id);
                    if (isCurrent) setActiveSavedViewId(null);
                    toast.success(`Đã xóa view "${sv.name}"`);
                  }}
                  title="Xóa Saved View"
                  className="text-slate-500 opacity-60 hover:text-rose-300 group-hover:opacity-100"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
        {canEdit && (
          <button
            onClick={() => setSaveModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-full border border-dashed border-white/20 px-2.5 py-1 text-xs text-slate-400 hover:border-[#E8B07C] hover:text-[#E8B07C]"
          >
            <Plus className="h-3 w-3" /> Lưu view hiện tại
          </button>
        )}
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Lọc theo tiêu đề hoặc mã (EVO-2)..."
            className="w-full rounded-xl border border-white/10 bg-[#141b2b] py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-[#E8B07C] focus:outline-none"
          />
        </div>

        <button
          onClick={() => setShowFilters((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
            showFilters || activeFilterCount > 0
              ? 'border-[#E8B07C]/50 bg-[#E8B07C]/10 text-[#E8B07C]'
              : 'border-white/10 bg-[#141b2b] text-slate-300 hover:text-white'
          }`}
        >
          <Filter className="h-3.5 w-3.5" />
          Bộ lọc {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
        </button>

        {(activeFilterCount > 0 || search) && (
          <button
            onClick={clearFilters}
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" /> Xóa lọc
          </button>
        )}
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#141b2b] p-3.5 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-1.5 text-[11px] font-semibold text-slate-400">Trạng thái</div>
            <div className="flex flex-wrap gap-1">
              {STATUSES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => toggleStatus(s.id)}
                  className={`rounded-full border px-2 py-0.5 text-[11px] transition ${
                    statusFilter.includes(s.id)
                      ? 'border-[#E8B07C] bg-[#E8B07C]/20 text-white'
                      : 'border-white/10 bg-[#0b101b] text-slate-400'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[11px] font-semibold text-slate-400">Độ ưu tiên</div>
            <div className="flex flex-wrap gap-1">
              {PRIORITIES.map((p) => (
                <button
                  key={p.id}
                  onClick={() => togglePriority(p.id)}
                  className={`rounded-full border px-2 py-0.5 text-[11px] transition ${
                    priorityFilter.includes(p.id)
                      ? 'border-[#E8B07C] bg-[#E8B07C]/20 text-white'
                      : 'border-white/10 bg-[#0b101b] text-slate-400'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <div className="mb-1 text-[11px] font-semibold text-slate-400">Người thực hiện</div>
              <select
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0b101b] px-2.5 py-1.5 text-xs text-white"
              >
                <option value="">Tất cả thành viên</option>
                <option value="unassigned">Chưa giao</option>
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            {!lockedProjectId && (
              <div>
                <div className="mb-1 text-[11px] font-semibold text-slate-400">Dự án</div>
                <select
                  value={projectFilter}
                  onChange={(e) => setProjectFilter(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#0b101b] px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="">Tất cả dự án</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.icon} {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <div className="mb-1 text-[11px] font-semibold text-slate-400">Nhãn</div>
              <select
                value={labelFilter}
                onChange={(e) => setLabelFilter(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0b101b] px-2.5 py-1.5 text-xs text-white"
              >
                <option value="">Tất cả nhãn</option>
                {labels.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Active View Body */}
      {view === 'list' && (
        <IssueListView
          issues={filteredIssues}
          canEdit={canEdit}
          onQuickCreate={(st) => {
            setCreateDefaultStatus(st);
            setCreateDefaultDue('');
            setCreateOpen(true);
          }}
        />
      )}
      {view === 'board' && (
        <IssueBoardView
          issues={filteredIssues}
          canEdit={canEdit}
          onQuickCreate={(st) => {
            setCreateDefaultStatus(st);
            setCreateDefaultDue('');
            setCreateOpen(true);
          }}
        />
      )}
      {view === 'table' && <IssueTableView issues={filteredIssues} canEdit={canEdit} />}
      {view === 'calendar' && (
        <IssueCalendarView
          issues={filteredIssues}
          canEdit={canEdit}
          onCreateForDate={(dateStr) => {
            setCreateDefaultStatus('TODO');
            setCreateDefaultDue(dateStr);
            setCreateOpen(true);
          }}
        />
      )}
      {view === 'timeline' && <IssueTimelineView issues={filteredIssues} canEdit={canEdit} />}

      {/* Modals */}
      <CreateIssueModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultProjectId={lockedProjectId || projectFilter || undefined}
        defaultStatus={createDefaultStatus}
        defaultDueDate={createDefaultDue || undefined}
      />

      {saveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#141b2b] p-5 shadow-2xl">
            <h3 className="font-display text-base font-semibold text-white">Lưu góc nhìn (Saved View)</h3>
            <p className="mt-1 text-xs text-slate-400">
              Lưu chế độ <strong className="uppercase text-[#E8B07C]">{view}</strong> cùng toàn bộ bộ lọc đang bật.
            </p>
            <form onSubmit={handleSaveCurrentView} className="mt-4 space-y-3">
              <input
                autoFocus
                value={saveViewName}
                onChange={(e) => setSaveViewName(e.target.value)}
                placeholder="VD: Việc gấp của tuần này..."
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3.5 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSaveModalOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#E8B07C] px-4 py-2 text-xs font-semibold text-[#0b101b] hover:bg-[#f0be8f]"
                >
                  Lưu View
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

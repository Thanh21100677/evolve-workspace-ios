import {
  Bell,
  Check,
  ChevronDown,
  FileText,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { RoleBadge, UserAvatar } from '@/components/common/Badges';
import { CreateIssueModal } from '@/components/issues/CreateIssueModal';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { useAuthStore } from '@/store/authStore';
import { useDocsStore } from '@/store/docsStore';
import { useInboxStore } from '@/store/inboxStore';
import { useIssuesStore } from '@/store/issuesStore';
import { useWorkspaceStore } from '@/store/workspaceStore';

export function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { workspaces, activeWorkspaceId, projects, selectWorkspace, createWorkspace, reset: resetWs } =
    useWorkspaceStore();
  const { fetchIssues, fetchSavedViews, reset: resetIssues } = useIssuesStore();
  const { fetchDocs, reset: resetDocs } = useDocsStore();
  const { unreadCount, fetchInbox, reset: resetInbox } = useInboxStore();

  const [wsMenuOpen, setWsMenuOpen] = useState(false);
  const [newWsModal, setNewWsModal] = useState(false);
  const [newWsName, setNewWsName] = useState('');
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [createIssueOpen, setCreateIssueOpen] = useState(false);

  const activeWs = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];
  const canEdit = activeWs?.role !== 'VIEWER';

  // Sync workspace-scoped resources whenever activeWorkspaceId changes
  useEffect(() => {
    if (!activeWorkspaceId) return;
    void Promise.all([fetchIssues(), fetchSavedViews(), fetchDocs(), fetchInbox()]);
  }, [activeWorkspaceId, fetchIssues, fetchSavedViews, fetchDocs, fetchInbox]);

  // Poll inbox gently every 25s
  useEffect(() => {
    if (!activeWorkspaceId) return;
    const t = window.setInterval(() => void fetchInbox(), 25000);
    return () => window.clearInterval(t);
  }, [activeWorkspaceId, fetchInbox]);

  // Global keyboard shortcuts: Ctrl+K (search), C (new issue)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      const isEditable = (e.target as HTMLElement)?.isContentEditable;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || isEditable) return;
      if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey && !e.altKey && canEdit) {
        e.preventDefault();
        setCreateIssueOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canEdit]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileDrawer(false);
  }, [location.pathname]);

  const handleSwitchWorkspace = async (id: string) => {
    setWsMenuOpen(false);
    if (id === activeWorkspaceId) return;
    await selectWorkspace(id);
    toast.success('Đã chuyển Workspace');
    navigate('/');
  };

  const handleCreateWs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWsName.trim()) return;
    try {
      await createWorkspace({ name: newWsName.trim(), icon: '⚡' });
      setNewWsName('');
      setNewWsModal(false);
      toast.success('Đã tạo Workspace mới');
      navigate('/');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi tạo workspace');
    }
  };

  const handleLogout = () => {
    resetWs();
    resetIssues();
    resetDocs();
    resetInbox();
    logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/', label: 'Tổng quan', icon: LayoutDashboard, end: true },
    { to: '/issues', label: 'Công việc', icon: ListTodo },
    { to: '/docs', label: 'Tài liệu', icon: FileText },
    { to: '/projects', label: 'Dự án', icon: FolderKanban },
    { to: '/inbox', label: 'Hộp thư', icon: Bell, badge: unreadCount },
    { to: '/settings', label: 'Cài đặt', icon: Settings },
  ];

  const sidebarBody = (
    <div className="flex h-full flex-col bg-[#0b101b]">
      {/* Workspace switcher */}
      <div className="relative border-b border-white/8 p-3">
        <button
          onClick={() => setWsMenuOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition hover:bg-white/5"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E8B07C]/25 to-[#7CC6E8]/20 text-base border border-[#E8B07C]/30">
              {activeWs?.icon || '⚡'}
            </span>
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold text-white">
                {activeWs?.name || 'Evolve'}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span>{activeWs?.memberCount ?? 1} thành viên</span>
                {activeWs && <RoleBadge role={activeWs.role} />}
              </div>
            </div>
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        </button>

        {wsMenuOpen && (
          <div className="absolute left-3 right-3 top-[68px] z-40 rounded-xl border border-white/12 bg-[#141b2b] p-1.5 shadow-2xl">
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Chuyển Workspace
            </div>
            {workspaces.map((ws) => (
              <button
                key={ws.id}
                onClick={() => void handleSwitchWorkspace(ws.id)}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-white/5"
              >
                <span className="flex items-center gap-2 truncate text-slate-200">
                  <span>{ws.icon}</span>
                  <span className="truncate font-medium">{ws.name}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <RoleBadge role={ws.role} />
                  {ws.id === activeWorkspaceId && <Check className="h-3.5 w-3.5 text-[#E8B07C]" />}
                </span>
              </button>
            ))}
            <div className="my-1 border-t border-white/8" />
            <button
              onClick={() => {
                setWsMenuOpen(false);
                setNewWsModal(true);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#E8B07C] hover:bg-[#E8B07C]/10"
            >
              <Plus className="h-3.5 w-3.5" /> Tạo Workspace mới
            </button>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="flex items-center gap-2 p-3 pb-2">
        <button
          onClick={() => setCmdOpen(true)}
          className="flex flex-1 items-center justify-between rounded-xl border border-white/10 bg-[#141b2b] px-3 py-2 text-xs text-slate-400 transition hover:border-white/20 hover:text-white"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" /> Tìm nhanh...
          </span>
          <kbd className="hidden rounded bg-white/8 px-1.5 py-0.5 text-[10px] text-slate-400 sm:inline">Ctrl K</kbd>
        </button>
        {canEdit && (
          <button
            onClick={() => setCreateIssueOpen(true)}
            title="Tạo công việc mới (C)"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8B07C] text-[#0b101b] hover:bg-[#f0be8f]"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-1">
        {navLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#E8B07C]/15 text-[#E8B07C] border border-[#E8B07C]/25'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                }`
              }
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.badge ? (
                <span className="rounded-full bg-[#E8B07C] px-2 py-0.5 text-[11px] font-bold text-[#0b101b]">
                  {item.badge}
                </span>
              ) : null}
            </NavLink>
          );
        })}

        {/* Quick Projects List */}
        {projects.length > 0 && (
          <div className="pt-4">
            <div className="mb-1.5 flex items-center justify-between px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <span>Dự án ({projects.length})</span>
              <Link to="/projects" className="text-[#E8B07C] hover:underline normal-case">
                Xem hết
              </Link>
            </div>
            <div className="space-y-0.5">
              {projects.map((p) => (
                <NavLink
                  key={p.id}
                  to={`/projects/${p.id}`}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-3 py-1.5 text-xs transition ${
                      isActive ? 'bg-white/10 text-white font-semibold' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`
                  }
                >
                  <span className="flex items-center gap-2 truncate">
                    <span>{p.icon}</span>
                    <span className="truncate">{p.name}</span>
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">{p.issueCount}</span>
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Current User footer */}
      <div className="border-t border-white/8 p-3">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#141b2b]/80 px-2.5 py-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <UserAvatar user={user} size="md" />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-white">{user?.name}</div>
              <div className="truncate text-[11px] text-slate-400">{user?.email}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Đăng xuất"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0e131f] pt-safe">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/8 lg:block">{sidebarBody}</aside>

      {/* Mobile Drawer */}
      {mobileDrawer && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[82vw] border-r border-white/10 bg-[#0b101b] shadow-2xl pt-safe pb-safe">
            <div className="flex items-center justify-between border-b border-white/8 px-4 py-2.5">
              <span className="font-display text-sm font-bold text-brand-gradient">EVOLVE</span>
              <button onClick={() => setMobileDrawer(false)} className="rounded-lg p-1 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="h-[calc(100%-48px)]">{sidebarBody}</div>
          </div>
          <div className="flex-1 bg-black/60 backdrop-blur-xs" onClick={() => setMobileDrawer(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile Top Bar */}
        <header className="flex h-13 shrink-0 items-center justify-between border-b border-white/8 bg-[#0b101b]/95 px-3 backdrop-blur lg:hidden">
          <button
            onClick={() => setMobileDrawer(true)}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-slate-200 hover:bg-white/5"
          >
            <Menu className="h-5 w-5" />
            <span className="max-w-[160px] truncate font-display text-sm font-bold text-white">
              {activeWs?.icon} {activeWs?.name || 'Evolve'}
            </span>
          </button>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCmdOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 text-slate-300"
            >
              <Search className="h-4 w-4" />
            </button>
            {canEdit && (
              <button
                onClick={() => setCreateIssueOpen(true)}
                className="flex h-8 items-center gap-1 rounded-xl bg-[#E8B07C] px-2.5 text-xs font-semibold text-[#0b101b]"
              >
                <Plus className="h-3.5 w-3.5" /> Mới
              </button>
            )}
          </div>
        </header>

        {/* Page Outlet */}
        <main className="min-h-0 flex-1 overflow-y-auto pb-20 lg:pb-0">
          <Outlet context={{ openCreateIssue: () => setCreateIssueOpen(true) }} />
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-white/10 bg-[#0b101b]/95 px-1 py-1.5 backdrop-blur-md pb-safe lg:hidden">
          {[
            { to: '/', label: 'Tổng quan', icon: LayoutDashboard, end: true },
            { to: '/issues', label: 'Công việc', icon: ListTodo },
            { to: '/docs', label: 'Tài liệu', icon: FileText },
            { to: '/inbox', label: 'Inbox', icon: Bell, badge: unreadCount },
            { to: '/settings', label: 'Cài đặt', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-medium transition ${
                    isActive ? 'text-[#E8B07C]' : 'text-slate-400'
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="absolute right-1.5 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E8B07C] px-1 text-[9px] font-bold text-[#0b101b]">
                    {item.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Global Modals */}
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      <CreateIssueModal open={createIssueOpen} onClose={() => setCreateIssueOpen(false)} />

      {/* New Workspace Modal */}
      {newWsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#141b2b] p-5 shadow-2xl">
            <h3 className="font-display text-base font-semibold text-white">Tạo Workspace mới</h3>
            <p className="mt-1 text-xs text-slate-400">Dữ liệu dự án, công việc và tài liệu sẽ tách biệt hoàn toàn.</p>
            <form onSubmit={handleCreateWs} className="mt-4 space-y-3">
              <input
                autoFocus
                value={newWsName}
                onChange={(e) => setNewWsName(e.target.value)}
                placeholder="VD: Nhóm Mobile App, Công ty ABC..."
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3.5 py-2.5 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewWsModal(false)}
                  className="rounded-xl px-3.5 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#E8B07C] px-4 py-2 text-xs font-semibold text-[#0b101b] hover:bg-[#f0be8f]"
                >
                  Tạo ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

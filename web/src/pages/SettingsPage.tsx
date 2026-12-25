import { Plus, Server, Shield, Tag, Trash2, UserPlus, Users } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { RoleBadge, UserAvatar } from '@/components/common/Badges';
import { ServerConfigModal } from '@/components/common/ServerConfigModal';
import { getServerBaseUrl } from '@/lib/api';
import { PROJECT_COLORS, ROLES } from '@/lib/constants';
import { useAuthStore } from '@/store/authStore';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { WorkspaceRole } from '@/types';

export function SettingsPage() {
  const { user } = useAuthStore();
  const {
    workspaces,
    activeWorkspaceId,
    members,
    labels,
    updateWorkspace,
    inviteMember,
    updateMemberRole,
    removeMember,
    createLabel,
    deleteLabel,
  } = useWorkspaceStore();

  const activeWs = workspaces.find((w) => w.id === activeWorkspaceId);
  const isOwner = activeWs?.role === 'OWNER';
  const canEdit = activeWs?.role !== 'VIEWER';

  const [wsName, setWsName] = useState(activeWs?.name || '');
  const [wsDesc, setWsDesc] = useState(activeWs?.description || '');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>('MEMBER');
  const [labelName, setLabelName] = useState('');
  const [labelColor, setLabelColor] = useState(PROJECT_COLORS[0]);
  const [serverModal, setServerModal] = useState(false);

  const handleSaveWs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wsName.trim()) return;
    try {
      await updateWorkspace({ name: wsName.trim(), description: wsDesc.trim() });
      toast.success('Đã cập nhật thông tin Workspace');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi cập nhật');
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    try {
      await inviteMember(inviteEmail.trim(), inviteRole);
      setInviteEmail('');
      toast.success('Đã mời thành viên vào workspace và gửi thông báo Inbox');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể mời thành viên');
    }
  };

  const handleCreateLabel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!labelName.trim()) return;
    try {
      await createLabel(labelName.trim(), labelColor);
      setLabelName('');
      toast.success('Đã thêm nhãn mới');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tạo nhãn');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Cài đặt Workspace & Thành viên</h1>
        <p className="text-xs text-slate-400">Quản lý phân quyền nhóm, nhãn phân loại và địa chỉ máy chủ cho Mobile APK.</p>
      </div>

      {/* Workspace info */}
      <section className="rounded-2xl border border-white/10 bg-[#141b2b] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-display text-base font-semibold text-white">
            <Shield className="h-4 w-4 text-[#E8B07C]" /> Thông tin Workspace
          </div>
          {activeWs && <RoleBadge role={activeWs.role} />}
        </div>

        <form onSubmit={handleSaveWs} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Tên Workspace</label>
            <input
              disabled={!isOwner}
              value={wsName}
              onChange={(e) => setWsName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Mô tả</label>
            <input
              disabled={!isOwner}
              value={wsDesc}
              onChange={(e) => setWsDesc(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none disabled:opacity-60"
            />
          </div>
          {isOwner && (
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                className="rounded-full bg-[#E8B07C] px-4 py-1.5 text-xs font-bold text-[#0b101b] hover:bg-[#f0be8f]"
              >
                Lưu thay đổi
              </button>
            </div>
          )}
        </form>
      </section>

      {/* Members & RBAC */}
      <section className="rounded-2xl border border-white/10 bg-[#141b2b] p-5 space-y-4">
        <div className="flex items-center gap-2 font-display text-base font-semibold text-white">
          <Users className="h-4 w-4 text-[#7CC6E8]" /> Thành viên & Phân quyền ({members.length})
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-[11px]">
          {ROLES.map((r) => (
            <div key={r.id} className="rounded-xl border border-white/8 bg-[#0b101b]/70 p-2.5">
              <div className="font-bold" style={{ color: r.color }}>
                {r.label}
              </div>
              <div className="mt-0.5 text-slate-400">{r.desc}</div>
            </div>
          ))}
        </div>

        {isOwner && (
          <form onSubmit={handleInvite} className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="Nhập email tài khoản đã đăng ký (vd: binh@evolve.dev)..."
              className="min-w-[220px] flex-1 rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-xs text-white focus:border-[#E8B07C] focus:outline-none"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as WorkspaceRole)}
              className="rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-xs text-white"
            >
              <option value="MEMBER">MEMBER</option>
              <option value="VIEWER">VIEWER</option>
              <option value="OWNER">OWNER</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E8B07C] px-4 py-2 text-xs font-bold text-[#0b101b] hover:bg-[#f0be8f]"
            >
              <UserPlus className="h-3.5 w-3.5" /> Mời thành viên
            </button>
          </form>
        )}

        <div className="divide-y divide-white/8 rounded-xl border border-white/8 bg-[#0b101b]/50">
          {members.map((m) => (
            <div key={m.userId} className="flex flex-wrap items-center justify-between gap-2 p-3">
              <div className="flex items-center gap-2.5">
                <UserAvatar user={m.user} size="md" />
                <div>
                  <div className="text-sm font-semibold text-white">
                    {m.user.name} {m.userId === user?.id && <span className="text-xs text-[#E8B07C]">(Bạn)</span>}
                  </div>
                  <div className="text-xs text-slate-400">{m.user.email}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isOwner ? (
                  <select
                    value={m.role}
                    onChange={async (e) => {
                      try {
                        await updateMemberRole(m.userId, e.target.value as WorkspaceRole);
                        toast.success(`Đã đổi vai trò của ${m.user.name}`);
                      } catch (err) {
                        toast.error(err instanceof Error ? err.message : 'Lỗi đổi quyền');
                      }
                    }}
                    className="rounded-lg border border-white/10 bg-[#141b2b] px-2.5 py-1 text-xs text-white"
                  >
                    <option value="OWNER">OWNER</option>
                    <option value="MEMBER">MEMBER</option>
                    <option value="VIEWER">VIEWER</option>
                  </select>
                ) : (
                  <RoleBadge role={m.role} />
                )}

                {isOwner && m.userId !== user?.id && (
                  <button
                    onClick={async () => {
                      if (!window.confirm(`Xóa ${m.user.name} khỏi workspace?`)) return;
                      try {
                        await removeMember(m.userId);
                        toast.success(`Đã xóa ${m.user.name}`);
                      } catch (err) {
                        toast.error(err instanceof Error ? err.message : 'Không thể xóa');
                      }
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                    title="Xóa khỏi workspace"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Workspace Labels */}
      <section className="rounded-2xl border border-white/10 bg-[#141b2b] p-5 space-y-4">
        <div className="flex items-center gap-2 font-display text-base font-semibold text-white">
          <Tag className="h-4 w-4 text-[#F2E3BC]" /> Nhãn công việc ({labels.length})
        </div>

        {canEdit && (
          <form onSubmit={handleCreateLabel} className="flex flex-wrap items-center gap-2">
            <input
              value={labelName}
              onChange={(e) => setLabelName(e.target.value)}
              placeholder="Tên nhãn mới (vd: Security, Hotfix...)"
              className="min-w-[180px] flex-1 rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-xs text-white focus:border-[#E8B07C] focus:outline-none"
            />
            <div className="flex items-center gap-1.5">
              {PROJECT_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setLabelColor(c)}
                  className={`h-6 w-6 rounded-full ${labelColor === c ? 'ring-2 ring-white' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#E8B07C] hover:text-[#0b101b]"
            >
              <Plus className="h-3.5 w-3.5" /> Thêm nhãn
            </button>
          </form>
        )}

        <div className="flex flex-wrap gap-2">
          {labels.map((lb) => (
            <div
              key={lb.id}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0b101b] px-3 py-1.5 text-xs text-slate-200"
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: lb.color }} />
              <span>{lb.name}</span>
              {canEdit && (
                <button
                  onClick={() => void deleteLabel(lb.id)}
                  className="text-slate-500 hover:text-rose-300"
                  title="Xóa nhãn"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Mobile / Server API Configuration */}
      <section className="rounded-2xl border border-white/10 bg-[#141b2b] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7CC6E8]/15 text-[#7CC6E8]">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-white">Kết nối Máy chủ API (Web & Android APK)</h3>
              <p className="text-xs text-slate-400">
                Hiện tại: <code className="text-[#D5EFF4]">{getServerBaseUrl() || window.location.origin}</code>
              </p>
            </div>
          </div>
          <button
            onClick={() => setServerModal(true)}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            Đổi Server URL
          </button>
        </div>
      </section>

      <ServerConfigModal open={serverModal} onClose={() => setServerModal(false)} />
    </div>
  );
}

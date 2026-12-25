import { FileText, FolderKanban, ListTodo, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProjectModal } from '@/components/projects/ProjectModal';
import { useWorkspaceStore } from '@/store/workspaceStore';

export function ProjectsPage() {
  const { projects, workspaces, activeWorkspaceId } = useWorkspaceStore();
  const activeWs = workspaces.find((w) => w.id === activeWorkspaceId);
  const canEdit = activeWs?.role !== 'VIEWER';

  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Dự án</h1>
          <p className="text-xs text-slate-400">Mỗi dự án chứa bộ công việc đa góc nhìn và tài liệu liên kết riêng.</p>
        </div>
        {canEdit && (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#E8B07C] px-4 py-2 text-xs font-bold text-[#0b101b] hover:bg-[#f0be8f]"
          >
            <Plus className="h-4 w-4" /> Dự án mới
          </button>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 py-16 text-center">
          <FolderKanban className="h-10 w-10 text-slate-600" />
          <p className="mt-3 text-sm text-slate-400">Chưa có dự án nào trong workspace này.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => {
            const pct = p.issueCount > 0 ? Math.round((p.doneCount / p.issueCount) * 100) : 0;
            return (
              <Link
                key={p.id}
                to={`/projects/${p.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141b2b] p-5 transition hover:border-[#E8B07C]/50 hover:bg-[#172034]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-2xl text-2xl border"
                      style={{ backgroundColor: `${p.color}20`, borderColor: `${p.color}40` }}
                    >
                      {p.icon}
                    </span>
                    <span
                      className="rounded-lg px-2 py-0.5 font-mono text-xs font-bold"
                      style={{ backgroundColor: `${p.color}22`, color: p.color }}
                    >
                      {p.key}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-lg font-bold text-white group-hover:text-[#E8B07C]">
                    {p.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {p.description || 'Chưa có mô tả cho dự án này.'}
                  </p>
                </div>

                <div className="mt-5 space-y-2.5 border-t border-white/8 pt-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Tiến độ hoàn thành</span>
                    <span className="font-semibold text-white">{pct}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#0b101b]">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: p.color }} />
                  </div>
                  <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <ListTodo className="h-3.5 w-3.5" /> {p.doneCount}/{p.issueCount} việc
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" /> {p.docCount} tài liệu
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <ProjectModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}

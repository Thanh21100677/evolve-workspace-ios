import { ArrowLeft, Edit3, FileText, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { IssuesWorkspace } from '@/components/issues/IssuesWorkspace';
import { ProjectModal } from '@/components/projects/ProjectModal';
import { useDocsStore } from '@/store/docsStore';
import { useWorkspaceStore } from '@/store/workspaceStore';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projects, workspaces, activeWorkspaceId, deleteProject } = useWorkspaceStore();
  const { docs, createDoc } = useDocsStore();

  const activeWs = workspaces.find((w) => w.id === activeWorkspaceId);
  const canEdit = activeWs?.role !== 'VIEWER';
  const project = projects.find((p) => p.id === id);

  const [editOpen, setEditOpen] = useState(false);

  if (!project) {
    return (
      <div className="p-8 space-y-3">
        <p className="text-sm text-slate-400">Không tìm thấy dự án.</p>
        <Link to="/projects" className="inline-flex items-center gap-1 text-sm text-[#E8B07C]">
          <ArrowLeft className="h-4 w-4" /> Quay lại danh sách dự án
        </Link>
      </div>
    );
  }

  const projectDocs = docs.filter((d) => d.projectId === project.id);

  const handleDelete = async () => {
    if (!window.confirm(`Xóa dự án "${project.name}" cùng toàn bộ công việc bên trong?`)) return;
    try {
      await deleteProject(project.id);
      toast.success('Đã xóa dự án');
      navigate('/projects');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể xóa');
    }
  };

  const handleCreateDoc = async () => {
    try {
      const created = await createDoc({
        title: `Tài liệu mới — ${project.name}`,
        icon: '📝',
        projectId: project.id,
      });
      navigate(`/docs/${created.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tạo tài liệu');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-white/10 bg-[#141b2b] p-5">
        <div className="flex items-start gap-3.5">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl border"
            style={{ backgroundColor: `${project.color}20`, borderColor: `${project.color}40` }}
          >
            {project.icon}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <Link to="/projects" className="text-xs text-slate-400 hover:text-white">
                Dự án
              </Link>
              <span className="text-xs text-slate-600">/</span>
              <span className="font-mono text-xs font-bold" style={{ color: project.color }}>
                {project.key}
              </span>
            </div>
            <h1 className="mt-0.5 font-display text-2xl font-bold text-white">{project.name}</h1>
            {project.description && <p className="mt-1 text-xs text-slate-400">{project.description}</p>}
          </div>
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <Edit3 className="h-3.5 w-3.5" /> Sửa
            </button>
            <button
              onClick={() => void handleDelete()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" /> Xóa
            </button>
          </div>
        )}
      </div>

      {/* Project Linked Docs Strip */}
      <div className="rounded-2xl border border-white/8 bg-[#141b2b]/80 p-4">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <FileText className="h-3.5 w-3.5 text-[#F2E3BC]" /> Tài liệu của dự án ({projectDocs.length})
          </div>
          {canEdit && (
            <button
              onClick={() => void handleCreateDoc()}
              className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-xs text-[#E8B07C] hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" /> Thêm tài liệu
            </button>
          )}
        </div>
        {projectDocs.length === 0 ? (
          <p className="text-xs text-slate-500">Chưa có tài liệu nào gắn với dự án này.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {projectDocs.map((d) => (
              <Link
                key={d.id}
                to={`/docs/${d.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0b101b] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#E8B07C] hover:text-[#E8B07C]"
              >
                <span>{d.icon}</span> {d.title}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* All 5 Views scoped to this project */}
      <IssuesWorkspace lockedProjectId={project.id} heading={`Công việc · ${project.key}`} />

      <ProjectModal open={editOpen} onClose={() => setEditOpen(false)} editing={project} />
    </div>
  );
}

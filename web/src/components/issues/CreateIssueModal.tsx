import { Calendar, FolderKanban, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PRIORITIES, STATUSES } from '@/lib/constants';
import { useIssuesStore } from '@/store/issuesStore';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { Priority, Status } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  defaultProjectId?: string;
  defaultStatus?: Status;
  defaultDueDate?: string;
}

export function CreateIssueModal({ open, onClose, defaultProjectId, defaultStatus = 'TODO', defaultDueDate }: Props) {
  const { projects, members, labels, refreshWorkspaceData } = useWorkspaceStore();
  const { createIssue } = useIssuesStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState(defaultProjectId || projects[0]?.id || '');
  const [status, setStatus] = useState<Status>(defaultStatus);
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [assigneeId, setAssigneeId] = useState('');
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState(defaultDueDate || '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setProjectId(defaultProjectId || projects[0]?.id || '');
      setStatus(defaultStatus);
      setDueDate(defaultDueDate || '');
    }
  }, [open, defaultProjectId, defaultStatus, defaultDueDate, projects]);

  if (!open) return null;

  const toggleLabel = (id: string) => {
    setSelectedLabels((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return toast.error('Vui lòng nhập tiêu đề công việc');
    if (!projectId) return toast.error('Vui lòng chọn hoặc tạo 1 dự án trước');

    setSubmitting(true);
    try {
      const descJson = description.trim()
        ? JSON.stringify({
            type: 'doc',
            content: [{ type: 'paragraph', content: [{ type: 'text', text: description.trim() }] }],
          })
        : null;

      await createIssue({
        projectId,
        title: title.trim(),
        description: descJson,
        status,
        priority,
        assigneeId: assigneeId || null,
        labelIds: selectedLabels,
        startDate: startDate || null,
        dueDate: dueDate || null,
      });
      void refreshWorkspaceData();
      toast.success('Đã tạo công việc mới');
      setTitle('');
      setDescription('');
      setSelectedLabels([]);
      setStartDate('');
      setDueDate('');
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tạo công việc');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="w-full max-w-xl rounded-t-2xl border border-white/10 bg-[#141b2b] p-5 shadow-2xl sm:rounded-2xl max-h-[92vh] overflow-y-auto">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-5 w-5 text-[#E8B07C]" />
            <h2 className="font-display text-lg font-semibold text-white">Tạo công việc mới</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tiêu đề công việc (vd: Hoàn thiện Calendar kéo thả...)"
              className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3.5 py-2.5 text-base font-medium text-white placeholder-slate-500 focus:border-[#E8B07C] focus:outline-none"
            />
          </div>

          <div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả nhanh (bạn có thể chỉnh sửa chi tiết bằng Block Editor sau khi tạo)..."
              className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:border-[#E8B07C] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Dự án</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.icon} {p.name} ({p.key})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Người thực hiện</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              >
                <option value="">Chưa giao</option>
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.user.name} ({m.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Trạng thái</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Status)}
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              >
                {STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Độ ưu tiên</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs text-slate-400">
                <Calendar className="h-3 w-3" /> Ngày bắt đầu
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-xs text-slate-400">
                <Calendar className="h-3 w-3" /> Hạn hoàn thành
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              />
            </div>
          </div>

          {labels.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs text-slate-400">Nhãn phân loại</label>
              <div className="flex flex-wrap gap-1.5">
                {labels.map((l) => {
                  const active = selectedLabels.includes(l.id);
                  return (
                    <button
                      type="button"
                      key={l.id}
                      onClick={() => toggleLabel(l.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                        active ? 'border-white/40 bg-white/15 text-white' : 'border-white/10 bg-[#0b101b] text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: l.color }} />
                      {l.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm text-slate-400 hover:bg-white/5 hover:text-white"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full border border-[#E8B07C] bg-[#E8B07C] px-5 py-2 text-sm font-semibold text-[#0b101b] hover:bg-[#f0be8f] disabled:opacity-50"
            >
              {submitting ? 'Đang tạo...' : 'Tạo công việc'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

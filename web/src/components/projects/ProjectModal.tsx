import { X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { EMOJI_PRESETS, PROJECT_COLORS } from '@/lib/constants';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { Project } from '@/types';

export function ProjectModal({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing?: Project | null;
}) {
  const { createProject, updateProject } = useWorkspaceStore();
  const [name, setName] = useState(editing?.name || '');
  const [key, setKey] = useState(editing?.key || '');
  const [description, setDescription] = useState(editing?.description || '');
  const [icon, setIcon] = useState(editing?.icon || '🚀');
  const [color, setColor] = useState(editing?.color || PROJECT_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !key.trim()) return toast.error('Vui lòng nhập tên và mã dự án');
    setSubmitting(true);
    try {
      if (editing) {
        await updateProject(editing.id, {
          name: name.trim(),
          key: key.trim().toUpperCase(),
          description: description.trim() || null,
          icon,
          color,
        });
        toast.success('Đã cập nhật dự án');
      } else {
        await createProject({
          name: name.trim(),
          key: key.trim().toUpperCase(),
          description: description.trim() || undefined,
          icon,
          color,
        });
        toast.success('Đã tạo dự án mới');
      }
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lỗi lưu dự án');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141b2b] p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-white">
            {editing ? 'Chỉnh sửa dự án' : 'Tạo dự án mới'}
          </h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="mb-1 block text-xs text-slate-400">Tên dự án</label>
              <input
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editing && !key) {
                    const auto = e.target.value
                      .replace(/[^a-zA-Z0-9]/g, '')
                      .toUpperCase()
                      .slice(0, 3);
                    if (auto.length >= 2) setKey(auto);
                  }
                }}
                placeholder="VD: Marketing Q4"
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Mã (Key)</label>
              <input
                value={key}
                onChange={(e) => setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))}
                placeholder="MKT"
                className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 font-mono text-sm uppercase text-[#E8B07C] focus:border-[#E8B07C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Mô tả ngắn</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mục tiêu và phạm vi của dự án..."
              className="w-full rounded-xl border border-white/10 bg-[#0b101b] px-3 py-2 text-sm text-white focus:border-[#E8B07C] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-slate-400">Biểu tượng</label>
            <div className="flex flex-wrap gap-1.5">
              {EMOJI_PRESETS.slice(0, 10).map((em) => (
                <button
                  type="button"
                  key={em}
                  onClick={() => setIcon(em)}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border text-lg transition ${
                    icon === em ? 'border-[#E8B07C] bg-[#E8B07C]/20' : 'border-white/10 bg-[#0b101b] hover:bg-white/5'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-slate-400">Màu đại diện</label>
            <div className="flex items-center gap-2">
              {PROJECT_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full transition ${color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-[#141b2b]' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-xl px-4 py-2 text-sm text-slate-400 hover:text-white">
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#E8B07C] px-5 py-2 text-sm font-semibold text-[#0b101b] hover:bg-[#f0be8f] disabled:opacity-50"
            >
              {submitting ? 'Đang lưu...' : editing ? 'Lưu thay đổi' : 'Tạo dự án'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { FileText, FolderKanban, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StatusIcon } from '@/components/common/Badges';
import { useDocsStore } from '@/store/docsStore';
import { useIssuesStore } from '@/store/issuesStore';
import { useWorkspaceStore } from '@/store/workspaceStore';

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const { issues } = useIssuesStore();
  const { docs } = useDocsStore();
  const { projects } = useWorkspaceStore();

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const q = query.trim().toLowerCase();

  const matchedIssues = useMemo(
    () =>
      issues
        .filter((i) => !q || i.title.toLowerCase().includes(q) || i.identifier.toLowerCase().includes(q))
        .slice(0, 6),
    [issues, q],
  );

  const matchedDocs = useMemo(
    () => docs.filter((d) => !q || d.title.toLowerCase().includes(q)).slice(0, 5),
    [docs, q],
  );

  const matchedProjects = useMemo(
    () =>
      projects
        .filter((p) => !q || p.name.toLowerCase().includes(q) || p.key.toLowerCase().includes(q))
        .slice(0, 4),
    [projects, q],
  );

  if (!open) return null;

  const go = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-4 pt-[12vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#141b2b] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-[#E8B07C]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm công việc (EVO-2), tài liệu Notion, dự án..."
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3">
          {matchedIssues.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Công việc
              </div>
              {matchedIssues.map((iss) => (
                <button
                  key={iss.id}
                  onClick={() => go(`/issues/${iss.id}`)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm hover:bg-white/5"
                >
                  <StatusIcon status={iss.status} className="h-4 w-4 shrink-0" />
                  <span className="font-mono text-xs text-slate-400">{iss.identifier}</span>
                  <span className="flex-1 truncate text-slate-200">{iss.title}</span>
                </button>
              ))}
            </div>
          )}

          {matchedDocs.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Tài liệu (Docs)
              </div>
              {matchedDocs.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => go(`/docs/${doc.id}`)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm hover:bg-white/5"
                >
                  <FileText className="h-4 w-4 shrink-0 text-[#D5EFF4]" />
                  <span>{doc.icon}</span>
                  <span className="flex-1 truncate text-slate-200">{doc.title}</span>
                </button>
              ))}
            </div>
          )}

          {matchedProjects.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Dự án
              </div>
              {matchedProjects.map((proj) => (
                <button
                  key={proj.id}
                  onClick={() => go(`/projects/${proj.id}`)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm hover:bg-white/5"
                >
                  <FolderKanban className="h-4 w-4 shrink-0" style={{ color: proj.color }} />
                  <span>{proj.icon}</span>
                  <span className="flex-1 truncate text-slate-200">{proj.name}</span>
                  <span className="font-mono text-xs text-slate-500">{proj.key}</span>
                </button>
              ))}
            </div>
          )}

          {matchedIssues.length === 0 && matchedDocs.length === 0 && matchedProjects.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-slate-500">
              <Sparkles className="h-5 w-5 text-slate-600" />
              Không tìm thấy kết quả phù hợp cho "{query}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

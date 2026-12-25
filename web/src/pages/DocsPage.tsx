import {
  ChevronDown,
  ChevronRight,
  FilePlus,
  FileText,
  Link2,
  ListTree,
  Palette,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { CommentSection } from '@/components/comments/CommentSection';
import { StatusIcon, UserAvatar } from '@/components/common/Badges';
import { NotionBlockEditor } from '@/components/editor/NotionBlockEditor';
import { DOC_COVERS, EMOJI_PRESETS } from '@/lib/constants';
import { formatRelativeTime } from '@/lib/date';
import { useDocsStore } from '@/store/docsStore';
import { useIssuesStore } from '@/store/issuesStore';
import { useWorkspaceStore } from '@/store/workspaceStore';
import type { DocPage } from '@/types';

export function DocsPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { docs, createDoc, updateDoc, deleteDoc, linkIssue, unlinkIssue } = useDocsStore();
  const { issues } = useIssuesStore();
  const { workspaces, activeWorkspaceId, projects } = useWorkspaceStore();

  const activeWs = workspaces.find((w) => w.id === activeWorkspaceId);
  const canEdit = activeWs?.role !== 'VIEWER';

  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [mobileTreeOpen, setMobileTreeOpen] = useState(false);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [linkIssueOpen, setLinkIssueOpen] = useState(false);

  const selectedDoc = useMemo(() => {
    if (id) return docs.find((d) => d.id === id) ?? docs[0] ?? null;
    return docs[0] ?? null;
  }, [docs, id]);

  const [titleDraft, setTitleDraft] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    if (selectedDoc) {
      setTitleDraft(selectedDoc.title);
      setSaveState('idle');
    }
  }, [selectedDoc?.id]);

  // Auto-expand parents that have children on first load
  useEffect(() => {
    setExpanded((prev) => {
      const next = { ...prev };
      for (const d of docs) {
        if (d.parentId && next[d.parentId] === undefined) next[d.parentId] = true;
      }
      return next;
    });
  }, [docs]);

  const scheduleContentSave = (docId: string, nextContent: string) => {
    if (!canEdit) return;
    setSaveState('saving');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(async () => {
      try {
        await updateDoc(docId, { content: nextContent });
        setSaveState('saved');
      } catch {
        setSaveState('idle');
      }
    }, 650);
  };

  const handleCreate = async (parentId: string | null = null) => {
    try {
      const created = await createDoc({
        title: parentId ? 'Trang con chưa đặt tên' : 'Tài liệu chưa đặt tên',
        icon: parentId ? '📝' : '📄',
        parentId,
      });
      if (parentId) setExpanded((p) => ({ ...p, [parentId]: true }));
      navigate(`/docs/${created.id}`);
      setMobileTreeOpen(false);
      toast.success('Đã tạo trang tài liệu mới');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tạo tài liệu');
    }
  };

  const handleDelete = async (doc: DocPage) => {
    if (!window.confirm(`Xóa tài liệu "${doc.title}"? (Các trang con sẽ được giữ lại)`)) return;
    try {
      await deleteDoc(doc.id);
      toast.success('Đã xóa tài liệu');
      navigate('/docs');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể xóa tài liệu');
    }
  };

  const cycleCover = async () => {
    if (!selectedDoc || !canEdit) return;
    const idx = DOC_COVERS.indexOf(selectedDoc.coverColor || '');
    const nextCover = idx === DOC_COVERS.length - 1 ? null : DOC_COVERS[idx + 1];
    await updateDoc(selectedDoc.id, { coverColor: nextCover });
  };

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return docs;
    return docs.filter((d) => d.title.toLowerCase().includes(q));
  }, [docs, search]);

  const renderTree = (parentId: string | null, depth = 0): React.ReactNode => {
    const items = search.trim()
      ? depth === 0
        ? filteredDocs
        : []
      : docs.filter((d) => (d.parentId ?? null) === parentId);

    return items.map((doc) => {
      const children = docs.filter((c) => c.parentId === doc.id);
      const hasKids = children.length > 0 && !search.trim();
      const isOpen = !!expanded[doc.id];
      const isActive = selectedDoc?.id === doc.id;

      return (
        <div key={doc.id}>
          <div
            style={{ paddingLeft: `${8 + depth * 14}px` }}
            className={`group flex items-center justify-between gap-1 rounded-xl pr-1.5 py-1.5 text-xs transition ${
              isActive
                ? 'bg-[#E8B07C]/15 text-[#E8B07C] font-semibold'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-1">
              {hasKids ? (
                <button
                  onClick={() => setExpanded((p) => ({ ...p, [doc.id]: !p[doc.id] }))}
                  className="rounded p-0.5 text-slate-500 hover:text-white"
                >
                  {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                </button>
              ) : (
                <span className="w-4 shrink-0" />
              )}
              <button
                onClick={() => {
                  navigate(`/docs/${doc.id}`);
                  setMobileTreeOpen(false);
                }}
                className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
              >
                <span>{doc.icon}</span>
                <span className="truncate">{doc.title}</span>
              </button>
            </div>

            {canEdit && (
              <button
                onClick={() => void handleCreate(doc.id)}
                title="Thêm trang con"
                className="rounded p-1 text-slate-500 opacity-0 transition hover:bg-white/10 hover:text-[#E8B07C] group-hover:opacity-100"
              >
                <Plus className="h-3 w-3" />
              </button>
            )}
          </div>

          {hasKids && isOpen && renderTree(doc.id, depth + 1)}
        </div>
      );
    });
  };

  const treePanel = (
    <div className="flex h-full flex-col bg-[#0f1624]">
      <div className="flex items-center justify-between border-b border-white/8 p-3">
        <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
          <FileText className="h-4 w-4 text-[#E8B07C]" /> Tài liệu (Docs)
        </div>
        {canEdit && (
          <button
            onClick={() => void handleCreate(null)}
            title="Tạo trang mới"
            className="inline-flex items-center gap-1 rounded-lg bg-[#E8B07C]/15 px-2.5 py-1 text-xs font-semibold text-[#E8B07C] hover:bg-[#E8B07C]/25"
          >
            <FilePlus className="h-3.5 w-3.5" /> Mới
          </button>
        )}
      </div>

      <div className="p-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm trang tài liệu..."
            className="w-full rounded-xl border border-white/8 bg-[#0b101b] py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-slate-500 focus:border-[#E8B07C] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-0.5">
        {docs.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-slate-500">Chưa có tài liệu nào.</div>
        ) : (
          renderTree(null, 0)
        )}
      </div>
    </div>
  );

  const availableIssuesToLink = selectedDoc
    ? issues.filter((i) => !selectedDoc.linkedIssues.some((l) => l.id === i.id))
    : [];

  return (
    <div className="flex h-[calc(100vh-52px)] lg:h-screen overflow-hidden">
      {/* Desktop Doc Tree Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/8 md:block">{treePanel}</aside>

      {/* Mobile Tree Drawer */}
      {mobileTreeOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="w-72 max-w-[82vw] border-r border-white/10 bg-[#0f1624] pt-safe pb-safe">
            <div className="flex items-center justify-between border-b border-white/8 px-3 py-2">
              <span className="text-xs font-semibold text-slate-300">Cây tài liệu</span>
              <button onClick={() => setMobileTreeOpen(false)} className="p-1 text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="h-[calc(100%-40px)]">{treePanel}</div>
          </div>
          <div className="flex-1 bg-black/60" onClick={() => setMobileTreeOpen(false)} />
        </div>
      )}

      {/* Main Notion Page Editor */}
      <div className="min-w-0 flex-1 overflow-y-auto pb-24 lg:pb-10">
        {/* Mobile tree toggle header */}
        <div className="flex items-center justify-between border-b border-white/8 bg-[#101625] px-4 py-2.5 md:hidden">
          <button
            onClick={() => setMobileTreeOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white"
          >
            <ListTree className="h-3.5 w-3.5 text-[#E8B07C]" /> Cây tài liệu ({docs.length})
          </button>
          {canEdit && (
            <button
              onClick={() => void handleCreate(null)}
              className="inline-flex items-center gap-1 rounded-xl bg-[#E8B07C] px-3 py-1.5 text-xs font-semibold text-[#0b101b]"
            >
              <Plus className="h-3.5 w-3.5" /> Trang mới
            </button>
          )}
        </div>

        {!selectedDoc ? (
          <div className="flex flex-col items-center justify-center py-24 text-center px-4">
            <FileText className="h-12 w-12 text-slate-600" />
            <h2 className="mt-3 font-display text-lg font-bold text-white">Chưa có trang tài liệu nào</h2>
            <p className="mt-1 text-xs text-slate-400">
              Tạo tài liệu dạng block như Notion để lưu đặc tả, biên bản họp và liên kết tới công việc.
            </p>
            {canEdit && (
              <button
                onClick={() => void handleCreate(null)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#E8B07C] px-5 py-2 text-xs font-bold text-[#0b101b]"
              >
                <Plus className="h-4 w-4" /> Tạo trang đầu tiên
              </button>
            )}
          </div>
        ) : (
          <div>
            {/* Cover Banner */}
            {selectedDoc.coverColor && (
              <div className="h-28 w-full sm:h-36" style={{ background: selectedDoc.coverColor }} />
            )}

            <div className="mx-auto max-w-4xl space-y-5 p-4 sm:p-8">
              {/* Top Meta Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <UserAvatar user={selectedDoc.author} size="xs" />
                  <span>{selectedDoc.author.name}</span>
                  <span>·</span>
                  <span>Cập nhật {formatRelativeTime(selectedDoc.updatedAt)}</span>
                  {saveState === 'saving' && <span className="text-[#E8B07C]">· Đang lưu...</span>}
                  {saveState === 'saved' && <span className="text-emerald-400">· Đã lưu tự động</span>}
                </div>

                {canEdit && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      onClick={() => void cycleCover()}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
                    >
                      <Palette className="h-3.5 w-3.5" /> Đổi ảnh bìa
                    </button>
                    <button
                      onClick={() => void handleCreate(selectedDoc.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 hover:text-[#E8B07C]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Trang con
                    </button>
                    <button
                      onClick={() => void handleDelete(selectedDoc)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Xóa
                    </button>
                  </div>
                )}
              </div>

              {/* Icon + Title */}
              <div className="relative flex items-center gap-3">
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => setIconPickerOpen((v) => !v)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#141b2b] text-2xl hover:border-[#E8B07C]/50"
                >
                  {selectedDoc.icon}
                </button>

                {iconPickerOpen && canEdit && (
                  <div className="absolute left-0 top-14 z-30 flex flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-[#161e30] p-2.5 shadow-2xl w-64">
                    {EMOJI_PRESETS.map((em) => (
                      <button
                        key={em}
                        onClick={async () => {
                          setIconPickerOpen(false);
                          await updateDoc(selectedDoc.id, { icon: em });
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-lg hover:bg-white/10"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}

                {canEdit ? (
                  <input
                    value={titleDraft}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    onBlur={() => {
                      const clean = titleDraft.trim();
                      if (clean && clean !== selectedDoc.title) {
                        void updateDoc(selectedDoc.id, { title: clean });
                      } else {
                        setTitleDraft(selectedDoc.title);
                      }
                    }}
                    className="w-full bg-transparent font-display text-2xl font-bold text-white focus:outline-none sm:text-3xl"
                    placeholder="Tiêu đề tài liệu..."
                  />
                ) : (
                  <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{selectedDoc.title}</h1>
                )}
              </div>

              {/* Properties Row: Project + Parent + Linked Issues */}
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/8 bg-[#141b2b]/80 p-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Dự án:</span>
                  <select
                    disabled={!canEdit}
                    value={selectedDoc.projectId || ''}
                    onChange={(e) => void updateDoc(selectedDoc.id, { projectId: e.target.value || null })}
                    className="rounded-lg border border-white/10 bg-[#0b101b] px-2 py-1 text-xs text-white focus:border-[#E8B07C] focus:outline-none"
                  >
                    <option value="">Chung (Workspace)</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.icon} {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Trang cha:</span>
                  <select
                    disabled={!canEdit}
                    value={selectedDoc.parentId || ''}
                    onChange={(e) => void updateDoc(selectedDoc.id, { parentId: e.target.value || null })}
                    className="rounded-lg border border-white/10 bg-[#0b101b] px-2 py-1 text-xs text-white focus:border-[#E8B07C] focus:outline-none"
                  >
                    <option value="">Cấp cao nhất (Root)</option>
                    {docs
                      .filter((d) => d.id !== selectedDoc.id)
                      .map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.icon} {d.title}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Linked Issues (Notion <-> Issue Database Bridge) */}
              <div className="rounded-2xl border border-white/8 bg-[#141b2b]/60 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                    <Link2 className="h-3.5 w-3.5 text-[#7CC6E8]" /> Công việc liên kết ({selectedDoc.linkedIssues.length})
                  </span>
                  {canEdit && (
                    <button
                      onClick={() => setLinkIssueOpen((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2 py-1 text-[11px] text-[#E8B07C] hover:bg-white/10"
                    >
                      <Plus className="h-3 w-3" /> Gắn công việc
                    </button>
                  )}
                </div>

                {linkIssueOpen && canEdit && (
                  <div className="mb-2.5 flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#0b101b] p-2">
                    {availableIssuesToLink.length === 0 ? (
                      <span className="text-[11px] text-slate-500">Đã gắn tất cả công việc hiện có.</span>
                    ) : (
                      availableIssuesToLink.slice(0, 10).map((iss) => (
                        <button
                          key={iss.id}
                          onClick={async () => {
                            await linkIssue(selectedDoc.id, iss.id);
                            setLinkIssueOpen(false);
                            toast.success(`Đã gắn ${iss.identifier} vào tài liệu`);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#141b2b] px-2 py-1 text-[11px] text-slate-200 hover:border-[#E8B07C]"
                        >
                          <StatusIcon status={iss.status} className="h-3 w-3" />
                          <span className="font-mono text-[#E8B07C]">{iss.identifier}</span>
                          <span className="max-w-[160px] truncate">{iss.title}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}

                {selectedDoc.linkedIssues.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Gắn liên kết tới các Issue để theo dõi tiến độ thực thi ngay trong trang tài liệu.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedDoc.linkedIssues.map((iss) => (
                      <div
                        key={iss.id}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0b101b] px-2.5 py-1.5 text-xs"
                      >
                        <StatusIcon status={iss.status} className="h-3.5 w-3.5" />
                        <Link to={`/issues/${iss.id}`} className="font-mono text-[#E8B07C] hover:underline">
                          {iss.identifier}
                        </Link>
                        <Link to={`/issues/${iss.id}`} className="max-w-[200px] truncate text-slate-200 hover:text-white">
                          {iss.title}
                        </Link>
                        {canEdit && (
                          <button
                            onClick={() => void unlinkIssue(selectedDoc.id, iss.id)}
                            className="ml-1 text-slate-500 hover:text-rose-300"
                            title="Bỏ liên kết"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Notion Block Editor */}
              <NotionBlockEditor
                key={selectedDoc.id}
                content={selectedDoc.content}
                editable={canEdit}
                minHeight="320px"
                onChange={(json) => scheduleContentSave(selectedDoc.id, json)}
              />

              {/* Child Pages Cards */}
              {docs.filter((d) => d.parentId === selectedDoc.id).length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Trang con</div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {docs
                      .filter((d) => d.parentId === selectedDoc.id)
                      .map((child) => (
                        <Link
                          key={child.id}
                          to={`/docs/${child.id}`}
                          className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#141b2b] px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:border-[#E8B07C]/50 hover:text-white"
                        >
                          <span className="text-lg">{child.icon}</span>
                          <span className="truncate">{child.title}</span>
                        </Link>
                      ))}
                  </div>
                </div>
              )}

              {/* Comments on Doc */}
              <div className="border-t border-white/10 pt-6">
                <CommentSection docId={selectedDoc.id} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

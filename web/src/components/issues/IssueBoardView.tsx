import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, GripVertical, MessageSquare, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { PriorityIcon, StatusIcon, UserAvatar } from '@/components/common/Badges';
import { STATUSES } from '@/lib/constants';
import { formatShortDate, isOverdue } from '@/lib/date';
import { useIssuesStore } from '@/store/issuesStore';
import type { Issue, Status } from '@/types';

interface Props {
  issues: Issue[];
  canEdit: boolean;
  onQuickCreate: (status: Status) => void;
}

function BoardCardContent({
  issue,
  canEdit,
  onQuickMove,
}: {
  issue: Issue;
  canEdit: boolean;
  onQuickMove?: (status: Status) => void;
}) {
  const overdue = isOverdue(issue.dueDate, issue.status);
  return (
    <div className="rounded-xl border border-white/10 bg-[#182135] p-3 shadow-sm transition hover:border-[#E8B07C]/40">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {canEdit && <GripVertical className="h-3.5 w-3.5 text-slate-500" />}
          <span className="font-mono text-[11px] font-medium text-slate-400">{issue.identifier}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <PriorityIcon priority={issue.priority} className="h-3.5 w-3.5" />
          <UserAvatar user={issue.assignee} size="xs" />
        </div>
      </div>

      <Link
        to={`/issues/${issue.id}`}
        className="mb-2.5 block text-sm font-medium leading-snug text-slate-100 hover:text-[#E8B07C]"
      >
        {issue.title}
      </Link>

      {issue.labels.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-1">
          {issue.labels.map((lb) => (
            <span
              key={lb.id}
              className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-slate-300"
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: lb.color }} />
              {lb.name}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-white/6 pt-2 text-[11px] text-slate-400">
        <div className="flex items-center gap-2">
          {issue.dueDate && (
            <span className={`inline-flex items-center gap-1 ${overdue ? 'text-rose-300 font-medium' : ''}`}>
              <Calendar className="h-3 w-3" />
              {formatShortDate(issue.dueDate)}
            </span>
          )}
          {issue.commentCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {issue.commentCount}
            </span>
          )}
        </div>
        {canEdit && onQuickMove && (
          <select
            aria-label="Chuyển cột"
            value={issue.status}
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) => onQuickMove(e.target.value as Status)}
            className="rounded border border-white/10 bg-[#0b101b] px-1 py-0.5 text-[10px] text-slate-300 focus:border-[#E8B07C] focus:outline-none"
          >
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}

function SortableCard({
  issue,
  canEdit,
  onQuickMove,
}: {
  issue: Issue;
  canEdit: boolean;
  onQuickMove: (status: Status) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: issue.id,
    disabled: !canEdit,
    data: { status: issue.status },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="touch-manipulation">
      <BoardCardContent issue={issue} canEdit={canEdit} onQuickMove={onQuickMove} />
    </div>
  );
}

function BoardColumn({
  status,
  name,
  items,
  canEdit,
  onQuickCreate,
  onQuickMove,
}: {
  status: Status;
  name: string;
  items: Issue[];
  canEdit: boolean;
  onQuickCreate: () => void;
  onQuickMove: (issue: Issue, nextStatus: Status) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `col:${status}` });

  return (
    <div
      ref={setNodeRef}
      className={`flex w-[285px] shrink-0 flex-col rounded-2xl border bg-[#111827]/90 transition sm:w-[300px] ${
        isOver ? 'border-[#E8B07C]/70 bg-[#162036]' : 'border-white/8'
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/6 px-3.5 py-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <StatusIcon status={status} className="h-4 w-4" />
          <span>{name}</span>
          <span className="rounded-full bg-white/8 px-2 py-0.5 text-xs font-normal text-slate-400">
            {items.length}
          </span>
        </div>
        {canEdit && (
          <button
            onClick={onQuickCreate}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/8 hover:text-[#E8B07C]"
            title="Thêm vào cột này"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}
      </div>

      <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-[240px] flex-1 flex-col gap-2.5 p-2.5">
          {items.map((issue) => (
            <SortableCard
              key={issue.id}
              issue={issue}
              canEdit={canEdit}
              onQuickMove={(next) => onQuickMove(issue, next)}
            />
          ))}
          {items.length === 0 && (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-white/8 py-10 text-xs text-slate-500">
              Kéo thẻ vào đây
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

export function IssueBoardView({ issues, canEdit, onQuickCreate }: Props) {
  const { moveIssue } = useIssuesStore();
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
  );

  const activeIssue = activeId ? issues.find((i) => i.id === activeId) ?? null : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over || !canEdit) return;

    const draggedId = String(active.id);
    const overId = String(over.id);
    const dragged = issues.find((i) => i.id === draggedId);
    if (!dragged) return;

    let targetStatus: Status = dragged.status;
    let afterId: string | null = null;
    let beforeId: string | null = null;

    if (overId.startsWith('col:')) {
      targetStatus = overId.slice(4) as Status;
    } else {
      const overIssue = issues.find((i) => i.id === overId);
      if (!overIssue) return;
      targetStatus = overIssue.status;
      const colItems = issues
        .filter((i) => i.status === targetStatus && i.id !== draggedId)
        .sort((a, b) => a.rank.localeCompare(b.rank));
      const idx = colItems.findIndex((i) => i.id === overId);
      if (idx !== -1) {
        afterId = idx > 0 ? colItems[idx - 1].id : null;
        beforeId = colItems[idx].id;
      }
    }

    if (dragged.status === targetStatus && draggedId === overId) return;

    try {
      await moveIssue(draggedId, targetStatus, afterId, beforeId);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể di chuyển thẻ');
    }
  };

  const handleQuickMove = async (issue: Issue, nextStatus: Status) => {
    if (issue.status === nextStatus) return;
    try {
      await moveIssue(issue.id, nextStatus, null, null);
      toast.success(`${issue.identifier} → ${STATUSES.find((s) => s.id === nextStatus)?.name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể chuyển cột');
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={(e) => void handleDragEnd(e)}
    >
      <div className="flex gap-3.5 overflow-x-auto pb-4">
        {STATUSES.map((st) => {
          const items = issues
            .filter((i) => i.status === st.id)
            .sort((a, b) => a.rank.localeCompare(b.rank));
          return (
            <BoardColumn
              key={st.id}
              status={st.id}
              name={st.name}
              items={items}
              canEdit={canEdit}
              onQuickCreate={() => onQuickCreate(st.id)}
              onQuickMove={(iss, next) => void handleQuickMove(iss, next)}
            />
          );
        })}
      </div>

      <DragOverlay>
        {activeIssue ? (
          <div className="w-[285px] rotate-1 opacity-95 shadow-2xl">
            <BoardCardContent issue={activeIssue} canEdit={false} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

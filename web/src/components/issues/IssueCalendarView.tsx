import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { STATUS_MAP } from '@/lib/constants';
import { toDateInputValue } from '@/lib/date';
import { useIssuesStore } from '@/store/issuesStore';
import type { Issue } from '@/types';

interface Props {
  issues: Issue[];
  canEdit: boolean;
  onCreateForDate: (dateStr: string) => void;
}

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function IssueCalendarView({ issues, canEdit, onCreateForDate }: Props) {
  const { updateIssue } = useIssuesStore();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [draggedIssueId, setDraggedIssueId] = useState<string | null>(null);
  const [dropDayKey, setDropDayKey] = useState<string | null>(null);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const days = useMemo(() => {
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday = 0
    const startDate = new Date(year, month, 1 - startOffset);
    return Array.from({ length: 42 }, (_, idx) => {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + idx);
      return d;
    });
  }, [year, month]);

  const byDate = useMemo(() => {
    const map = new Map<string, Issue[]>();
    for (const iss of issues) {
      if (!iss.dueDate) continue;
      const key = toDateInputValue(iss.dueDate);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(iss);
    }
    return map;
  }, [issues]);

  const unscheduled = useMemo(() => issues.filter((i) => !i.dueDate), [issues]);
  const todayKey = toDateInputValue(new Date().toISOString());

  const reschedule = async (issueId: string, targetDateStr: string) => {
    try {
      await updateIssue(issueId, { dueDate: targetDateStr });
      toast.success(`Đã đổi hạn sang ${targetDateStr}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể đổi ngày');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/8 bg-[#141b2b] px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/5"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h3 className="min-w-[140px] text-center font-display text-sm font-semibold text-white">
            Tháng {month + 1} / {year}
          </h3>
          <button
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/5"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-slate-400 sm:inline">
            Kéo thẻ công việc thả vào ngày khác để đổi hạn
          </span>
          <button
            onClick={() => {
              const now = new Date();
              setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
            }}
            className="rounded-xl border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            Hôm nay
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#141b2b]">
        <div className="min-w-[680px]">
          <div className="grid grid-cols-7 border-b border-white/8 bg-[#0f1624]">
            {WEEKDAYS.map((w) => (
              <div key={w} className="px-2 py-2 text-center text-xs font-semibold text-slate-400">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-white/6">
            {days.map((d) => {
              const key = toDateInputValue(d.toISOString());
              const inMonth = d.getMonth() === month;
              const isToday = key === todayKey;
              const dayIssues = byDate.get(key) ?? [];
              const isDropTarget = dropDayKey === key;

              return (
                <div
                  key={key}
                  onDragOver={(e) => {
                    if (!canEdit) return;
                    e.preventDefault();
                    setDropDayKey(key);
                  }}
                  onDragLeave={() => setDropDayKey(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDropDayKey(null);
                    const id = e.dataTransfer.getData('text/plain') || draggedIssueId;
                    if (id && canEdit) void reschedule(id, key);
                    setDraggedIssueId(null);
                  }}
                  className={`group min-h-[112px] p-1.5 transition ${
                    !inMonth ? 'bg-[#0b101b]/50 opacity-55' : ''
                  } ${isDropTarget ? 'bg-[#E8B07C]/15 ring-1 ring-inset ring-[#E8B07C]' : ''}`}
                >
                  <div className="mb-1 flex items-center justify-between px-1">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                        isToday ? 'bg-[#E8B07C] font-bold text-[#0b101b]' : 'text-slate-300'
                      }`}
                    >
                      {d.getDate()}
                    </span>
                    {canEdit && (
                      <button
                        onClick={() => onCreateForDate(key)}
                        title={`Tạo công việc hạn ${key}`}
                        className="rounded p-0.5 text-slate-500 opacity-0 transition hover:bg-white/10 hover:text-[#E8B07C] group-hover:opacity-100"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-1">
                    {dayIssues.map((iss) => {
                      const st = STATUS_MAP[iss.status] ?? STATUS_MAP.TODO;
                      return (
                        <Link
                          key={iss.id}
                          to={`/issues/${iss.id}`}
                          draggable={canEdit}
                          onDragStart={(e) => {
                            setDraggedIssueId(iss.id);
                            e.dataTransfer.setData('text/plain', iss.id);
                          }}
                          className="block truncate rounded-md border px-1.5 py-1 text-[11px] font-medium transition hover:brightness-125"
                          style={{
                            backgroundColor: st.bg,
                            borderColor: `${st.color}40`,
                            color: '#f8fafc',
                          }}
                          title={`${iss.identifier} — ${iss.title}`}
                        >
                          <span className="mr-1 font-mono text-[10px]" style={{ color: st.color }}>
                            {iss.identifier}
                          </span>
                          {iss.title}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {unscheduled.length > 0 && (
        <div className="rounded-2xl border border-white/8 bg-[#141b2b] p-4">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Chưa đặt ngày hạn ({unscheduled.length}) — kéo vào lịch hoặc chọn ngày
          </h4>
          <div className="flex flex-wrap gap-2">
            {unscheduled.map((iss) => (
              <div
                key={iss.id}
                draggable={canEdit}
                onDragStart={(e) => {
                  setDraggedIssueId(iss.id);
                  e.dataTransfer.setData('text/plain', iss.id);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0b101b] px-2.5 py-1.5 text-xs"
              >
                <span className="font-mono text-[11px] text-slate-400">{iss.identifier}</span>
                <Link to={`/issues/${iss.id}`} className="max-w-[180px] truncate text-slate-200 hover:text-[#E8B07C]">
                  {iss.title}
                </Link>
                {canEdit && (
                  <button
                    onClick={() => void reschedule(iss.id, todayKey)}
                    className="rounded bg-[#E8B07C]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#E8B07C] hover:bg-[#E8B07C]/25"
                  >
                    Đặt hôm nay
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

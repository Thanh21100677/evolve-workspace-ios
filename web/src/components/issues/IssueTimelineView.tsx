import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/common/Badges';
import { STATUS_MAP } from '@/lib/constants';
import { addDaysToIso, diffInDays, formatShortDate, toDateInputValue } from '@/lib/date';
import { useIssuesStore } from '@/store/issuesStore';
import type { Issue } from '@/types';

interface Props {
  issues: Issue[];
  canEdit: boolean;
}

const TOTAL_DAYS = 24;
const DAY_WIDTH = 42;

export function IssueTimelineView({ issues, canEdit }: Props) {
  const { updateIssue } = useIssuesStore();
  const [windowStart, setWindowStart] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - 5);
    return d;
  });

  const days = useMemo(() => {
    return Array.from({ length: TOTAL_DAYS }, (_, idx) => {
      const d = new Date(windowStart);
      d.setDate(windowStart.getDate() + idx);
      return d;
    });
  }, [windowStart]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayOffset = diffInDays(windowStart, today);

  const shiftWindow = (delta: number) => {
    setWindowStart((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + delta);
      return d;
    });
  };

  const shiftIssueDates = async (issue: Issue, deltaStart: number, deltaDue: number) => {
    const baseStart = issue.startDate || issue.dueDate || new Date().toISOString();
    const baseDue = issue.dueDate || issue.startDate || new Date().toISOString();
    const nextStart = addDaysToIso(baseStart, deltaStart);
    const nextDue = addDaysToIso(baseDue, deltaDue);

    if (nextDue < nextStart) {
      toast.error('Hạn chót không thể nhỏ hơn ngày bắt đầu');
      return;
    }

    try {
      await updateIssue(issue.id, { startDate: nextStart, dueDate: nextDue });
      toast.success(`${issue.identifier}: ${nextStart} → ${nextDue}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể đổi lịch');
    }
  };

  const handleBarPointerDown = (
    e: React.PointerEvent,
    issue: Issue,
    mode: 'move' | 'resize-end',
  ) => {
    if (!canEdit) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    let deltaDays = 0;

    const onMove = (ev: PointerEvent) => {
      deltaDays = Math.round((ev.clientX - startX) / DAY_WIDTH);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (deltaDays === 0) return;
      if (mode === 'move') void shiftIssueDates(issue, deltaDays, deltaDays);
      else void shiftIssueDates(issue, 0, deltaDays);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const scheduled = useMemo(
    () =>
      [...issues].sort((a, b) => {
        const sa = a.startDate || a.dueDate || '9999-12-31';
        const sb = b.startDate || b.dueDate || '9999-12-31';
        return sa.localeCompare(sb);
      }),
    [issues],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/8 bg-[#141b2b] px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => shiftWindow(-7)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/5"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> 7 ngày
          </button>
          <button
            onClick={() => {
              const d = new Date();
              d.setHours(0, 0, 0, 0);
              d.setDate(d.getDate() - 5);
              setWindowStart(d);
            }}
            className="rounded-lg border border-[#E8B07C]/30 bg-[#E8B07C]/10 px-3 py-1.5 text-xs font-semibold text-[#E8B07C]"
          >
            Hôm nay
          </button>
          <button
            onClick={() => shiftWindow(7)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/5"
          >
            7 ngày <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <span className="text-xs text-slate-400">
          Kéo thanh ngang để dời lịch · kéo mép phải để kéo dài hạn (hoặc dùng nút ±1 ngày)
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#141b2b]">
        <div style={{ minWidth: `${260 + TOTAL_DAYS * DAY_WIDTH}px` }}>
          {/* Timeline Header */}
          <div className="flex border-b border-white/10 bg-[#0f1624]">
            <div className="sticky left-0 z-20 flex w-[260px] shrink-0 items-center border-r border-white/10 bg-[#0f1624] px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Công việc ({scheduled.length})
            </div>
            <div className="flex">
              {days.map((d, idx) => {
                const isToday = idx === todayOffset;
                const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                return (
                  <div
                    key={idx}
                    style={{ width: `${DAY_WIDTH}px` }}
                    className={`flex shrink-0 flex-col items-center justify-center border-r border-white/5 py-1.5 text-[10px] ${
                      isToday
                        ? 'bg-[#E8B07C]/20 font-bold text-[#E8B07C]'
                        : isWeekend
                          ? 'bg-white/[0.02] text-slate-500'
                          : 'text-slate-400'
                    }`}
                  >
                    <span>{d.getDate()}/{d.getMonth() + 1}</span>
                    <span className="text-[9px] opacity-70">
                      {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timeline Rows */}
          <div className="relative divide-y divide-white/6">
            {scheduled.map((issue) => {
              const st = STATUS_MAP[issue.status] ?? STATUS_MAP.TODO;
              const hasDates = Boolean(issue.startDate || issue.dueDate);
              const startD = hasDates ? new Date(issue.startDate || issue.dueDate!) : null;
              const endD = hasDates ? new Date(issue.dueDate || issue.startDate!) : null;

              let leftPx = 0;
              let widthPx = 0;
              let visible = false;

              if (startD && endD) {
                const startOff = diffInDays(windowStart, startD);
                const endOff = Math.max(startOff, diffInDays(windowStart, endD));
                const clampedStart = Math.max(0, startOff);
                const clampedEnd = Math.min(TOTAL_DAYS - 1, endOff);
                if (clampedEnd >= clampedStart) {
                  visible = true;
                  leftPx = clampedStart * DAY_WIDTH + 3;
                  widthPx = (clampedEnd - clampedStart + 1) * DAY_WIDTH - 6;
                }
              }

              return (
                <div key={issue.id} className="flex items-center hover:bg-white/[0.02]">
                  {/* Sticky left cell */}
                  <div className="sticky left-0 z-10 flex w-[260px] shrink-0 items-center justify-between gap-2 border-r border-white/10 bg-[#141b2b] px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/issues/${issue.id}`}
                        className="block truncate text-xs font-medium text-slate-100 hover:text-[#E8B07C]"
                      >
                        <span className="mr-1.5 font-mono text-[10px] text-slate-400">{issue.identifier}</span>
                        {issue.title}
                      </Link>
                      <div className="mt-0.5 text-[10px] text-slate-500">
                        {hasDates
                          ? `${formatShortDate(issue.startDate || issue.dueDate)} → ${formatShortDate(issue.dueDate || issue.startDate)}`
                          : 'Chưa có lịch'}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {canEdit && hasDates && (
                        <>
                          <button
                            onClick={() => void shiftIssueDates(issue, -1, -1)}
                            title="Lùi 1 ngày"
                            className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400 hover:bg-white/10 hover:text-white"
                          >
                            -1d
                          </button>
                          <button
                            onClick={() => void shiftIssueDates(issue, 1, 1)}
                            title="Tiến 1 ngày"
                            className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400 hover:bg-white/10 hover:text-white"
                          >
                            +1d
                          </button>
                        </>
                      )}
                      {canEdit && !hasDates && (
                        <button
                          onClick={() => {
                            const todayStr = toDateInputValue(new Date().toISOString());
                            void updateIssue(issue.id, {
                              startDate: todayStr,
                              dueDate: addDaysToIso(new Date().toISOString(), 3),
                            });
                          }}
                          className="rounded bg-[#E8B07C]/15 px-2 py-0.5 text-[10px] font-medium text-[#E8B07C]"
                        >
                          + Đặt lịch
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Gantt track */}
                  <div
                    className="relative h-12 shrink-0"
                    style={{ width: `${TOTAL_DAYS * DAY_WIDTH}px` }}
                  >
                    {/* Grid columns */}
                    <div className="pointer-events-none absolute inset-0 flex">
                      {days.map((d, idx) => (
                        <div
                          key={idx}
                          style={{ width: `${DAY_WIDTH}px` }}
                          className={`h-full border-r border-white/[0.04] ${
                            d.getDay() === 0 || d.getDay() === 6 ? 'bg-white/[0.015]' : ''
                          }`}
                        />
                      ))}
                    </div>

                    {/* Today vertical line */}
                    {todayOffset >= 0 && todayOffset < TOTAL_DAYS && (
                      <div
                        className="pointer-events-none absolute bottom-0 top-0 z-10 w-[2px] bg-[#E8B07C]/70"
                        style={{ left: `${todayOffset * DAY_WIDTH + DAY_WIDTH / 2}px` }}
                      />
                    )}

                    {/* Gantt bar */}
                    {visible && (
                      <div
                        onPointerDown={(e) => handleBarPointerDown(e, issue, 'move')}
                        style={{
                          left: `${leftPx}px`,
                          width: `${Math.max(widthPx, 28)}px`,
                          backgroundColor: `${st.color}30`,
                          borderColor: `${st.color}90`,
                        }}
                        className={`absolute top-2 z-10 flex h-8 items-center justify-between gap-1.5 rounded-lg border px-2 text-xs font-medium text-white shadow-sm ${
                          canEdit ? 'cursor-grab active:cursor-grabbing' : ''
                        }`}
                        title={`${issue.identifier}: ${issue.title}`}
                      >
                        <div className="flex min-w-0 items-center gap-1.5">
                          <UserAvatar user={issue.assignee} size="xs" />
                          <span className="truncate text-[11px]">{issue.title}</span>
                        </div>
                        {canEdit && (
                          <div
                            onPointerDown={(e) => handleBarPointerDown(e, issue, 'resize-end')}
                            title="Kéo để thay đổi ngày hạn"
                            className="h-5 w-2 shrink-0 cursor-ew-resize rounded-sm bg-white/30 hover:bg-[#E8B07C]"
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

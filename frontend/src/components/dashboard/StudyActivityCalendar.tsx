import { useMemo } from 'react';
import { CalendarClock, CalendarPlus, ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import type { StudyDayActivity, StudySchedule } from '../../types/study';
import { getActivityIntensity, toDateKey } from '../../data/mockActivityData';
import { Card } from '../common/Card';
import { IconButton } from '../common/IconButton';

export interface StudyActivityCalendarProps {
  activityByDate: Record<string, StudyDayActivity>;
  schedules: StudySchedule[];
  selectedDateKey: string | null;
  onSelectDate: (dateKey: string) => void;
  viewedMonth: Date;
  onChangeMonth: (nextMonth: Date) => void;
  todayKey: string;
  streakCount: number;
  streakDates: Set<string>;
  onOpenCreateSchedule: () => void;
  onOpenScheduleList: () => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const INTENSITY_CLASSES: Record<0 | 1 | 2 | 3, string> = {
  0: 'bg-surface-subtle/75 text-ink-secondary hover:bg-border-subtle/70',
  1: 'bg-green-2 text-green-8 hover:bg-green-3/80',
  2: 'bg-green-4 text-green-9 hover:bg-green-5/85',
  3: 'bg-green-6 text-white hover:bg-green-7',
};

interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

export function StudyActivityCalendar({
  activityByDate,
  schedules,
  selectedDateKey,
  onSelectDate,
  viewedMonth,
  onChangeMonth,
  todayKey,
  streakCount,
  streakDates,
  onOpenCreateSchedule,
  onOpenScheduleList,
}: StudyActivityCalendarProps) {
  const year = viewedMonth.getFullYear();
  const month = viewedMonth.getMonth();

  const monthLabel = viewedMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const [todayYear, todayMonth] = todayKey.split('-').map(Number);
  const isViewingCurrentMonth = todayYear === year && todayMonth - 1 === month;

  const schedulesByDate = useMemo(() => {
    const map: Record<string, StudySchedule[]> = {};
    for (const s of schedules) {
      if (!map[s.date]) map[s.date] = [];
      map[s.date].push(s);
    }
    return map;
  }, [schedules]);

  const upcomingCount = useMemo(
    () => schedules.filter((s) => s.status === 'upcoming' && s.date >= todayKey).length,
    [schedules, todayKey],
  );

  const cells = useMemo<CalendarCell[]>(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const list: CalendarCell[] = [];

    // Leading empty padding days from previous month
    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      list.push({
        dateKey: toDateKey(d),
        dayNumber: d.getDate(),
        inCurrentMonth: false,
      });
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      list.push({
        dateKey: toDateKey(d),
        dayNumber: day,
        inCurrentMonth: true,
      });
    }

    // Trailing padding days to complete final row
    const remainder = list.length % 7;
    if (remainder !== 0) {
      const needed = 7 - remainder;
      for (let day = 1; day <= needed; day++) {
        const d = new Date(year, month + 1, day);
        list.push({
          dateKey: toDateKey(d),
          dayNumber: day,
          inCurrentMonth: false,
        });
      }
    }

    return list;
  }, [year, month]);

  const studiedDaysInMonth = useMemo(
    () =>
      cells.filter(
        (c) => c.inCurrentMonth && (activityByDate[c.dateKey]?.cardsReviewed ?? 0) > 0,
      ).length,
    [cells, activityByDate],
  );

  const handlePrevMonth = () => onChangeMonth(new Date(year, month - 1, 1));
  const handleNextMonth = () => onChangeMonth(new Date(year, month + 1, 1));
  const handleJumpToday = () => {
    const now = new Date();
    onChangeMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    onSelectDate(todayKey);
  };

  return (
    <Card padding="md" className="rounded-3xl">
      {/* Header: Title + Streak badge & Schedule CTA */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-black text-ink-primary tracking-tight">
            Study Activity
          </h2>
          <p className="text-xs font-semibold text-ink-secondary">
            {studiedDaysInMonth} active {studiedDaysInMonth === 1 ? 'day' : 'days'} this month
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-green-1 border border-green-3 px-2.5 py-1">
            <Flame className="w-3.5 h-3.5 fill-orange-400 text-orange-500" />
            <span className="text-xs font-extrabold text-green-8">
              {streakCount}-day streak
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenCreateSchedule}
            className="inline-flex items-center gap-1.5 rounded-full bg-green-6 hover:bg-green-7 active:bg-green-8 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>Schedule</span>
          </button>
        </div>
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <IconButton
          icon={<ChevronLeft className="w-4 h-4" />}
          label="Previous month"
          variant="soft"
          size="sm"
          onClick={handlePrevMonth}
        />

        <div className="flex items-center gap-2">
          <span className="text-sm sm:text-base font-extrabold text-ink-primary">
            {monthLabel}
          </span>
          {!isViewingCurrentMonth && (
            <button
              type="button"
              onClick={handleJumpToday}
              className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-[11px] font-bold text-green-7 hover:bg-green-2 transition-colors"
            >
              Today
            </button>
          )}
        </div>

        <IconButton
          icon={<ChevronRight className="w-4 h-4" />}
          label="Next month"
          variant="soft"
          size="sm"
          onClick={handleNextMonth}
        />
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-1.5 mb-1.5">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center text-[11px] font-bold uppercase tracking-wide text-ink-muted py-1"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label={monthLabel}>
        {cells.map((cell) => {
          const activity = activityByDate[cell.dateKey];
          const daySchedules = schedulesByDate[cell.dateKey] ?? [];
          const hasUpcomingSchedule = daySchedules.some((s) => s.status === 'upcoming');
          const hasCompletedScheduleOnly =
            daySchedules.length > 0 && !hasUpcomingSchedule;
          const intensity = getActivityIntensity(activity);
          const isToday = cell.dateKey === todayKey;
          const isSelected = cell.dateKey === selectedDateKey;
          const isStreakDay = streakDates.has(cell.dateKey);

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() => onSelectDate(cell.dateKey)}
              aria-label={`${cell.dateKey}${activity ? `, ${activity.cardsReviewed} cards reviewed` : ''}${daySchedules.length > 0 ? `, ${daySchedules.length} scheduled` : ''}`}
              aria-pressed={isSelected}
              className={[
                'relative flex flex-col items-center justify-center h-10 sm:h-11 rounded-xl text-xs sm:text-sm font-extrabold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                cell.inCurrentMonth
                  ? INTENSITY_CLASSES[intensity]
                  : 'bg-transparent text-ink-muted/45 hover:bg-surface-subtle/50',
                isToday ? 'border-2 border-ink-primary' : 'border border-transparent',
                isSelected ? 'ring-2 ring-green-7 ring-offset-2 ring-offset-white' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {/* Scheduled session indicator (top-right dot) */}
              {cell.inCurrentMonth && hasUpcomingSchedule && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-1 h-2 w-2 rounded-full bg-arcade-gold ring-2 ring-white"
                />
              )}
              {cell.inCurrentMonth && hasCompletedScheduleOnly && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-1 h-2 w-2 rounded-full bg-green-7 ring-2 ring-white"
                />
              )}

              <span>{cell.dayNumber}</span>

              {isStreakDay && cell.inCurrentMonth && (
                <span
                  aria-hidden="true"
                  className={[
                    'mt-0.5 h-1 w-1 rounded-full',
                    intensity === 3 ? 'bg-white' : 'bg-green-8',
                  ].join(' ')}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend + View All Plans Trigger */}
      <div className="mt-4 pt-3.5 border-t border-border-subtle space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-ink-muted">
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            <span className="h-3.5 w-3.5 rounded bg-surface-subtle border border-border-subtle" />
            <span className="h-3.5 w-3.5 rounded bg-green-2" />
            <span className="h-3.5 w-3.5 rounded bg-green-4" />
            <span className="h-3.5 w-3.5 rounded bg-green-6" />
            <span>More</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-arcade-gold" />
              Scheduled
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded border-2 border-ink-primary" />
              Today
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-green-8" />
              Streak
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenScheduleList}
          className="w-full flex items-center justify-between gap-2 rounded-2xl bg-surface-subtle/80 hover:bg-green-2/50 border border-border-subtle px-3.5 py-2.5 text-xs font-bold text-ink-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6"
        >
          <span className="inline-flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-green-7" />
            <span>
              {upcomingCount > 0
                ? `${upcomingCount} upcoming study ${upcomingCount === 1 ? 'plan' : 'plans'}`
                : 'View study plans'}
            </span>
          </span>
          <span className="font-extrabold text-green-7">Manage →</span>
        </button>
      </div>
    </Card>
  );
}

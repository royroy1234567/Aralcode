import { useMemo, useState } from 'react';
import { Calendar, CalendarPlus, Clock, Pencil, Play, Trash2 } from 'lucide-react';
import type { StudyDeck, StudySchedule } from '../../types/study';
import { formatTimeLabel } from '../../data/mockActivityData';
import { Badge } from '../common/Badge';
import { BottomSheet } from '../common/BottomSheet';
import { Button } from '../common/Button';
import { IconButton } from '../common/IconButton';
import { Tabs, type TabItem } from '../common/Tabs';

export interface ScheduleListSheetProps {
  isOpen: boolean;
  onClose: () => void;
  schedules: StudySchedule[];
  decks: StudyDeck[];
  todayKey: string;
  onCreateNew: () => void;
  onStartReview: (schedule: StudySchedule) => void;
  onEdit: (schedule: StudySchedule) => void;
  onDelete: (scheduleId: string) => void;
}

type ScheduleFilter = 'upcoming' | 'past';

function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function ScheduleListSheet({
  isOpen,
  onClose,
  schedules,
  decks,
  todayKey,
  onCreateNew,
  onStartReview,
  onEdit,
  onDelete,
}: ScheduleListSheetProps) {
  const [filter, setFilter] = useState<ScheduleFilter>('upcoming');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const upcomingList = useMemo(
    () =>
      schedules
        .filter((s) => s.status === 'upcoming' && s.date >= todayKey)
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    [schedules, todayKey],
  );

  const pastOrCompletedList = useMemo(
    () =>
      schedules
        .filter((s) => s.status === 'completed' || s.date < todayKey)
        .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)),
    [schedules, todayKey],
  );

  const visibleList = filter === 'upcoming' ? upcomingList : pastOrCompletedList;

  const tabs: TabItem<ScheduleFilter>[] = [
    { id: 'upcoming', label: `Upcoming (${upcomingList.length})` },
    { id: 'past', label: `Completed / Past (${pastOrCompletedList.length})` },
  ];

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={() => {
        setConfirmDeleteId(null);
        onClose();
      }}
      title="Study Plans"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1">
            <Tabs items={tabs} activeTab={filter} onChange={setFilter} />
          </div>
        </div>

        <Button
          variant="primary"
          size="md"
          fullWidth
          leftIcon={<CalendarPlus className="w-4 h-4" />}
          onClick={onCreateNew}
        >
          Create Study Plan
        </Button>

        {visibleList.length === 0 ? (
          <div className="rounded-2xl bg-white border border-border-subtle p-6 text-center shadow-soft">
            <p className="text-sm font-extrabold text-ink-primary">
              {filter === 'upcoming' ? 'No upcoming study plans' : 'No completed or past plans'}
            </p>
            <p className="mt-1 text-xs font-medium text-ink-secondary">
              {filter === 'upcoming'
                ? 'Schedule a review session to stay consistent with your decks.'
                : 'Completed and past study sessions will appear here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {visibleList.map((schedule) => {
              const deck = decks.find((d) => d.id === schedule.deckId);
              const isCompleted = schedule.status === 'completed';
              const isConfirmingDelete = confirmDeleteId === schedule.id;

              return (
                <div
                  key={schedule.id}
                  className="rounded-2xl bg-white border border-border-subtle p-3.5 shadow-soft space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1 text-xs font-bold text-ink-secondary">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatShortDate(schedule.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {formatTimeLabel(schedule.time)}
                        </span>
                        {isCompleted ? (
                          <Badge variant="mastered">Completed</Badge>
                        ) : schedule.date < todayKey ? (
                          <Badge variant="neutral">Past</Badge>
                        ) : (
                          <Badge variant="due">Upcoming</Badge>
                        )}
                      </div>

                      <p className="text-sm font-extrabold text-ink-primary truncate">
                        {schedule.title}
                      </p>

                      {deck && (
                        <div className="mt-1 flex items-center gap-1.5">
                          <Badge variant="category" category={deck.category}>
                            {deck.category}
                          </Badge>
                          <span className="text-xs font-semibold text-ink-secondary truncate">
                            {deck.title}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <IconButton
                        icon={<Pencil className="w-3.5 h-3.5" />}
                        label="Edit schedule"
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(schedule)}
                      />
                      <IconButton
                        icon={<Trash2 className="w-3.5 h-3.5" />}
                        label="Delete schedule"
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmDeleteId(schedule.id)}
                      />
                    </div>
                  </div>

                  {isConfirmingDelete ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-status-error-soft border border-status-error/25 px-3 py-2">
                      <span className="text-xs font-bold text-status-error">
                        Delete this study plan?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDelete(schedule.id);
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ) : (
                    deck && (
                      <Button
                        variant={isCompleted ? 'outline' : 'primary'}
                        size="sm"
                        fullWidth
                        leftIcon={<Play className="w-3.5 h-3.5 fill-current" />}
                        onClick={() => onStartReview(schedule)}
                      >
                        {isCompleted ? 'Review Again' : 'Start Review'}
                      </Button>
                    )
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </BottomSheet>
  );
}

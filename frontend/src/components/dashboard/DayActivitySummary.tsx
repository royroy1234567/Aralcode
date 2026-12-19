import { useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  FolderOpen,
  Layers,
  Pencil,
  Play,
  Trash2,
} from 'lucide-react';
import type { StudyDayActivity, StudyDeck, StudySchedule } from '../../types/study';
import { formatTimeLabel } from '../../data/mockActivityData';
import { Badge } from '../common/Badge';
import { BottomSheet } from '../common/BottomSheet';
import { Button } from '../common/Button';
import { IconButton } from '../common/IconButton';

export interface DayActivitySummaryProps {
  isOpen: boolean;
  onClose: () => void;
  dateKey: string | null;
  todayKey: string;
  isToday: boolean;
  activity?: StudyDayActivity;
  schedules: StudySchedule[];
  decks: StudyDeck[];
  onAddScheduleForDate: (dateKey: string) => void;
  onStartScheduledReview: (schedule: StudySchedule) => void;
  onEditSchedule: (schedule: StudySchedule) => void;
  onDeleteSchedule: (scheduleId: string) => void;
}

function formatDisplayDate(dateKey: string): string {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const date = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function DayActivitySummary({
  isOpen,
  onClose,
  dateKey,
  todayKey,
  isToday,
  activity,
  schedules,
  decks,
  onAddScheduleForDate,
  onStartScheduledReview,
  onEditSchedule,
  onDeleteSchedule,
}: DayActivitySummaryProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const formattedDate = dateKey ? formatDisplayDate(dateKey) : '';
  const hasActivity = Boolean(activity && activity.cardsReviewed > 0);

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={() => {
        setConfirmDeleteId(null);
        onClose();
      }}
      title="Study Details"
    >
      {dateKey && (
        <div className="space-y-5">
          {/* Selected Date Row */}
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 border border-border-subtle shadow-soft">
            <div className="flex items-center gap-2.5 min-w-0">
              <CalendarDays className="w-4 h-4 text-green-7 shrink-0" />
              <span className="text-sm font-extrabold text-ink-primary truncate">
                {formattedDate}
              </span>
            </div>
            {isToday && <Badge variant="due">Today</Badge>}
          </div>

          {/* Section 1: Scheduled Study Plans */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-ink-secondary" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink-secondary">
                  Scheduled Study Plans
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onAddScheduleForDate(dateKey)}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-green-7 hover:text-green-8 transition-colors"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Schedule</span>
              </button>
            </div>

            {schedules.length === 0 ? (
              <div className="rounded-2xl bg-white border border-dashed border-border-subtle px-4 py-4 text-center">
                <p className="text-xs font-semibold text-ink-secondary">
                  No review scheduled for this day.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {schedules.map((schedule) => {
                  const deck = decks.find((d) => d.id === schedule.deckId);
                  const isCompleted = schedule.status === 'completed';
                  const isPast = !isCompleted && schedule.date < todayKey;
                  const isConfirmingDelete = confirmDeleteId === schedule.id;

                  return (
                    <div
                      key={schedule.id}
                      className="rounded-2xl bg-white border border-border-subtle p-3.5 shadow-soft space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-ink-secondary">
                              <Clock className="w-3.5 h-3.5" />
                              {formatTimeLabel(schedule.time)}
                            </span>
                            {isCompleted ? (
                              <Badge variant="mastered">Completed</Badge>
                            ) : isPast ? (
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
                            onClick={() => onEditSchedule(schedule)}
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
                                onDeleteSchedule(schedule.id);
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
                            onClick={() => onStartScheduledReview(schedule)}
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
          </section>

          {/* Section 2: Study Activity Record */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink-secondary">
              Study Activity
            </h3>

            {!hasActivity || !activity ? (
              <div className="rounded-2xl bg-white border border-border-subtle px-5 py-6 text-center shadow-soft">
                <p className="text-sm font-extrabold text-ink-primary">
                  No study activity on this day.
                </p>
                <p className="mt-1 text-xs font-medium text-ink-secondary">
                  {isToday
                    ? 'Review a few cards today to start building your study log.'
                    : 'Tap any highlighted date on the calendar to view past study details.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white border border-border-subtle p-3.5 shadow-soft">
                    <div className="flex items-center gap-1.5 text-ink-secondary mb-1">
                      <BookOpen className="w-4 h-4" />
                      <span className="text-xs font-bold">Cards Reviewed</span>
                    </div>
                    <p className="text-2xl font-black text-ink-primary">{activity.cardsReviewed}</p>
                  </div>

                  <div className="rounded-2xl bg-white border border-border-subtle p-3.5 shadow-soft">
                    <div className="flex items-center gap-1.5 text-green-7 mb-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-xs font-bold">Cards Mastered</span>
                    </div>
                    <p className="text-2xl font-black text-ink-primary">{activity.cardsMastered}</p>
                  </div>

                  <div className="rounded-2xl bg-white border border-border-subtle p-3.5 shadow-soft">
                    <div className="flex items-center gap-1.5 text-ink-secondary mb-1">
                      <Clock className="w-4 h-4" />
                      <span className="text-xs font-bold">Study Duration</span>
                    </div>
                    <p className="text-2xl font-black text-ink-primary">
                      {activity.durationMinutes}{' '}
                      <span className="text-sm font-bold text-ink-secondary">min</span>
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-border-subtle p-3.5 shadow-soft">
                    <div className="flex items-center gap-1.5 text-ink-secondary mb-1">
                      <Layers className="w-4 h-4" />
                      <span className="text-xs font-bold">Sessions</span>
                    </div>
                    <p className="text-2xl font-black text-ink-primary">
                      {activity.sessionsCompleted}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-border-subtle p-4 shadow-soft">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-1.5 text-ink-secondary">
                      <FolderOpen className="w-4 h-4" />
                      <span className="text-xs font-extrabold uppercase tracking-wider">
                        Decks Studied
                      </span>
                    </div>
                    <span className="text-xs font-bold text-ink-muted">
                      {activity.decksStudied.length}{' '}
                      {activity.decksStudied.length === 1 ? 'deck' : 'decks'}
                    </span>
                  </div>

                  {activity.decksStudied.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {activity.decksStudied.map((deckName) => (
                        <Badge key={deckName} variant="mastered" className="px-3 py-1 text-xs">
                          {deckName}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs font-medium text-ink-secondary">
                      No deck details recorded.
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </BottomSheet>
  );
}

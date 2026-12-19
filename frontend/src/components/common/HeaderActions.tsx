import { Bell, CircleDollarSign } from 'lucide-react';

export interface HeaderActionsProps {
  points: number;
  unreadNotificationsCount: number;
  onNotificationsClick: () => void;
}

export function HeaderActions({
  points,
  unreadNotificationsCount,
  onNotificationsClick,
}: HeaderActionsProps) {
  const hasUnread = unreadNotificationsCount > 0;

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <div
        aria-label={`${points} coins`}
        className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-3.5 border border-border-subtle shadow-soft"
      >
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-green-2">
          <CircleDollarSign className="w-4 h-4 text-amber-500" />
        </span>
        <span className="text-sm font-extrabold text-ink-primary">{points}</span>
      </div>

      <button
        type="button"
        onClick={onNotificationsClick}
        aria-label={
          hasUnread
            ? `Notifications (${unreadNotificationsCount} unread)`
            : 'Notifications'
        }
        className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-ink-primary border border-border-subtle shadow-soft transition-colors duration-150 hover:bg-surface-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 focus-visible:ring-offset-2 focus-visible:ring-offset-green-1"
      >
        <Bell className="w-5 h-5" />
        {hasUnread && (
          <span
            aria-hidden="true"
            className="absolute top-2.5 right-2.5 h-2.5 w-2.5 rounded-full bg-green-6 ring-2 ring-white"
          />
        )}
      </button>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Bell, CheckCheck, ChevronLeft } from 'lucide-react';
import type { AppNotification } from '../types/study';
import { Button } from '../components/common/Button';
import { IconButton } from '../components/common/IconButton';
import { Tabs, type TabItem } from '../components/common/Tabs';

export interface NotificationsPageProps {
  notifications: AppNotification[];
  onBack: () => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
}

type NotificationFilter = 'all' | 'unread';

export function NotificationsPage({
  notifications,
  onBack,
  onMarkAsRead,
  onMarkAllAsRead,
}: NotificationsPageProps) {
  const [filter, setFilter] = useState<NotificationFilter>('all');

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const visibleNotifications = useMemo(
    () => (filter === 'unread' ? notifications.filter((n) => !n.read) : notifications),
    [notifications, filter],
  );

  const tabItems: TabItem<NotificationFilter>[] = [
    { id: 'all', label: `All (${notifications.length})` },
    { id: 'unread', label: `Unread (${unreadCount})` },
  ];

  return (
    <div className="min-h-screen bg-green-1 pb-28">
      <main className="mx-auto w-full max-w-3xl px-4 pt-5 sm:px-6 sm:pt-8 space-y-5">
        {/* Page Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <IconButton
              icon={<ChevronLeft className="w-5 h-5 stroke-[2.5]" />}
              label="Back to home"
              variant="soft"
              size="md"
              onClick={onBack}
            />
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-black text-ink-primary tracking-tight truncate">
                Notifications
              </h1>
              <p className="text-xs font-semibold text-ink-secondary">
                {unreadCount > 0
                  ? `${unreadCount} unread ${unreadCount === 1 ? 'update' : 'updates'}`
                  : 'You are all caught up'}
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<CheckCheck className="w-4 h-4 text-green-7" />}
              onClick={onMarkAllAsRead}
            >
              Mark all read
            </Button>
          )}
        </header>

        {/* Filter Tabs */}
        <Tabs items={tabItems} activeTab={filter} onChange={setFilter} />

        {/* Notification List */}
        {visibleNotifications.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-soft border border-border-subtle">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-subtle text-ink-muted">
              <Bell className="w-5 h-5" />
            </div>
            <p className="text-base font-extrabold text-ink-primary">
              {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            </p>
            <p className="mt-1 text-xs font-medium text-ink-secondary">
              {filter === 'unread'
                ? 'You have read all your recent study updates.'
                : 'Study reminders, streak alerts, and milestones will appear here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleNotifications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onMarkAsRead(item.id)}
                className={[
                  'w-full text-left rounded-2xl p-4 border shadow-soft transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                  item.read
                    ? 'bg-white border-border-subtle hover:bg-surface-subtle/60'
                    : 'bg-green-2/40 border-green-3 hover:bg-green-2/65',
                ].join(' ')}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={[
                      'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                      item.read
                        ? 'bg-surface-subtle text-ink-secondary'
                        : 'bg-green-2 text-green-7',
                    ].join(' ')}
                  >
                    <Bell className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {!item.read && (
                          <span
                            className="h-2 w-2 rounded-full bg-green-6 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <p className="text-sm sm:text-base font-extrabold text-ink-primary truncate">
                          {item.title}
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold text-ink-muted shrink-0 pt-0.5">
                        {item.timeAgo}
                      </span>
                    </div>

                    <p className="mt-1 text-xs sm:text-sm font-medium text-ink-secondary leading-relaxed">
                      {item.message}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

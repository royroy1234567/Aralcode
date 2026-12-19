import { Bell, CheckCheck } from 'lucide-react';
import type { AppNotification } from '../../types/study';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

export interface NotificationsPanelProps {
  isOpen: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
}

export function NotificationsPanel({
  isOpen,
  notifications,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
}: NotificationsPanelProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Notifications"
      subtitle={
        unreadCount > 0
          ? `${unreadCount} unread ${unreadCount === 1 ? 'update' : 'updates'}`
          : 'You are all caught up'
      }
    >
      {unreadCount > 0 && (
        <div className="mb-3 flex justify-end">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<CheckCheck className="w-4 h-4 text-green-7" />}
            onClick={onMarkAllAsRead}
          >
            Mark all as read
          </Button>
        </div>
      )}

      {notifications.length === 0 ? (
        <div className="rounded-2xl bg-white p-6 text-center border border-border-subtle">
          <Bell className="w-6 h-6 text-ink-muted mx-auto mb-2" />
          <p className="text-sm font-bold text-ink-primary">No notifications yet</p>
          <p className="mt-1 text-xs text-ink-secondary">
            Study reminders and streak milestones will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onMarkAsRead(item.id)}
              className={[
                'w-full text-left rounded-2xl p-3.5 border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                item.read
                  ? 'bg-white border-border-subtle hover:bg-surface-subtle/60'
                  : 'bg-green-2/40 border-green-3 hover:bg-green-2/70',
              ].join(' ')}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {!item.read && (
                    <span className="h-2 w-2 rounded-full bg-green-6 shrink-0" aria-hidden="true" />
                  )}
                  <p className="text-sm font-extrabold text-ink-primary truncate">{item.title}</p>
                </div>
                <span className="text-[11px] font-semibold text-ink-muted shrink-0">
                  {item.timeAgo}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-ink-secondary leading-relaxed">
                {item.message}
              </p>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}

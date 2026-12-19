import { AralcadeLogo } from './AralcadeLogo';
import { HeaderActions } from './HeaderActions';

export interface AppTopBarProps {
  points: number;
  unreadNotificationsCount: number;
  onNotificationsClick: () => void;
  onLogoClick?: () => void;
}

export function AppTopBar({
  points,
  unreadNotificationsCount,
  onNotificationsClick,
  onLogoClick,
}: AppTopBarProps) {
  return (
    <div className="w-full bg-green-1">
      <div className="mx-auto w-full max-w-5xl px-4 pt-5 pb-1 sm:px-6 sm:pt-6 flex items-center justify-between gap-3">
        {onLogoClick ? (
          <button
            type="button"
            onClick={onLogoClick}
            aria-label="Go to Home"
            className="rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6"
          >
            <AralcadeLogo variant="horizontal" tone="light" size="sm" />
          </button>
        ) : (
          <AralcadeLogo variant="horizontal" tone="light" size="sm" />
        )}

        <HeaderActions
          points={points}
          unreadNotificationsCount={unreadNotificationsCount}
          onNotificationsClick={onNotificationsClick}
        />
      </div>
    </div>
  );
}

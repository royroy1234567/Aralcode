import { BookOpen, Home, Layers, Plus, User } from 'lucide-react';
import type { NavTabId } from '../../types/study';

export interface BottomNavProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  onAddClick: () => void;
}

interface NavButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}

function NavButton({ label, isActive, onClick, icon }: NavButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={[
        'group flex flex-col items-center justify-center gap-1 py-2 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 focus-visible:rounded-xl',
        isActive ? 'text-green-7' : 'text-ink-muted hover:text-ink-primary',
      ].join(' ')}
    >
      <span
        className={[
          'relative flex h-7 w-7 items-center justify-center rounded-xl transition-colors duration-150',
          isActive ? 'bg-green-2/75 text-green-7' : 'bg-transparent',
        ].join(' ')}
      >
        {icon}
      </span>
      <span
        className={[
          'text-[11px] leading-none tracking-tight transition-colors duration-150',
          isActive ? 'font-extrabold text-green-7' : 'font-semibold',
        ].join(' ')}
      >
        {label}
      </span>
    </button>
  );
}

export function BottomNav({ activeTab, onSelectTab, onAddClick }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-border-subtle shadow-[0_-4px_16px_-4px_rgba(41,41,41,0.06)] pb-[env(safe-area-inset-bottom)] md:bottom-4 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-lg md:rounded-2xl md:border md:shadow-elevated md:pb-0"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-end px-2 pt-1 pb-1.5">
        <NavButton
          label="Home"
          isActive={activeTab === 'home'}
          onClick={() => onSelectTab('home')}
          icon={<Home className="w-5 h-5" />}
        />

        <NavButton
          label="Learn"
          isActive={activeTab === 'learn'}
          onClick={() => onSelectTab('learn')}
          icon={<BookOpen className="w-5 h-5" />}
        />

        {/* Center elevated Add (+) button */}
        <div className="flex flex-col items-center justify-end pb-1">
          <button
            type="button"
            onClick={onAddClick}
            aria-label="Add new study deck"
            className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-green-6 text-white shadow-fab ring-4 ring-green-1 transition-all duration-150 hover:bg-green-7 hover:-translate-y-0.5 active:scale-95 active:bg-green-8 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 focus-visible:ring-offset-2"
          >
            <Plus className="w-6 h-6 stroke-[2.75]" />
          </button>
          <span className="mt-1 text-[11px] font-bold leading-none text-ink-secondary">Add</span>
        </div>

        <NavButton
          label="Decks"
          isActive={activeTab === 'decks'}
          onClick={() => onSelectTab('decks')}
          icon={<Layers className="w-5 h-5" />}
        />

        <NavButton
          label="Profile"
          isActive={activeTab === 'profile'}
          onClick={() => onSelectTab('profile')}
          icon={<User className="w-5 h-5" />}
        />
      </div>
    </nav>
  );
}

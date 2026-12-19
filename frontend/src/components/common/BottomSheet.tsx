import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { IconButton } from './IconButton';

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export function BottomSheet({ isOpen, onClose, title, children }: BottomSheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <div
      className={[
        'fixed inset-0 z-50 flex flex-col justify-end md:items-center md:justify-center bg-black/45 backdrop-blur-[2px] transition-opacity duration-200 ease-out',
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
      ].join(' ')}
      role="dialog"
      aria-modal={isOpen}
      aria-hidden={!isOpen}
      aria-label={title}
      onClick={isOpen ? onClose : undefined}
    >
      <div
        className={[
          'w-full md:max-w-xl max-h-[92vh] flex flex-col rounded-t-[28px] md:rounded-3xl bg-green-1 shadow-elevated border-t md:border border-border-subtle overflow-hidden transition-all duration-300 ease-out',
          isOpen
            ? 'translate-y-0 md:scale-100 opacity-100'
            : 'translate-y-full md:translate-y-6 md:scale-95 opacity-0',
        ].join(' ')}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 md:hidden">
          <div className="h-1.5 w-12 rounded-full bg-border-subtle" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-center justify-between px-5 pt-3 pb-3 sm:px-6">
          <h2 className="text-2xl font-extrabold text-ink-primary tracking-tight">{title}</h2>
          <IconButton
            icon={<X className="w-5 h-5" />}
            label="Close sheet"
            size="md"
            onClick={onClose}
            tabIndex={isOpen ? 0 : -1}
          />
        </div>

        {/* Scrollable Content with mobile safe-area clearance */}
        <div className="overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">
          {children}
        </div>
      </div>
    </div>
  );
}

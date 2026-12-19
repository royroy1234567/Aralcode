import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

export interface SettingsSectionProps {
  title: string;
  children: ReactNode;
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <section className="space-y-2">
      <h2 className="px-1 text-xs font-extrabold uppercase tracking-wider text-ink-muted">
        {title}
      </h2>
      <div className="rounded-3xl bg-white border border-border-subtle shadow-soft divide-y divide-border-subtle overflow-hidden">
        {children}
      </div>
    </section>
  );
}

export interface SettingsRowProps {
  icon: ReactNode;
  title: string;
  description?: string;
  valueLabel?: string;
  tone?: 'default' | 'danger';
  onClick?: () => void;
}

export function SettingsRow({
  icon,
  title,
  description,
  valueLabel,
  tone = 'default',
  onClick,
}: SettingsRowProps) {
  const isDanger = tone === 'danger';
  const isClickable = Boolean(onClick);

  const content = (
    <>
      <span
        className={[
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
          isDanger
            ? 'bg-status-error-soft text-status-error'
            : 'bg-surface-subtle text-ink-secondary',
        ].join(' ')}
      >
        {icon}
      </span>

      <div className="flex-1 min-w-0 text-left">
        <p
          className={[
            'text-sm font-extrabold truncate',
            isDanger ? 'text-status-error' : 'text-ink-primary',
          ].join(' ')}
        >
          {title}
        </p>
        {description && (
          <p className="text-xs font-medium text-ink-secondary leading-snug mt-0.5">
            {description}
          </p>
        )}
      </div>

      {valueLabel && (
        <span className="text-xs font-bold text-ink-muted shrink-0 max-w-[120px] truncate">
          {valueLabel}
        </span>
      )}

      {isClickable && <ChevronRight className="w-4 h-4 text-ink-muted shrink-0" />}
    </>
  );

  if (!isClickable) {
    return <div className="flex items-center gap-3 px-4 py-3.5">{content}</div>;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-surface-subtle/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-6"
    >
      {content}
    </button>
  );
}

export interface SettingsToggleRowProps {
  icon: ReactNode;
  title: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function SettingsToggleRow({
  icon,
  title,
  description,
  checked,
  onChange,
}: SettingsToggleRowProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-ink-secondary">
        {icon}
      </span>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-extrabold text-ink-primary">{title}</p>
        {description && (
          <p className="text-xs font-medium text-ink-secondary leading-snug mt-0.5">
            {description}
          </p>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={[
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 focus-visible:ring-offset-2',
          checked ? 'bg-green-6' : 'bg-disabled',
        ].join(' ')}
      >
        <span
          className={[
            'inline-block h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200',
            checked ? 'translate-x-5' : 'translate-x-0',
          ].join(' ')}
        />
      </button>
    </div>
  );
}

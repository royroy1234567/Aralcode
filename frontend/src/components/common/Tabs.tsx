export interface TabItem<T extends string = string> {
  id: T;
  label: string;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  className?: string;
}

export function Tabs<T extends string = string>({
  items,
  activeTab,
  onChange,
  className = '',
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={[
        'grid gap-1 rounded-2xl bg-surface-subtle border border-border-subtle p-1.5',
        items.length === 2 ? 'grid-cols-2' : items.length === 3 ? 'grid-cols-3' : 'flex',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {items.map((item) => {
        const isActive = item.id === activeTab;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={[
              'rounded-xl px-2.5 py-2.5 text-xs sm:text-sm font-extrabold transition-all duration-150 truncate focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
              isActive
                ? 'bg-green-6 text-white shadow-sm'
                : 'text-ink-secondary hover:text-ink-primary hover:bg-white/70',
            ].join(' ')}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

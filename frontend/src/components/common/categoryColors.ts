interface CategoryColor {
  badgeBackground: string;
  badgeText: string;
  progressStroke: string;
}

const CATEGORY_COLORS: Record<string, CategoryColor> = {
  ENGLISH: {
    badgeBackground: '#dbeafe',
    badgeText: '#1e40af',
    progressStroke: '#2563eb',
  },
  CHEMISTRY: {
    badgeBackground: '#ede9fe',
    badgeText: '#5b21b6',
    progressStroke: '#7c3aed',
  },
  BIOLOGY: {
    badgeBackground: '#d1fae5',
    badgeText: '#065f46',
    progressStroke: '#059669',
  },
  HISTORY: {
    badgeBackground: '#fef3c7',
    badgeText: '#92400e',
    progressStroke: '#d97706',
  },
};

const DEFAULT_CATEGORY_COLOR: CategoryColor = {
  badgeBackground: 'var(--surface-subtle)',
  badgeText: 'var(--ink-secondary)',
  progressStroke: 'var(--green-6)',
};

export function getCategoryColor(category?: string): CategoryColor {
  return category
    ? CATEGORY_COLORS[category.trim().toUpperCase()] ?? DEFAULT_CATEGORY_COLOR
    : DEFAULT_CATEGORY_COLOR;
}

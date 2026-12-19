import type { DeckTabId } from '../../types/study';
import { Tabs, type TabItem } from '../common/Tabs';

export interface DeckTabsProps {
  activeTab: DeckTabId;
  totalCount: number;
  dueCount: number;
  onChange: (tab: DeckTabId) => void;
}

export function DeckTabs({ activeTab, totalCount, dueCount, onChange }: DeckTabsProps) {
  const items: TabItem<DeckTabId>[] = [
    { id: 'all', label: `All Cards (${totalCount})` },
    { id: 'review', label: `Needs Review (${dueCount})` },
  ];

  return <Tabs items={items} activeTab={activeTab} onChange={onChange} />;
}

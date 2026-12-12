import type { ItemList } from "@/utils/validation";

export interface HistoryEntry {
  bill: number;
  tip: number;
  people: number;
  totalPerPerson: number;
  items?: ItemList;
}

export interface HistoryListProps {
  entries: HistoryEntry[];
  onClear: () => void;
}

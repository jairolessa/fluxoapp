import { useMemo, useSyncExternalStore } from 'react';
import { categoryStore, CategoryState } from '../services/categoryStore';

export function useCategories(): CategoryState & { expense: string[]; income: string[] } {
  const state = useSyncExternalStore(categoryStore.subscribe, categoryStore.getSnapshot, categoryStore.getSnapshot);
  return useMemo(() => {
    const namesOf = (type: 'expense' | 'income') => state.items.filter((item) => item.type === type).map((item) => item.name);
    return { ...state, expense: namesOf('expense'), income: namesOf('income') };
  }, [state]);
}

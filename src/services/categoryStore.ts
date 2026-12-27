import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, TransactionType } from '../domain/finance';
import { apiRequest } from './apiClient';
import { budgetStore } from './budgetStore';
import { transactionStore } from './transactionStore';

export type Category = {
  id: string;
  type: TransactionType;
  name: string;
  /** "Outros" não pode ser renomeada nem excluída. */
  fixed: boolean;
};

export type CategoryState = {
  userId: string | null;
  ready: boolean;
  loadError: boolean;
  items: Category[];
  maxPerType: number;
};

type CategoryList = { maxPerType: number; categories: Category[] };

const asFallback = (type: TransactionType) => (name: string): Category => ({ id: `${type}:${name}`, type, name, fixed: true });

// Sem conexão, o app continua oferecendo a lista inicial (somente leitura).
const FALLBACK = [...EXPENSE_CATEGORIES.map(asFallback('expense')), ...INCOME_CATEGORIES.map(asFallback('income'))];

const EMPTY_STATE: CategoryState = { userId: null, ready: false, loadError: false, items: FALLBACK, maxPerType: 0 };

let state: CategoryState = EMPTY_STATE;
const listeners = new Set<() => void>();

function setState(next: CategoryState) {
  state = next;
  listeners.forEach((listener) => listener());
}

async function fetchInto(userId: string): Promise<void> {
  try {
    const { categories, maxPerType } = await apiRequest<CategoryList>('/categories');
    if (state.userId !== userId) return; // the session changed while loading
    setState({ userId, ready: true, loadError: false, items: categories, maxPerType });
  } catch {
    if (state.userId !== userId) return;
    setState({ ...state, ready: true, loadError: true });
  }
}

/** Renomear ou excluir muda movimentações e limites no servidor: recarrega os dois. */
async function refreshAll(userId: string): Promise<void> {
  await Promise.all([fetchInto(userId), transactionStore.load(userId), budgetStore.load(userId)]);
}

function requireUser(): string {
  if (!state.userId) throw new Error('Sessão encerrada.');
  return state.userId;
}

export const categoryStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): CategoryState {
    return state;
  },

  load(userId: string): Promise<void> {
    setState({ ...EMPTY_STATE, userId });
    return fetchInto(userId);
  },

  unload(): void {
    setState(EMPTY_STATE);
  },

  async add(type: TransactionType, name: string): Promise<void> {
    const userId = requireUser();
    await apiRequest('/categories', { method: 'POST', body: { type, name } });
    await fetchInto(userId);
  },

  async rename(id: string, name: string): Promise<void> {
    const userId = requireUser();
    await apiRequest(`/categories/${encodeURIComponent(id)}`, { method: 'PATCH', body: { name } });
    await refreshAll(userId);
  },

  async remove(id: string): Promise<void> {
    const userId = requireUser();
    await apiRequest<void>(`/categories/${encodeURIComponent(id)}`, { method: 'DELETE' });
    await refreshAll(userId);
  },
};

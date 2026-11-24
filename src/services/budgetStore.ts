import { BudgetLimits } from '../domain/finance';
import { apiRequest } from './apiClient';

export type BudgetState = {
  userId: string | null;
  ready: boolean;
  /** null until the user saves a budget for the first time. */
  limits: BudgetLimits | null;
};

type BudgetPayload = { limits: Record<string, number> | null };

const EMPTY_STATE: BudgetState = { userId: null, ready: false, limits: null };

let state: BudgetState = EMPTY_STATE;
const listeners = new Set<() => void>();

function setState(next: BudgetState) {
  state = next;
  listeners.forEach((listener) => listener());
}

export const budgetStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): BudgetState {
    return state;
  },

  async load(userId: string): Promise<void> {
    setState({ userId, ready: false, limits: null });
    let limits: BudgetLimits | null = null;
    try {
      limits = (await apiRequest<BudgetPayload>('/budget')).limits;
    } catch {
      // Sem conexão: mostra o orçamento padrão em vez de travar a tela.
    }
    if (state.userId !== userId) return; // the session changed while loading
    setState({ userId, ready: true, limits });
  },

  unload(): void {
    setState(EMPTY_STATE);
  },

  async save(limits: BudgetLimits): Promise<void> {
    if (!state.userId) throw new Error('Sessão encerrada.');
    const saved = await apiRequest<BudgetPayload>('/budget', { method: 'PUT', body: { limits } });
    setState({ ...state, limits: saved.limits });
  },
};

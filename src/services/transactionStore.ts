import { NewTransactionInput, Transaction, TransactionType } from '../domain/finance';
import { ApiError, apiRequest } from './apiClient';
import { readJson, removeKey, writeJson } from './storage';

export type TransactionState = {
  userId: string | null;
  ready: boolean;
  items: Transaction[];
  loadError: boolean;
};

type ApiTransaction = {
  id: string;
  type: TransactionType;
  category: string;
  description: string;
  amountInCents: number;
  occurredAt: string;
  location: { latitude: number; longitude: number; label: string | null } | null;
};

/** O servidor ainda não guarda a foto do comprovante; ela fica só neste aparelho. */
type LocalExtras = { receiptUri?: string };
type ExtrasById = Record<string, LocalExtras>;

const EMPTY_STATE: TransactionState = { userId: null, ready: false, items: [], loadError: false };

const extrasKey = (userId: string) => `fluxo:transaction-extras:${userId}`;

let state: TransactionState = EMPTY_STATE;
const listeners = new Set<() => void>();

function setState(next: TransactionState) {
  state = next;
  listeners.forEach((listener) => listener());
}

const byNewest = (a: Transaction, b: Transaction) => b.occurredAt - a.occurredAt;

const fromApi = (item: ApiTransaction, extras: LocalExtras | undefined): Transaction => ({
  id: item.id,
  type: item.type,
  category: item.category,
  description: item.description,
  amountInCents: item.amountInCents,
  occurredAt: Date.parse(item.occurredAt),
  ...(item.location
    ? { location: { latitude: item.location.latitude, longitude: item.location.longitude, label: item.location.label ?? undefined } }
    : {}),
  ...extras,
});

async function updateExtras(userId: string, change: (extras: ExtrasById) => void): Promise<void> {
  const extras = (await readJson<ExtrasById>(extrasKey(userId))) ?? {};
  change(extras);
  await writeJson(extrasKey(userId), extras);
}

export const transactionStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): TransactionState {
    return state;
  },

  async load(userId: string): Promise<void> {
    setState({ userId, ready: false, items: [], loadError: false });
    try {
      const [remote, extras] = await Promise.all([
        apiRequest<ApiTransaction[]>('/transactions'),
        readJson<ExtrasById>(extrasKey(userId)),
      ]);
      if (state.userId !== userId) return; // the session changed while loading
      setState({ userId, ready: true, items: remote.map((item) => fromApi(item, extras?.[item.id])).sort(byNewest), loadError: false });
    } catch {
      if (state.userId !== userId) return;
      setState({ userId, ready: true, items: [], loadError: true });
    }
  },

  /** Apaga o que fica só neste aparelho (fotos de comprovante) quando a conta é excluída. */
  async clearLocalData(userId: string): Promise<void> {
    await removeKey(extrasKey(userId));
  },

  unload(): void {
    setState(EMPTY_STATE);
  },

  async add(input: NewTransactionInput): Promise<Transaction> {
    const userId = state.userId;
    if (!userId) throw new Error('Sessão encerrada.');
    const remote = await apiRequest<ApiTransaction>('/transactions', {
      method: 'POST',
      body: {
        type: input.type,
        category: input.category,
        description: input.description,
        amountInCents: input.amountInCents,
        occurredAt: new Date(input.occurredAt).toISOString(),
        location: input.location ?? null,
      },
    });
    const extras: LocalExtras = {};
    if (input.receiptUri) extras.receiptUri = input.receiptUri;
    const created = fromApi(remote, extras);
    if (extras.receiptUri) {
      await updateExtras(userId, (all) => {
        all[created.id] = extras;
      });
    }
    if (state.userId === userId) setState({ ...state, items: [created, ...state.items].sort(byNewest) });
    return created;
  },

  async remove(id: string): Promise<boolean> {
    const userId = state.userId;
    if (!userId || !state.items.some((item) => item.id === id)) return false;
    try {
      await apiRequest<void>(`/transactions/${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) throw error; // 404: já não existe no servidor
    }
    await updateExtras(userId, (all) => {
      delete all[id];
    });
    if (state.userId === userId) setState({ ...state, items: state.items.filter((item) => item.id !== id) });
    return true;
  },

  async updateCategory(id: string, category: string): Promise<boolean> {
    const userId = state.userId;
    if (!userId || !state.items.some((item) => item.id === id)) return false;
    try {
      await apiRequest<ApiTransaction>(`/transactions/${encodeURIComponent(id)}`, { method: 'PATCH', body: { category } });
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return false;
      throw error;
    }
    if (state.userId === userId) {
      setState({ ...state, items: state.items.map((item) => (item.id === id ? { ...item, category } : item)) });
    }
    return true;
  },
};

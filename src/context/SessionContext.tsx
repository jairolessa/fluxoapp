import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setUnauthorizedHandler, wakeServer } from '../services/apiClient';
import { authStore, User } from '../services/authStore';
import { budgetStore } from '../services/budgetStore';
import { categoryStore } from '../services/categoryStore';
import { noticeStore } from '../services/noticeStore';
import { transactionStore } from '../services/transactionStore';

type SessionValue = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  register: (fullName: string, email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  updatePreferredName: (preferredName: string) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    wakeServer();
    let active = true;
    (async () => {
      const restored = await authStore.getCurrentUser().catch(() => null);
      if (!active) return;
      setUser(restored);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void authStore.clearSession();
      setUser(null);
      noticeStore.show('Sua sessão expirou. Entre novamente.', 'info');
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const userId = user?.id ?? null;
  useEffect(() => {
    if (userId) {
      void transactionStore.load(userId);
      void budgetStore.load(userId);
      void categoryStore.load(userId);
    } else {
      transactionStore.unload();
      budgetStore.unload();
      categoryStore.unload();
    }
  }, [userId]);

  const signIn = useCallback(async (email: string, password: string) => {
    const signedIn = await authStore.login(email, password);
    setUser(signedIn);
    return signedIn;
  }, []);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    const created = await authStore.register(fullName, email, password);
    setUser(created);
    return created;
  }, []);

  const signOut = useCallback(async () => {
    await authStore.clearSession();
    setUser(null);
  }, []);

  const updatePreferredName = useCallback(
    async (preferredName: string) => {
      if (!user) return;
      setUser(await authStore.setPreferredName(preferredName));
    },
    [user],
  );

  const deleteAccount = useCallback(
    async (password: string) => {
      if (!user) return;
      await authStore.deleteAccount(password);
      await transactionStore.clearLocalData(user.id);
      await authStore.clearSession();
      setUser(null);
    },
    [user],
  );

  const value = useMemo<SessionValue>(
    () => ({ user, loading, signIn, register, signOut, updatePreferredName, deleteAccount }),
    [user, loading, signIn, register, signOut, updatePreferredName, deleteAccount],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession deve ser usado dentro de SessionProvider.');
  return value;
}

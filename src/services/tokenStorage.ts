import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { readJson, removeKey, writeJson } from './storage';

const SECURE_KEY = 'fluxo.accessToken';
const WEB_KEY = 'fluxo:accessToken';
const useSecureStore = Platform.OS !== 'web';

let cached: string | null | undefined;

export const tokenStorage = {
  async get(): Promise<string | null> {
    if (cached !== undefined) return cached;
    try {
      cached = useSecureStore ? await SecureStore.getItemAsync(SECURE_KEY) : await readJson<string>(WEB_KEY);
    } catch {
      cached = null;
    }
    return cached;
  },

  async set(token: string): Promise<void> {
    cached = token;
    if (useSecureStore) await SecureStore.setItemAsync(SECURE_KEY, token);
    else await writeJson(WEB_KEY, token);
  },

  async clear(): Promise<void> {
    cached = null;
    try {
      if (useSecureStore) await SecureStore.deleteItemAsync(SECURE_KEY);
      else await removeKey(WEB_KEY);
    } catch {
      // Já removido da memória; uma falha ao apagar do armazenamento não deve impedir o logout.
    }
  },
};

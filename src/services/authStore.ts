import { TERMS_VERSION } from '../legal/terms';
import { ApiError, apiRequest } from './apiClient';
import { tokenStorage } from './tokenStorage';

export type User = {
  id: string;
  fullName: string;
  email: string;
  preferredName?: string;
};

type ApiUser = {
  id: string;
  fullName: string;
  email: string;
  preferredName: string | null;
  timeZone: string;
};

type AuthResponse = {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  user: ApiUser;
};

const toUser = (user: ApiUser): User => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  preferredName: user.preferredName ?? undefined,
});

async function authenticate(path: string, body: unknown): Promise<User> {
  const response = await apiRequest<AuthResponse>(path, { method: 'POST', body, auth: false });
  await tokenStorage.set(response.accessToken);
  return toUser(response.user);
}

export const authStore = {
  register(fullName: string, email: string, password: string): Promise<User> {
    return authenticate('/auth/register', { fullName: fullName.trim(), email: email.trim(), password, acceptedTerms: true, termsVersion: TERMS_VERSION });
  },

  login(email: string, password: string): Promise<User> {
    return authenticate('/auth/login', { email: email.trim(), password });
  },

  /** Restaura a sessão a partir do token salvo. Devolve null se não houver token ou se ele não valer mais. */
  async getCurrentUser(): Promise<User | null> {
    if (!(await tokenStorage.get())) return null;
    try {
      return toUser(await apiRequest<ApiUser>('/users/me'));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await tokenStorage.clear();
        return null;
      }
      throw error;
    }
  },

  async requestPasswordReset(email: string): Promise<void> {
    await apiRequest<void>('/auth/forgot-password', { method: 'POST', body: { email: email.trim() }, auth: false });
  },

  async resetPassword(email: string, code: string, newPassword: string): Promise<void> {
    await apiRequest<void>('/auth/reset-password', {
      method: 'POST',
      body: { email: email.trim(), code: code.trim(), newPassword },
      auth: false,
    });
  },

  async setPreferredName(preferredName: string): Promise<User> {
    return toUser(await apiRequest<ApiUser>('/users/me/preferred-name', { method: 'PATCH', body: { preferredName } }));
  },

  async deleteAccount(password: string): Promise<void> {
    await apiRequest<void>('/users/me/deletion', { method: 'POST', body: { password } });
  },

  clearSession(): Promise<void> {
    return tokenStorage.clear();
  },
};

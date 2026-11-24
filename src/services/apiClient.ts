import { apiBaseUrl, apiOrigin } from './config';
import { tokenStorage } from './tokenStorage';

// Servidores gratuitos "dormem" e levam cerca de 1 minuto para acordar na primeira chamada.
const TIMEOUT_MS = 70000;

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export class NetworkError extends Error {
  constructor() {
    super('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.');
    this.name = 'NetworkError';
  }
}

type ErrorPayload = { code?: unknown; message?: unknown; fieldErrors?: unknown } | null;

let unauthorizedHandler: (() => void) | null = null;

/** O SessionContext registra aqui o que fazer quando o servidor recusa o token (sessão expirada). */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

function describeError(payload: ErrorPayload, status: number): { message: string; code: string } {
  const code = typeof payload?.code === 'string' ? payload.code : 'UNKNOWN';
  if (payload?.fieldErrors && typeof payload.fieldErrors === 'object') {
    const first = Object.values(payload.fieldErrors as Record<string, unknown>).find((value) => typeof value === 'string');
    if (typeof first === 'string') return { message: first, code };
  }
  if (typeof payload?.message === 'string' && status < 500) return { message: payload.message, code };
  if (status === 401) return { message: 'Sua sessão expirou. Entre novamente.', code };
  return { message: 'Erro no servidor. Tente novamente em instantes.', code };
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  /** false nos endpoints públicos (login/cadastro): um 401 ali é senha errada, não sessão expirada. */
  auth?: boolean;
};

export async function apiRequest<T>(path: string, { method = 'GET', body, auth = true }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = await tokenStorage.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new NetworkError();
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 204) return undefined as T;

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const { message, code } = describeError(payload as ErrorPayload, response.status);
    if (response.status === 401 && auth) unauthorizedHandler?.();
    throw new ApiError(message, response.status, code);
  }
  return payload as T;
}

/** Acorda o servidor (e o banco) em segundo plano assim que o app abre. Falhas são ignoradas. */
export function wakeServer(): void {
  fetch(`${apiOrigin}/actuator/health`).catch(() => undefined);
}

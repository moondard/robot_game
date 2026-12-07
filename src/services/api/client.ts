import { getToken } from './token';

const API_BASE_URL = 'http://localhost:8000/api';

export class ApiError extends Error {
  /** HTTP-статус, 0 — сеть недоступна */
  readonly status: number;
  /** Машинный код ошибки с бэкенда, например EMAIL_TAKEN */
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

interface IRequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
}

interface IErrorDetail {
  code: string;
  message: string;
}

const FALLBACK_ERROR: IErrorDetail = {
  code: 'UNKNOWN_ERROR',
  message: 'Что-то пошло не так. Попробуйте ещё раз.',
};

// Разбираем {detail: {...}} FastAPI: наш формат и ошибки самого фреймворка
function extractErrorDetail(data: unknown): IErrorDetail {
  if (!data || typeof data !== 'object') return FALLBACK_ERROR;
  const detail = (data as { detail?: unknown }).detail;
  if (typeof detail === 'string') return { code: FALLBACK_ERROR.code, message: detail };
  if (detail && typeof detail === 'object' && 'code' in detail && 'message' in detail) {
    const { code, message } = detail as { code: unknown; message: unknown };
    return { code: String(code), message: String(message) };
  }
  return FALLBACK_ERROR;
}

/*
Единый клиент API: JSON, Bearer-токен, типизированная ошибка.
Ошибки сети превращаются в ApiError, чтобы UI показывал понятный текст.
*/
export async function apiRequest<T>(path: string, options: IRequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Сервер недоступен. Запустите бэкенд и попробуйте ещё раз.');
  }

  // 204 No Content — успешный ответ без тела
  if (response.status === 204) return undefined as T;

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const { code, message } = extractErrorDetail(data);
    throw new ApiError(response.status, code, message);
  }

  return data as T;
}

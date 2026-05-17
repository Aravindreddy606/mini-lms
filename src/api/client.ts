import type { ApiResponse } from '../types';

const BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://api.freeapi.app/api/v1';
const TIMEOUT_MS = Number(process.env.EXPO_PUBLIC_API_TIMEOUT_MS ?? 15000);
const MAX_RETRIES = Number(process.env.EXPO_PUBLIC_API_MAX_RETRIES ?? 3);

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public isNetworkError = false,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  token?: string | null;
  skipAuth?: boolean;
};

let tokenGetter: (() => string | null) | null = null;
let refreshHandler: (() => Promise<string | null>) | null = null;

export function setAuthHandlers(
  getToken: () => string | null,
  refresh: () => Promise<string | null>,
): void {
  tokenGetter = getToken;
  refreshHandler = refresh;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, headers = {}, token, skipAuth = false } = options;

  let authToken = token ?? (skipAuth ? null : tokenGetter?.() ?? null);
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetchWithTimeout(`${BASE_URL}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (response.status === 401 && !skipAuth && refreshHandler && attempt === 0) {
        const newToken = await refreshHandler();
        if (newToken) {
          authToken = newToken;
          continue;
        }
      }

      const json = (await response.json()) as ApiResponse<T>;

      if (!response.ok || !json.success) {
        throw new ApiError(
          json.message ?? `Request failed with status ${response.status}`,
          json.statusCode ?? response.status,
        );
      }

      return json.data;
    } catch (error) {
      lastError = error as Error;
      const isRetryable =
        error instanceof TypeError ||
        (error instanceof Error && error.name === 'AbortError') ||
        (error instanceof ApiError && error.statusCode >= 500);

      if (!isRetryable || attempt === MAX_RETRIES) break;
      await sleep(Math.pow(2, attempt) * 500);
    }
  }

  if (
    lastError instanceof TypeError ||
    (lastError instanceof Error && lastError.name === 'AbortError')
  ) {
    throw new ApiError(
      'Network error. Please check your connection and try again.',
      0,
      true,
    );
  }

  throw lastError ?? new ApiError('Unknown error occurred', 0);
}

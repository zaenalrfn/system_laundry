export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost/laundry/api';

const TOKEN_KEY = 'laundry_token';
const USER_KEY = 'laundry_user';
const COOKIE_PATH = 'path=/; SameSite=Lax';

export interface ApiUser {
  id: number | string;
  nama: string;
  username: string;
  email: string;
  role_id: number | string;
  role: 'owner' | 'admin' | 'karyawan' | 'pelanggan';
}

const getCookie = (name: string): string | null => {
  const parts = document.cookie.split('; ').map((value) => value.split('='));
  for (const [key, value] of parts) {
    if (key === name) {
      return value ? decodeURIComponent(value) : '';
    }
  }
  return null;
};

const setCookie = (name: string, value: string, maxAgeSeconds = 60 * 60 * 8): void => {
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; ${COOKIE_PATH}`;
};

const clearCookie = (name: string): void => {
  document.cookie = `${name}=; Max-Age=0; ${COOKIE_PATH}`;
};

export const getToken = (): string | null => {
  return getCookie(TOKEN_KEY);
};

export const setToken = (token: string): void => {
  setCookie(TOKEN_KEY, token);
};

export const clearToken = (): void => {
  clearCookie(TOKEN_KEY);
};

export const getStoredUser = (): ApiUser | null => {
  const raw = getCookie(USER_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as ApiUser;
  } catch {
    return null;
  }
};

export const setStoredUser = (user: ApiUser): void => {
  setCookie(USER_KEY, JSON.stringify(user));
};

export const clearStoredUser = (): void => {
  clearCookie(USER_KEY);
};

export const clearAuth = (): void => {
  clearToken();
  clearStoredUser();
};

type ApiRequestOptions = Omit<RequestInit, 'body'> & { body?: unknown };

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}, tokenOverride?: string): Promise<T> {
  const token = tokenOverride ?? getToken();
  const headers = new Headers(options.headers ?? {});
  headers.set('Accept', 'application/json');

  let body = options.body;
  const hasBody = body !== undefined && body !== null;
  if (hasBody && !(body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
    if (typeof body === 'object') {
      body = JSON.stringify(body);
    }
  }

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    body: body as BodyInit | null | undefined
  });

  const text = await response.text();
  const payload = text ? JSON.parse(text) : {};

  if (!response.ok) {
    const message = payload?.error ?? response.statusText;
    throw new Error(message);
  }

  return (payload?.data ?? payload) as T;
}

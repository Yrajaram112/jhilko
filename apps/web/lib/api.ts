import type { ApiResponse } from '@jhilko/shared';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      refreshPromise ??= api
        .post<ApiResponse<{ accessToken: string }>>('/auth/refresh')
        .then((r) => {
          const token = r.data.data?.accessToken ?? null;
          setAccessToken(token);
          return token;
        })
        .catch(() => null)
        .finally(() => {
          refreshPromise = null;
        });
      const token = await refreshPromise;
      if (token) {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      }
    }
    return Promise.reject(error);
  },
);

export async function apiGet<T>(path: string, params?: Record<string, string | number | undefined>) {
  const { data } = await api.get<ApiResponse<T>>(path, { params });
  if (!data.success) throw new Error(data.error?.message ?? 'Request failed');
  return data;
}

export async function apiPost<T>(path: string, body?: unknown) {
  const { data } = await api.post<ApiResponse<T>>(path, body);
  if (!data.success) throw new Error(data.error?.message ?? 'Request failed');
  return data;
}

export async function apiPostIdempotent<T>(
  path: string,
  body: unknown,
  idempotencyKey: string,
) {
  const { data } = await api.post<ApiResponse<T>>(path, body, {
    headers: { 'x-idempotency-key': idempotencyKey },
  });
  if (!data.success) throw new Error(data.error?.message ?? 'Request failed');
  return data;
}

export async function apiGetRaw(path: string, params?: Record<string, string>) {
  const { data } = await api.get(path, { params });
  return data;
}

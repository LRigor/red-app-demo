import { mockApiGet, mockApiPost, mockApiPostFormData } from '@/service/mock/mock_backend';

class ApiError extends Error {
  data: any;

  constructor(
    public code: number,
    message: string,
    data?: any,
  ) {
    super(message);
    this.name = 'ApiError';
    this.data = data ?? null;
  }
}

class HTTPStatusError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HTTPStatusError';
  }
}

export async function apiGet<T>(
  path: string,
  params?: Record<string, string | number | (string | number)[]>,
): Promise<T> {
  return (await mockApiGet(path, params)) as T;
}

export async function apiPost<T>(
  path: string,
  body?: Record<string, unknown>,
): Promise<T> {
  return (await mockApiPost(path, body)) as T;
}

export async function apiPostFormData<T>(
  path: string,
  body: FormData,
): Promise<T> {
  return (await mockApiPostFormData(path)) as T;
}

export { ApiError, HTTPStatusError };

export class ApiError extends Error {
  status: number;
  code?: string;
  data?: unknown;

  constructor(message: string, status: number, code?: string, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

function getCookie(name: string): string | null {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
}

let csrfPromise: Promise<string> | null = null;

export async function ensureCsrfToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh) {
    const existing = getCookie('medivault_csrf');
    if (existing) return existing;
  }

  if (!csrfPromise || forceRefresh) {
    csrfPromise = fetch('/api/auth/csrf', {
      method: 'GET',
      credentials: 'include',
    })
      .then(async (res) => {
        const json = await res.json();
        return json.csrfToken as string;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }

  return csrfPromise;
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipCsrfRetry?: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  code?: string;
  data?: T;
}

export async function apiRequest<T = unknown>(
  url: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const method = (options.method || 'GET').toUpperCase();
  const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const isFormData = options.body instanceof FormData;

  const headers = new Headers(options.headers);
  if (!isFormData && options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (isMutating) {
    const token = await ensureCsrfToken();
    if (token) headers.set('X-CSRF-Token', token);
  }

  const response = await fetch(url, {
    ...options,
    method,
    headers,
    credentials: 'include',
    body: isFormData
      ? (options.body as FormData)
      : options.body !== undefined
        ? JSON.stringify(options.body)
        : undefined,
  });

  const payload = (await response.json().catch(() => ({
    success: false,
    message: 'Unexpected response from server.',
  }))) as ApiResponse<T>;

  if (
    response.status === 403 &&
    isMutating &&
    !options.skipCsrfRetry &&
    typeof payload.message === 'string' &&
    payload.message.toLowerCase().includes('csrf')
  ) {
    await ensureCsrfToken(true);
    return apiRequest<T>(url, { ...options, skipCsrfRetry: true });
  }

  if (!response.ok || payload.success === false) {
    throw new ApiError(
      payload.message || `Request failed (${response.status}).`,
      response.status,
      payload.code,
      payload.data,
    );
  }

  return payload;
}

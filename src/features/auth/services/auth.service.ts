import { API_CONFIG } from '@/config/api';

import {
  AuthServiceError,
  AuthSessionResponse,
  LoginCredentials,
  RequestCodePayload,
  VerifyCodePayload,
} from '../types/auth.types';

interface JsonErrorPayload {
  error?: string;
  message?: string;
}

const REQUEST_TIMEOUT_MS = 12_000;

async function postJson<TResponse>(
  path: string,
  body: unknown,
): Promise<TResponse> {
  const controller = new AbortController();
  let didTimeout = false;
  const timeoutId = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      console.warn('[auth.service] Network request failed:', `${API_CONFIG.baseUrl}${path}`, err);
    }
    const isAbort = didTimeout || (err instanceof Error && err.name === 'AbortError');
    throw new AuthServiceError(
      isAbort
        ? `Request to ${API_CONFIG.baseUrl} timed out. Check backend & network connectivity.`
        : `Cannot reach GoAlong server at ${API_CONFIG.baseUrl}. Ensure the backend is running.`,
      0,
      'SERVER_ERROR',
    );
  } finally {
    clearTimeout(timeoutId);
  }

  const data = (await response.json().catch(() => ({}))) as TResponse & JsonErrorPayload;

  if (!response.ok) {
    const errorMessage =
      data.error || data.message || 'Unable to reach GoAlong servers right now.';

    let code: AuthServiceError['code'];
    if (response.status === 401) {
      code = 'INVALID_CREDENTIALS';
    } else if (response.status === 409) {
      code = 'EMAIL_EXISTS';
    } else if (response.status === 429) {
      code = 'RATE_LIMITED';
    } else if (response.status >= 500) {
      code = 'SERVER_ERROR';
    } else {
      code = 'OTP_INVALID';
    }

    throw new AuthServiceError(errorMessage, response.status, code);
  }

  return data;
}

/** Step 2: Create account & dispatch 6-digit email verification code (POST /api/auth/request-code). */
export async function requestVerificationCode(
  payload: RequestCodePayload,
): Promise<{ message: string }> {
  return postJson<{ message: string }>('/api/auth/request-code', payload);
}

/** Step 3: Verify 6-digit OTP and receive temporary token + user profile (POST /api/auth/verify-code). */
export async function verifyEmailCode(
  payload: VerifyCodePayload,
): Promise<AuthSessionResponse> {
  return postJson<AuthSessionResponse>('/api/auth/verify-code', payload);
}

/** Existing user sign-in (POST /api/auth/login). */
export async function loginUser(
  credentials: LoginCredentials,
): Promise<AuthSessionResponse> {
  return postJson<AuthSessionResponse>('/api/auth/login', credentials);
}

/** Request an email containing a password-reset deep link. */
export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  return postJson<{ message: string }>('/api/auth/forgot-password', { email });
}

/** Complete reset using the single-use token from the emailed deep link. */
export async function resetPasswordWithToken(
  token: string,
  newPassword: string,
): Promise<{ message: string }> {
  return postJson<{ message: string }>('/api/auth/reset-password', { token, newPassword });
}

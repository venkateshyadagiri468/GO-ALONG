import { Platform } from 'react-native';

import { API_CONFIG } from '@/config/api';

import {
  AuthServiceError,
  AuthSessionResponse,
  AuthUser,
  LocalPhotoAsset,
  LoginCredentials,
  OnboardingProfilePayload,
  OnboardingProfileResponse,
  ProfilePhotoUploadResponse,
  RequestCodePayload,
  VerifyCodePayload,
} from '../types/auth.types';

interface JsonErrorPayload {
  error?: string;
  message?: string;
}

const REQUEST_TIMEOUT_MS = 12_000;

function toAuthServiceError(
  status: number,
  data: JsonErrorPayload,
  path: string,
  unauthorizedCode: 'INVALID_CREDENTIALS' | 'UNAUTHORIZED' = 'UNAUTHORIZED',
): AuthServiceError {
  const errorMessage =
    data.error || data.message || 'Unable to reach GoAlong servers right now.';

  let code: AuthServiceError['code'];
  if (status === 401) {
    code = unauthorizedCode;
  } else if (status === 409) {
    code = 'EMAIL_EXISTS';
  } else if (status === 429) {
    code = 'RATE_LIMITED';
  } else if (status >= 500) {
    code = 'SERVER_ERROR';
  } else {
    code = path.includes('verify-code') ? 'OTP_INVALID' : 'BAD_REQUEST';
  }

  return new AuthServiceError(errorMessage, status, code);
}

async function requestJson<TResponse>(
  path: string,
  method: 'GET' | 'POST' | 'PUT',
  options?: {
    body?: unknown;
    token?: string | null;
    unauthorizedCode?: 'INVALID_CREDENTIALS' | 'UNAUTHORIZED';
  },
): Promise<TResponse> {
  const controller = new AbortController();
  let didTimeout = false;
  const timeoutId = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const headers: Record<string, string> = {};
  if (options?.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options?.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      method,
      headers,
      body: options?.body !== undefined ? JSON.stringify(options.body) : undefined,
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
    throw toAuthServiceError(response.status, data, path, options?.unauthorizedCode);
  }

  return data;
}

/**
 * Uses XMLHttpRequest for multipart file uploads because Expo SDK 58's global `expo/fetch`
 * rejects `{ uri, name, type }` React Native FormData parts on native platforms.
 */
function uploadMultipartWithXhr<TResponse>(
  path: string,
  formData: FormData,
  token: string,
): Promise<TResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_CONFIG.baseUrl}${path}`);
    xhr.timeout = REQUEST_TIMEOUT_MS;
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.onload = () => {
      let data: (TResponse & JsonErrorPayload) | undefined;
      try {
        data = xhr.responseText ? (JSON.parse(xhr.responseText) as TResponse & JsonErrorPayload) : undefined;
      } catch {
        data = undefined;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve((data ?? {}) as TResponse);
        return;
      }

      reject(toAuthServiceError(xhr.status, data ?? {}, path));
    };

    xhr.ontimeout = () => {
      reject(
        new AuthServiceError(
          `Request to ${API_CONFIG.baseUrl} timed out. Check backend & network connectivity.`,
          0,
          'SERVER_ERROR',
        ),
      );
    };

    xhr.onerror = () => {
      if (typeof __DEV__ !== 'undefined' && __DEV__) {
        console.warn('[auth.service] Multipart upload failed:', `${API_CONFIG.baseUrl}${path}`);
      }
      reject(
        new AuthServiceError(
          `Cannot reach GoAlong server at ${API_CONFIG.baseUrl}. Ensure the backend is running.`,
          0,
          'SERVER_ERROR',
        ),
      );
    };

    xhr.send(formData);
  });
}

/** Step 2: Create account & dispatch 6-digit email verification code (POST /api/auth/request-code). */
export async function requestVerificationCode(
  payload: RequestCodePayload,
): Promise<{ message: string }> {
  return requestJson<{ message: string }>('/api/auth/request-code', 'POST', { body: payload });
}

/** Step 3: Verify 6-digit OTP and receive temporary token + user profile (POST /api/auth/verify-code). */
export async function verifyEmailCode(
  payload: VerifyCodePayload,
): Promise<AuthSessionResponse> {
  return requestJson<AuthSessionResponse>('/api/auth/verify-code', 'POST', { body: payload });
}

/** Existing user sign-in (POST /api/auth/login). */
export async function loginUser(
  credentials: LoginCredentials,
): Promise<AuthSessionResponse> {
  return requestJson<AuthSessionResponse>('/api/auth/login', 'POST', {
    body: credentials,
    unauthorizedCode: 'INVALID_CREDENTIALS',
  });
}

/** Request an email containing a password-reset deep link. */
export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  return requestJson<{ message: string }>('/api/auth/forgot-password', 'POST', {
    body: { email },
  });
}

/** Complete reset using the single-use token from the emailed deep link. */
export async function resetPasswordWithToken(
  token: string,
  newPassword: string,
): Promise<{ message: string }> {
  return requestJson<{ message: string }>('/api/auth/reset-password', 'POST', {
    body: { token, newPassword },
  });
}

/** Step 4: Load current signed-in user's profile (GET /api/profile/me). */
export async function getMyProfile(token: string): Promise<{ user: AuthUser }> {
  return requestJson<{ user: AuthUser }>('/api/profile/me', 'GET', { token });
}

/** Step 4: Upload optional profile photo (`photo` multipart field, max 5 MB JPEG/PNG/WebP). */
export async function uploadProfilePhoto(
  token: string,
  asset: LocalPhotoAsset,
): Promise<ProfilePhotoUploadResponse> {
  const formData = new FormData();

  if (Platform.OS === 'web') {
    const fileRes = await fetch(asset.uri);
    const blob = await fileRes.blob();
    formData.append('photo', blob, asset.fileName);
  } else {
    formData.append('photo', {
      uri: asset.uri,
      name: asset.fileName,
      type: asset.mimeType,
    } as unknown as Blob);
  }

  return uploadMultipartWithXhr<ProfilePhotoUploadResponse>('/api/profile/photo', formData, token);
}

/** Step 4: Persist profile preferences and complete customer onboarding (PUT /api/profile/onboarding). */
export async function saveOnboardingProfile(
  token: string,
  payload: OnboardingProfilePayload,
): Promise<OnboardingProfileResponse> {
  return requestJson<OnboardingProfileResponse>('/api/profile/onboarding', 'PUT', {
    body: payload,
    token,
  });
}

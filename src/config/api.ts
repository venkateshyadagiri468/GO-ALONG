import { Platform } from 'react-native';

const envBaseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

function resolveDefaultBaseUrl(): string {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }
  return 'http://localhost:3000';
}

export const API_CONFIG = {
  baseUrl: (envBaseUrl || resolveDefaultBaseUrl()).replace(/\/+$/, ''),
  otpCooldownSeconds: 60,
} as const;

/** Resolves backend-relative `/uploads/...` paths against `API_CONFIG.baseUrl`. */
export function resolveMediaUrl(pathOrUrl?: string | null): string | null {
  if (!pathOrUrl) return null;
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${API_CONFIG.baseUrl}${normalizedPath}`;
}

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
  useMockAuth: process.env.EXPO_PUBLIC_USE_MOCK_AUTH === 'true',
  otpCooldownSeconds: 60,
} as const;


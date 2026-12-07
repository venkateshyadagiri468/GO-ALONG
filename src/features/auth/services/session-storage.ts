import { Platform } from 'react-native';

const REFRESH_TOKEN_KEY = 'goalong.refresh-token';

export async function readRefreshToken(): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  const SecureStore = await import('expo-secure-store');
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

export async function writeRefreshToken(token: string): Promise<void> {
  if (Platform.OS === 'web') return;
  const SecureStore = await import('expo-secure-store');
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
}

export async function deleteRefreshToken(): Promise<void> {
  if (Platform.OS === 'web') return;
  const SecureStore = await import('expo-secure-store');
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}

import './../global.css';

import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthFlowProvider } from '@/features/auth/context/AuthFlowContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthFlowProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="home" />
        </Stack>
      </AuthFlowProvider>
    </SafeAreaProvider>
  );
}

import { Stack } from 'expo-router';

import { AuthFlowProvider } from '@/features/auth/context/AuthFlowContext';

export default function AuthLayout() {
  return (
    <AuthFlowProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login/index" />
        <Stack.Screen name="reset-password" />
        <Stack.Screen name="register/index" />
        <Stack.Screen name="register/signup" />
        <Stack.Screen name="register/verify-email" />
      </Stack>
    </AuthFlowProvider>
  );
}

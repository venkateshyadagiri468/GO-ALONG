import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login/index" />
      <Stack.Screen name="reset-password" />
      <Stack.Screen name="register/index" />
      <Stack.Screen name="register/signup" />
      <Stack.Screen name="register/verify-email" />
      <Stack.Screen name="register/profile-setup" />
    </Stack>
  );
}

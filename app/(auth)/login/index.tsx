import { Alert } from 'react-native';
import { useRouter } from 'expo-router';

import LoginScreen from '@/screens/LoginScreen';
import type { AuthUser } from '@/features/auth/types/auth.types';

export default function LoginRoute() {
  const router = useRouter();

  const handleLoginSuccess = (user: AuthUser) => {
    Alert.alert(
      'Welcome back!',
      `Signed in cleanly as ${user.fullName || user.email}.`,
    );
  };

  return (
    <LoginScreen
      onBack={() => router.back()}
      onLoginSuccess={handleLoginSuccess}
      onNavigateToRegister={() => {
        router.replace('/(auth)/register');
      }}
      onNeedsEmailVerification={() => {
        router.push('/(auth)/register/verify-email');
      }}
    />
  );
}

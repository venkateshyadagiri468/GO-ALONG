import { useRouter } from 'expo-router';

import LoginScreen from '@/screens/LoginScreen';
import type { AuthUser } from '@/features/auth/types/auth.types';

export default function LoginRoute() {
  const router = useRouter();

  const handleLoginSuccess = (user: AuthUser) => {
    if (!user.onboardingComplete) {
      router.push('/(auth)/register/profile-setup');
      return;
    }
    router.replace('/home');
  };

  return (
    <LoginScreen
      onBack={() => router.back()}
      onLoginSuccess={handleLoginSuccess}
      onNavigateToRegister={() => {
        router.replace('/(auth)/register');
      }}
    />
  );
}

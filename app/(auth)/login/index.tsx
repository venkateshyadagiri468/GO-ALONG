import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import LoginScreen from '@/screens/LoginScreen';
import type { AuthUser } from '@/features/auth/types/auth.types';
import { useAuthFlow } from '@/features/auth/context/AuthFlowContext';

export default function LoginRoute() {
  const router = useRouter();
  const { authenticatedUser, isSessionReady } = useAuthFlow();

  useEffect(() => {
    if (!isSessionReady || !authenticatedUser) return;
    router.replace(authenticatedUser.onboardingComplete ? '/home' : '/(auth)/register/profile-setup');
  }, [authenticatedUser, isSessionReady, router]);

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

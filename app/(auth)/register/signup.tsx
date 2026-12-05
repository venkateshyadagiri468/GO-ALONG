import { useRouter } from 'expo-router';

import SignUpScreen from '@/features/auth/SignUp';

export default function SignUpRoute() {
  const router = useRouter();

  return (
    <SignUpScreen
      onBack={() => router.back()}
      onSuccess={() => {
        router.push('/(auth)/register/verify-email');
      }}
      onNavigateToLogin={() => {
        router.replace('/(auth)/login');
      }}
    />
  );
}


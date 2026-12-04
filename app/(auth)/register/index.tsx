import { useRouter } from 'expo-router';

import AgeConfirmationScreen from '@/features/auth/AgeConfirmation';

export default function AgeConfirmationRoute() {
  const router = useRouter();

  return (
    <AgeConfirmationScreen
      onBack={() => router.back()}
      onContinue={() => {
        router.push('/(auth)/register/signup');
      }}
    />
  );
}


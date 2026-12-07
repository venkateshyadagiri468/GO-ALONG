import { useRouter } from 'expo-router';

import VerifyEmailScreen from '@/features/auth/VerifyEmail';

export default function VerifyEmailRoute() {
  const router = useRouter();

  return (
    <VerifyEmailScreen
      onBack={() => router.back()}
      onChangeEmail={() => router.back()}
      onComplete={() => {
        router.push('/(auth)/register/profile-setup');
      }}
    />
  );
}

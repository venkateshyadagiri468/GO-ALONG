import { useRouter } from 'expo-router';

import ProfileSetupScreen from '@/features/auth/ProfileSetup';

export default function ProfileSetupRoute() {
  const router = useRouter();

  return (
    <ProfileSetupScreen
      onBack={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(auth)/login');
        }
      }}
      onComplete={() => {
        router.replace('/home');
      }}
      onRequireAuth={() => {
        router.replace('/(auth)/login');
      }}
    />
  );
}


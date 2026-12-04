import { Alert } from 'react-native';
import { useRouter } from 'expo-router';

import VerifyEmailScreen from '@/features/auth/VerifyEmail';

export default function VerifyEmailRoute() {
  const router = useRouter();

  return (
    <VerifyEmailScreen
      onBack={() => router.back()}
      onChangeEmail={() => router.back()}
      onComplete={() => {
        Alert.alert(
          'Email Verified',
          'Step 4 (Profile Setup) is ready to connect next.',
          [
            {
              text: 'Sign In Now',
              onPress: () => router.replace('/(auth)/login'),
            },
            { text: 'OK', style: 'cancel' },
          ],
        );
      }}
    />
  );
}


import React, { useState } from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { PillButton } from '@/components/v3/PillButton';
import { AuthScreenScaffold } from './components/AuthScreenScaffold';
import { FormField } from './components/FormField';
import { OnboardingHeader } from './components/OnboardingHeader';
import { resetPasswordWithToken } from './services/auth.service';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ token?: string | string[] }>();
  const token = Array.isArray(params.token) ? params.token[0] : params.token;
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isComplete, setIsComplete] = useState(false);

  const submit = async () => {
    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      setError('This reset link is invalid. Request a new one from the sign-in screen.');
      return;
    }
    if (password.length < 8) {
      setError('Your password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      await resetPasswordWithToken(token, password);
      setIsComplete(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset your password. Request a new link.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreenScaffold
      header={<OnboardingHeader onBack={() => router.replace('/(auth)/login')} showBrandMark />}
    >
      <Text className="text-[27px] font-extrabold leading-[33px] tracking-[-0.5px] text-ink-primary">{isComplete ? 'Password updated' : 'Choose a new password'}</Text>
      <Text className="mb-[22px] mt-2 text-[14.5px] leading-[21px] text-ink-secondary">
        {isComplete
          ? 'Your password has been changed. Sign in with your new password.'
          : 'Create a new password for your GoAlong account.'}
      </Text>

      {isComplete ? (
        <PillButton label="Back to Sign In" onPress={() => router.replace('/(auth)/login')} variant="primary" />
      ) : (
        <>
          {!token ? (
            <Text className="mb-[14px] text-[13px] leading-[19px] text-error-text">The reset link is missing its token. Request a new reset link.</Text>
          ) : null}
          <FormField
            label="New password"
            leftIcon="lock-closed-outline"
            placeholder="At least 8 characters"
            value={password}
            onChangeText={(value) => { setPassword(value); setError(''); }}
            secureToggle
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((current) => !current)}
            helperText="Use at least 8 characters."
          />
          <FormField
            label="Confirm new password"
            leftIcon="lock-closed-outline"
            placeholder="Enter your new password again"
            value={confirmPassword}
            onChangeText={(value) => { setConfirmPassword(value); setError(''); }}
            secureToggle
            showPassword={showConfirmPassword}
            onTogglePassword={() => setShowConfirmPassword((current) => !current)}
          />
          {error ? <Text className="mb-[14px] text-[13px] leading-[19px] text-error-text">{error}</Text> : null}
          <PillButton
            label="Update Password"
            onPress={submit}
            variant="primary"
            loading={isSubmitting}
            disabled={!token}
          />
        </>
      )}
    </AuthScreenScaffold>
  );
}


import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS } from '@/theme/v3Tokens';

import { AuthScreenScaffold } from './components/AuthScreenScaffold';
import { ForgotPasswordModal } from './components/ForgotPasswordModal';
import { FormField } from './components/FormField';
import { OnboardingHeader } from './components/OnboardingHeader';
import { useLogin } from './hooks/useLogin';
import type { AuthUser } from './types/auth.types';

interface LoginScreenProps {
  onLoginSuccess: (user: AuthUser) => void;
  onNavigateToRegister: () => void;
  onBack?: () => void;
}

export default function LoginScreen({
  onLoginSuccess,
  onNavigateToRegister,
  onBack,
}: LoginScreenProps) {
  const [forgotVisible, setForgotVisible] = useState(false);

  const {
    email,
    password,
    showPassword,
    isSubmitting,
    error,
    updateEmail,
    updatePassword,
    togglePasswordVisibility,
    submit,
  } = useLogin({
    onSuccess: onLoginSuccess,
  });

  return (
    <AuthScreenScaffold
      header={
        <OnboardingHeader
          showBrandMark
          onBack={onBack || onNavigateToRegister}
        />
      }
    >
      <Text className="text-[27px] font-extrabold leading-[33px] tracking-[-0.5px] text-ink-primary">Welcome back</Text>
      <Text className="mb-[22px] mt-2 text-[14.5px] leading-[21px] text-ink-secondary">Sign in with your email and password.</Text>

      {error ? (
        <View className="mb-4 flex-row items-start rounded-[14px] border border-error-border bg-error-bg px-3 py-2.5">
          <Ionicons name="alert-circle-outline" size={18} color={V3_COLORS.errorText} />
          <View className="ml-2 flex-1">
            <Text className="text-[13px] leading-[18px] text-error-text">{error}</Text>
          </View>
        </View>
      ) : null}

      <FormField
        label="Email address"
        leftIcon="mail-outline"
        placeholder="you@example.com"
        value={email}
        onChangeText={updateEmail}
        keyboardType="email-address"
      />

      <FormField
        label="Password"
        leftIcon="lock-closed-outline"
        placeholder="Enter your password"
        value={password}
        onChangeText={updatePassword}
        secureToggle
        showPassword={showPassword}
        onTogglePassword={togglePasswordVisibility}
        rightLabelAction={{
          label: 'Forgot password?',
          onPress: () => setForgotVisible(true),
        }}
      />

      {/* Always-visible V3 policy notice card */}
      <View className="mb-[22px] mt-[2px] flex-row items-center rounded-[18px] border border-border bg-surface px-[15px] py-[14px] shadow-sm">
        <Ionicons
          name="mail-unread-outline"
          size={19}
          color={V3_COLORS.irisAccent}
          className="mr-[11px]"
        />
        <Text className="flex-1 text-[13.5px] leading-[19px] text-ink-primary">
          Email verification is required before you can request bookings.
        </Text>
      </View>

      <PillButton
        label="Sign In"
        onPress={submit}
        variant="primary"
        loading={isSubmitting}
      />

      <View className="mt-5 flex-row items-center justify-center">
        <Text className="text-sm text-ink-secondary">New to GoAlong? </Text>
        <TouchableOpacity onPress={onNavigateToRegister} activeOpacity={0.7}>
          <Text className="text-sm font-bold text-ink-primary">Create an account</Text>
        </TouchableOpacity>
      </View>

      <ForgotPasswordModal
        visible={forgotVisible}
        initialEmail={email}
        onClose={() => setForgotVisible(false)}
      />
    </AuthScreenScaffold>
  );
}


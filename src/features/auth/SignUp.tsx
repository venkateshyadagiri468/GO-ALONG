import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS } from '@/theme/v3Tokens';

import { AuthScreenScaffold } from './components/AuthScreenScaffold';
import { FormField } from './components/FormField';
import { LegalNoticeModal } from './components/LegalNoticeModal';
import { OnboardingHeader } from './components/OnboardingHeader';
import { useSignUp } from './hooks/useSignUp';

interface SignUpScreenProps {
  onBack: () => void;
  onSuccess: () => void;
  onNavigateToLogin: () => void;
}

export default function SignUpScreen({
  onBack,
  onSuccess,
  onNavigateToLogin,
}: SignUpScreenProps) {
  const [legalModalSection, setLegalModalSection] = useState<'terms' | 'privacy' | null>(
    null,
  );

  const {
    fullName,
    email,
    password,
    showPassword,
    agreedTerms,
    isSubmitting,
    error,
    updateFullName,
    updateEmail,
    updatePassword,
    togglePasswordVisibility,
    toggleAgreedTerms,
    submit,
  } = useSignUp({ onSuccess });

  return (
    <AuthScreenScaffold
      header={<OnboardingHeader step={2} totalSteps={4} onBack={onBack} />}
    >
      <Text className="text-[27px] font-extrabold leading-[33px] tracking-[-0.5px] text-ink-primary">Create your account</Text>
      <Text className="mb-[22px] mt-2 text-[14.5px] leading-[21px] text-ink-secondary">
        Join with email and password. You'll verify your email next.
      </Text>

      {error ? (
        <View className="mb-4 flex-row items-center rounded-[14px] border border-error-border bg-error-bg px-3 py-2.5">
          <Ionicons name="alert-circle-outline" size={18} color={V3_COLORS.errorText} />
          <Text className="ml-2 flex-1 text-[13px] leading-[18px] text-error-text">{error}</Text>
        </View>
      ) : null}

      <FormField
        label="Full name"
        placeholder="Your full name"
        value={fullName}
        onChangeText={updateFullName}
        autoCapitalize="words"
      />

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
        placeholder="Enter at least 8 characters"
        value={password}
        onChangeText={updatePassword}
        secureToggle
        showPassword={showPassword}
        onTogglePassword={togglePasswordVisibility}
        helperText="Minimum 8 characters with letters and at least one number"
      />

      {/* Terms of Service & Privacy Policy Agreement */}
      <View className="mb-5 mt-1 flex-row items-start">
        <TouchableOpacity
          onPress={toggleAgreedTerms}
          activeOpacity={0.8}
          className={`mr-[11px] mt-px h-[22px] w-[22px] items-center justify-center rounded-[6px] border-[1.5px] ${agreedTerms ? 'border-ink-primary bg-ink-primary' : 'border-ink-subtle bg-surface'}`}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreedTerms }}
          accessibilityLabel="Agree to Terms of Service and Privacy Policy"
        >
          {agreedTerms ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
        </TouchableOpacity>

        <Text className="flex-1 text-[13.5px] leading-5 text-ink-secondary">
          I agree to GoAlong's{' '}
          <Text
            className="font-bold text-ink-primary"
            onPress={() => setLegalModalSection('terms')}
          >
            Terms of Service
          </Text>{' '}
          and{' '}
          <Text
            className="font-bold text-ink-primary"
            onPress={() => setLegalModalSection('privacy')}
          >
            Privacy Policy
          </Text>
          .
        </Text>
      </View>

      <PillButton
        label="Create account"
        onPress={submit}
        variant="primary"
        loading={isSubmitting}
      />

      <View className="mt-5 flex-row items-center justify-center">
        <Text className="text-sm text-ink-secondary">Already have an account? </Text>
        <TouchableOpacity onPress={onNavigateToLogin} activeOpacity={0.7}>
          <Text className="text-sm font-bold text-ink-primary">Sign In</Text>
        </TouchableOpacity>
      </View>

      <LegalNoticeModal
        visible={legalModalSection !== null}
        initialSection={legalModalSection || 'terms'}
        onClose={() => setLegalModalSection(null)}
      />
    </AuthScreenScaffold>
  );
}



import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS } from '@/theme/v3Tokens';

import { AuthScreenScaffold } from './components/AuthScreenScaffold';
import { OnboardingHeader } from './components/OnboardingHeader';
import { OtpDigitField } from './components/OtpDigitField';
import { useEmailVerification } from './hooks/useEmailVerification';

interface VerifyEmailScreenProps {
  onBack: () => void;
  onChangeEmail: () => void;
  onComplete: () => void;
}

export default function VerifyEmailScreen({
  onBack,
  onChangeEmail,
  onComplete,
}: VerifyEmailScreenProps) {
  const {
    email,
    code,
    formattedTimer,
    canResend,
    canVerify,
    isSubmitting,
    isResending,
    error,
    notice,
    verifiedUser,
    updateCode,
    resendCode,
    submit,
  } = useEmailVerification();

  return (
    <AuthScreenScaffold
      header={<OnboardingHeader step={3} totalSteps={4} onBack={onBack} />}
    >
      {/* Top Peach Mail Icon Circle */}
      <View className="mb-4 h-[54px] w-[54px] items-center justify-center rounded-full bg-warm-peach">
        <Ionicons name="mail-open-outline" size={24} color={V3_COLORS.inkPrimary} />
      </View>

      <Text className="text-[27px] font-extrabold leading-[33px] tracking-[-0.5px] text-ink-primary">Verify your email</Text>
      <Text className="mb-[22px] mt-2 text-[14.5px] leading-[21px] text-ink-secondary">
        Enter the 6-digit code sent to <Text className="font-bold text-ink-primary">{email || 'your signup email'}</Text>. You
        can paste the full code directly.
      </Text>

      <Text className="mb-[10px] text-[13.5px] font-semibold text-ink-primary">6-digit verification code</Text>
      <OtpDigitField value={code} onChange={updateCode} />

      {/* Resend Timer + Change Email Row */}
      <View className="mb-[18px] mt-[14px] flex-row items-center justify-between">
        <TouchableOpacity
          onPress={resendCode}
          disabled={!canResend}
          activeOpacity={0.7}
          accessibilityRole="button"
        >
          <Text className={`text-[13.5px] font-semibold text-iris-accent ${!canResend ? 'opacity-75' : ''}`}>
            {isResending
              ? 'Sending code...'
              : canResend
                ? 'Resend code'
                : `Resend code (${formattedTimer})`}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onChangeEmail} activeOpacity={0.7} accessibilityRole="button">
          <Text className="text-[13.5px] font-semibold text-ink-primary">Change email</Text>
        </TouchableOpacity>
      </View>

      {error ? (
        <View className="mb-[14px] flex-row items-center rounded-[14px] border border-error-border bg-error-bg px-3 py-2.5">
          <Ionicons name="alert-circle-outline" size={18} color={V3_COLORS.errorText} />
          <Text className="ml-2 flex-1 text-[13px] leading-[18px] text-error-text">{error}</Text>
        </View>
      ) : null}

      {notice ? (
        <View className="mb-[14px] flex-row items-center rounded-[14px] border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-2.5">
          <Ionicons name="checkmark-circle-outline" size={18} color={V3_COLORS.irisAccent} />
          <Text className="ml-2 flex-1 text-[13px] leading-[18px] text-ink-primary">{notice}</Text>
        </View>
      ) : null}

      {verifiedUser ? (
        <View className="mt-1 rounded-[18px] border border-success-border bg-success-bg p-4">
          <View className="mb-[6px] flex-row items-center">
            <Ionicons name="checkmark-circle" size={22} color={V3_COLORS.successText} />
            <Text className="ml-2 text-base font-bold text-success-text">Email verified!</Text>
          </View>
          <Text className="mb-[14px] text-[13.5px] leading-[19px] text-ink-primary">
            Your temporary session for {verifiedUser.email} is active and ready for Step 4
            (Profile Setup).
          </Text>
          <PillButton
            label="Continue to Step 4"
            onPress={onComplete}
            variant="primary"
            className="mt-[2px]"
          />
        </View>
      ) : (
        <PillButton
          label="Verify & Continue"
          onPress={submit}
          variant="primary"
          disabled={!canVerify}
          loading={isSubmitting}
          className="mt-[2px]"
        />
      )}

    </AuthScreenScaffold>
  );
}



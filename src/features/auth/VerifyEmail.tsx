import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { API_CONFIG } from '@/config/api';
import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS, V3_RADII, V3_SHADOWS } from '@/theme/v3Tokens';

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
    previewExpiredState,
    previewVerifiedState,
  } = useEmailVerification();

  return (
    <AuthScreenScaffold
      header={<OnboardingHeader step={3} totalSteps={4} onBack={onBack} />}
    >
      {/* Top Peach Mail Icon Circle */}
      <View style={styles.iconCircle}>
        <Ionicons name="mail-open-outline" size={24} color={V3_COLORS.inkPrimary} />
      </View>

      <Text style={styles.title}>Verify your email</Text>
      <Text style={styles.subtitle}>
        Enter the 6-digit code sent to <Text style={styles.emailHighlight}>{email}</Text>. You
        can paste the full code directly.
      </Text>

      <Text style={styles.codeLabel}>6-digit verification code</Text>
      <OtpDigitField value={code} onChange={updateCode} />

      {/* Resend Timer + Change Email Row */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          onPress={resendCode}
          disabled={!canResend}
          activeOpacity={0.7}
          accessibilityRole="button"
        >
          <Text style={[styles.resendText, !canResend && styles.resendWaiting]}>
            {isResending
              ? 'Sending code...'
              : canResend
                ? 'Resend code'
                : `Resend code (${formattedTimer})`}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onChangeEmail} activeOpacity={0.7} accessibilityRole="button">
          <Text style={styles.changeEmailText}>Change email</Text>
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={18} color={V3_COLORS.errorText} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {notice ? (
        <View style={styles.noticeBanner}>
          <Ionicons name="checkmark-circle-outline" size={18} color={V3_COLORS.irisAccent} />
          <Text style={styles.noticeText}>{notice}</Text>
        </View>
      ) : null}

      {/* Prototype interface note (dev only or when mock mode is active) */}
      {__DEV__ && API_CONFIG.useMockAuth && !verifiedUser ? (
        <View style={styles.prototypeCard}>
          <Text style={styles.prototypeText}>
            Prototype interface: live email delivery and OTP validation are simulated here.
          </Text>
        </View>
      ) : null}

      {verifiedUser ? (
        <View style={styles.verifiedCard}>
          <View style={styles.verifiedHeader}>
            <Ionicons name="checkmark-circle" size={22} color={V3_COLORS.successText} />
            <Text style={styles.verifiedTitle}>Email verified!</Text>
          </View>
          <Text style={styles.verifiedBody}>
            Your temporary session for {verifiedUser.email} is active and ready for Step 4
            (Profile Setup).
          </Text>
          <PillButton
            label="Continue to Step 4"
            onPress={onComplete}
            variant="primary"
            style={styles.verifiedCta}
          />
        </View>
      ) : (
        <PillButton
          label="Verify & Continue"
          onPress={submit}
          variant="primary"
          disabled={!canVerify}
          loading={isSubmitting}
          style={styles.submitCta}
        />
      )}

      {__DEV__ ? (
        <View style={styles.devPreviewRow}>
          <TouchableOpacity onPress={previewExpiredState} activeOpacity={0.7}>
            <Text style={styles.devPreviewLink}>Preview expired</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={previewVerifiedState} activeOpacity={0.7}>
            <Text style={styles.devPreviewLink}>Preview verified</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </AuthScreenScaffold>
  );
}

const styles = StyleSheet.create({
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: V3_RADII.pill,
    backgroundColor: V3_COLORS.warmPeachPill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 27,
    lineHeight: 33,
    fontWeight: '800',
    color: V3_COLORS.inkPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14.5,
    lineHeight: 21,
    color: V3_COLORS.inkSecondary,
    marginBottom: 22,
  },
  emailHighlight: {
    fontWeight: '700',
    color: V3_COLORS.inkPrimary,
  },
  codeLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: V3_COLORS.inkPrimary,
    marginBottom: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 18,
  },
  resendText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: V3_COLORS.irisAccent,
  },
  resendWaiting: {
    opacity: 0.75,
  },
  changeEmailText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: V3_COLORS.inkPrimary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: V3_COLORS.errorBg,
    borderWidth: 1,
    borderColor: V3_COLORS.errorBorder,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
    lineHeight: 18,
    color: V3_COLORS.errorText,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  noticeText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
    lineHeight: 18,
    color: V3_COLORS.inkPrimary,
  },
  prototypeCard: {
    backgroundColor: V3_COLORS.surface,
    borderWidth: 1,
    borderColor: V3_COLORS.border,
    borderRadius: V3_RADII.card,
    padding: 15,
    marginBottom: 20,
    ...V3_SHADOWS.subtleCard,
  },
  prototypeText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: V3_COLORS.inkSecondary,
  },
  verifiedCard: {
    backgroundColor: V3_COLORS.successBg,
    borderWidth: 1,
    borderColor: V3_COLORS.successBorder,
    borderRadius: V3_RADII.card,
    padding: 16,
    marginTop: 4,
  },
  verifiedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  verifiedTitle: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '700',
    color: V3_COLORS.successText,
  },
  verifiedBody: {
    fontSize: 13.5,
    lineHeight: 19,
    color: V3_COLORS.inkPrimary,
    marginBottom: 14,
  },
  verifiedCta: {
    marginTop: 2,
  },
  submitCta: {
    marginTop: 2,
  },
  devPreviewRow: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 22,
  },
  devPreviewLink: {
    fontSize: 12.5,
    color: V3_COLORS.inkSecondary,
  },
});


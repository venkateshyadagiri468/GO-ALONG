import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS, V3_RADII, V3_SHADOWS } from '@/theme/v3Tokens';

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
  onNeedsEmailVerification?: () => void;
}

export default function LoginScreen({
  onLoginSuccess,
  onNavigateToRegister,
  onBack,
  onNeedsEmailVerification,
}: LoginScreenProps) {
  const [forgotVisible, setForgotVisible] = useState(false);

  const {
    email,
    password,
    showPassword,
    isSubmitting,
    error,
    needsVerification,
    updateEmail,
    updatePassword,
    togglePasswordVisibility,
    submit,
    prepareUnverifiedVerification,
    previewInvalidCredentials,
  } = useLogin({
    onSuccess: onLoginSuccess,
  });

  const handleGoVerify = () => {
    prepareUnverifiedVerification();
    onNeedsEmailVerification?.();
  };

  return (
    <AuthScreenScaffold
      header={
        <OnboardingHeader
          showBrandMark
          onBack={onBack || onNavigateToRegister}
        />
      }
    >
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Sign in with your email and password.</Text>

      {error ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={18} color={V3_COLORS.errorText} />
          <View style={styles.errorContent}>
            <Text style={styles.errorText}>{error}</Text>
            {needsVerification && onNeedsEmailVerification ? (
              <TouchableOpacity onPress={handleGoVerify} activeOpacity={0.7}>
                <Text style={styles.verifyRecoveryLink}>Verify email now →</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      ) : null}

      <FormField
        label="Email address"
        leftIcon="mail-outline"
        placeholder="aarav.sharma@gmail.com"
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
      <View style={styles.policyCard}>
        <Ionicons
          name="mail-unread-outline"
          size={19}
          color={V3_COLORS.irisAccent}
          style={styles.policyIcon}
        />
        <Text style={styles.policyText}>
          Email verification is required before you can request bookings.
        </Text>
      </View>

      <PillButton
        label="Sign In"
        onPress={submit}
        variant="primary"
        loading={isSubmitting}
      />

      {__DEV__ ? (
        <TouchableOpacity
          onPress={previewInvalidCredentials}
          activeOpacity={0.7}
          style={styles.devPreviewBtn}
        >
          <Text style={styles.devPreviewText}>Preview invalid credentials state</Text>
        </TouchableOpacity>
      ) : null}

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>New to GoAlong? </Text>
        <TouchableOpacity onPress={onNavigateToRegister} activeOpacity={0.7}>
          <Text style={styles.footerLink}>Create an account</Text>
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

const styles = StyleSheet.create({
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: V3_COLORS.errorBg,
    borderWidth: 1,
    borderColor: V3_COLORS.errorBorder,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  errorContent: {
    flex: 1,
    marginLeft: 8,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 18,
    color: V3_COLORS.errorText,
  },
  verifyRecoveryLink: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '700',
    color: V3_COLORS.irisAccent,
  },
  policyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: V3_COLORS.surface,
    borderWidth: 1,
    borderColor: V3_COLORS.border,
    borderRadius: V3_RADII.card,
    paddingHorizontal: 15,
    paddingVertical: 14,
    marginTop: 2,
    marginBottom: 22,
    ...V3_SHADOWS.subtleCard,
  },
  policyIcon: {
    marginRight: 11,
  },
  policyText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 19,
    color: V3_COLORS.inkPrimary,
  },
  devPreviewBtn: {
    marginTop: 14,
    alignSelf: 'center',
    paddingVertical: 4,
  },
  devPreviewText: {
    fontSize: 12.5,
    color: V3_COLORS.inkSecondary,
  },
  footerRow: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: V3_COLORS.inkSecondary,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
    color: V3_COLORS.inkPrimary,
  },
});

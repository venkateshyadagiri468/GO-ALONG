import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS, V3_RADII } from '@/theme/v3Tokens';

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
      <Text style={styles.title}>Create your account</Text>
      <Text style={styles.subtitle}>
        Join with email and password. You'll verify your email next.
      </Text>

      {error ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={18} color={V3_COLORS.errorText} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <FormField
        label="Full name"
        placeholder="Aarav Sharma"
        value={fullName}
        onChangeText={updateFullName}
        autoCapitalize="words"
      />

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
        placeholder="Enter at least 8 characters"
        value={password}
        onChangeText={updatePassword}
        secureToggle
        showPassword={showPassword}
        onTogglePassword={togglePasswordVisibility}
        helperText="Minimum 8 characters with letters and at least one number"
      />

      {/* Terms of Service & Privacy Policy Agreement */}
      <View style={styles.termsRow}>
        <TouchableOpacity
          onPress={toggleAgreedTerms}
          activeOpacity={0.8}
          style={[styles.checkbox, agreedTerms && styles.checkboxChecked]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreedTerms }}
          accessibilityLabel="Agree to Terms of Service and Privacy Policy"
        >
          {agreedTerms ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
        </TouchableOpacity>

        <Text style={styles.termsText}>
          I agree to GoAlong's{' '}
          <Text
            style={styles.legalLink}
            onPress={() => setLegalModalSection('terms')}
          >
            Terms of Service
          </Text>{' '}
          and{' '}
          <Text
            style={styles.legalLink}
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

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <TouchableOpacity onPress={onNavigateToLogin} activeOpacity={0.7}>
          <Text style={styles.footerLink}>Sign In</Text>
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
    alignItems: 'center',
    backgroundColor: V3_COLORS.errorBg,
    borderWidth: 1,
    borderColor: V3_COLORS.errorBorder,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
    lineHeight: 18,
    color: V3_COLORS.errorText,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
    marginBottom: 22,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: V3_RADII.checkbox,
    borderWidth: 1.5,
    borderColor: V3_COLORS.inkSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
    marginTop: 1,
    backgroundColor: V3_COLORS.surface,
  },
  checkboxChecked: {
    backgroundColor: V3_COLORS.inkPrimary,
    borderColor: V3_COLORS.inkPrimary,
  },
  termsText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 20,
    color: V3_COLORS.inkSecondary,
  },
  legalLink: {
    fontWeight: '700',
    color: V3_COLORS.inkPrimary,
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


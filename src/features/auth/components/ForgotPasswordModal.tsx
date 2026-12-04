import React, { useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS, V3_RADII } from '@/theme/v3Tokens';

import { validateEmail } from '../utils/validators';
import { FormField } from './FormField';

interface ForgotPasswordModalProps {
  visible: boolean;
  initialEmail?: string;
  onClose: () => void;
}

/** Password reset dialog honoring PRD anti-enumeration messaging. */
export function ForgotPasswordModal({
  visible,
  initialEmail = '',
  onClose,
}: ForgotPasswordModalProps) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleClose = () => {
    setError('');
    setSent(false);
    onClose();
  };

  const handleSubmit = () => {
    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Reset password</Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close reset password dialog"
            >
              <Ionicons name="close" size={19} color={V3_COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          {sent ? (
            <View style={styles.sentBlock}>
              <Text style={styles.bodyText}>
                If an account exists for <Text style={styles.bold}>{email.trim()}</Text>, you
                will receive password reset instructions shortly.
              </Text>
              <PillButton label="Back to Sign In" onPress={handleClose} variant="primary" />
            </View>
          ) : (
            <>
              <Text style={styles.bodyText}>
                Enter the email linked to your GoAlong account to receive reset instructions.
              </Text>
              <FormField
                label="Email address"
                leftIcon="mail-outline"
                placeholder="you@example.com"
                keyboardType="email-address"
                value={email}
                onChangeText={(val) => {
                  setEmail(val);
                  setError('');
                }}
              />
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
              <PillButton label="Send Reset Link" onPress={handleSubmit} variant="primary" />
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 34, 53, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: V3_COLORS.surface,
    borderRadius: 22,
    padding: 22,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: V3_COLORS.inkPrimary,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: V3_RADII.pill,
    backgroundColor: V3_COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 20,
    color: V3_COLORS.inkSecondary,
    marginBottom: 16,
  },
  bold: {
    fontWeight: '700',
    color: V3_COLORS.inkPrimary,
  },
  errorText: {
    fontSize: 13,
    color: V3_COLORS.errorText,
    marginTop: -8,
    marginBottom: 12,
  },
  sentBlock: {
    paddingTop: 4,
  },
});


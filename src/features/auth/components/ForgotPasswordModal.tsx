import React, { useEffect, useState } from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS } from '@/theme/v3Tokens';

import { validateEmail } from '../utils/validators';
import { requestPasswordReset } from '../services/auth.service';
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (visible) setEmail(initialEmail);
  }, [initialEmail, visible]);

  const handleClose = () => {
    setError('');
    setSent(false);
    onClose();
  };

  const handleSubmit = async () => {
    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }
    setError('');
    try {
      setIsSubmitting(true);
      await requestPasswordReset(email.trim().toLowerCase());
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset link. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={handleClose}>
      <View className="flex-1 justify-center bg-[rgba(24,34,53,0.45)] px-6">
        <View className="rounded-[22px] bg-surface p-[22px]">
          <View className="mb-[10px] flex-row items-center justify-between">
            <Text className="text-xl font-bold text-ink-primary">Reset password</Text>
            <TouchableOpacity
              onPress={handleClose}
              className="h-8 w-8 items-center justify-center rounded-full bg-surface-muted"
              accessibilityRole="button"
              accessibilityLabel="Close reset password dialog"
            >
            <Ionicons name="close" size={19} color={V3_COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          {sent ? (
            <View className="pt-1">
              <Text className="mb-4 text-sm leading-5 text-ink-secondary">
                If an account exists for <Text className="font-bold text-ink-primary">{email.trim()}</Text>, you
                will receive a password reset link shortly. Open it on this device to choose a new password.
              </Text>
              <PillButton label="Back to Sign In" onPress={handleClose} variant="primary" />
            </View>
          ) : (
            <>
              <Text className="mb-4 text-sm leading-5 text-ink-secondary">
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
              {error ? <Text className="-mt-2 mb-3 text-[13px] text-error-text">{error}</Text> : null}
              <PillButton label="Send Reset Link" onPress={handleSubmit} variant="primary" loading={isSubmitting} />
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}



import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { V3_COLORS } from '@/theme/v3Tokens';

interface AuthErrorProps {
  message: string;
}

/** Shared V3 inline error banner aligned with auth/onboarding surface tokens. */
export function AuthError({ message }: AuthErrorProps) {
  if (!message) return null;

  return (
    <View className="mb-4 flex-row items-start rounded-[14px] border border-error-border bg-error-bg px-3 py-2.5">
      <Ionicons name="alert-circle-outline" size={18} color={V3_COLORS.errorText} className="mt-0.5" />
      <Text className="ml-2 flex-1 text-[13px] leading-[18px] text-error-text">
        {message}
      </Text>
    </View>
  );
}

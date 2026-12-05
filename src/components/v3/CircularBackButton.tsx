import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { V3_COLORS } from '@/theme/v3Tokens';

interface CircularBackButtonProps {
  onPress: () => void;
  accessibilityLabel?: string;
}

/** Shared circular white back button used across V3 auth & onboarding screens. */
export function CircularBackButton({
  onPress,
  accessibilityLabel = 'Go back',
}: CircularBackButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="h-10 w-10 items-center justify-center rounded-full border border-border bg-surface shadow-sm"
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name="arrow-back" size={19} color={V3_COLORS.inkPrimary} />
    </TouchableOpacity>
  );
}


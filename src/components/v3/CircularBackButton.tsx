import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { V3_COLORS, V3_RADII, V3_SHADOWS } from '@/theme/v3Tokens';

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
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name="arrow-back" size={19} color={V3_COLORS.inkPrimary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: V3_RADII.pill,
    backgroundColor: V3_COLORS.surface,
    borderWidth: 1,
    borderColor: V3_COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...V3_SHADOWS.subtleCard,
  },
});


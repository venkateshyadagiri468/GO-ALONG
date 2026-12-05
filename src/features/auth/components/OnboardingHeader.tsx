import React from 'react';
import { Platform, StatusBar as RNStatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CircularBackButton } from '@/components/v3/CircularBackButton';
import { GoAlongMark } from '@/components/v3/GoAlongMark';
import { V3_COLORS, V3_RADII } from '@/theme/v3Tokens';

interface OnboardingHeaderProps {
  onBack: () => void;
  step?: number;
  totalSteps?: number;
  showBrandMark?: boolean;
}

/** Top header bar with circular back button, step/logo indicator, and progress track. */
export function OnboardingHeader({
  onBack,
  step,
  totalSteps = 4,
  showBrandMark = false,
}: OnboardingHeaderProps) {
  const insets = useSafeAreaInsets();
  const topPadding =
    Math.max(insets.top, Platform.OS === 'android' ? RNStatusBar.currentHeight || 28 : 16) + 8;

  const progressRatio = step && totalSteps > 0 ? Math.min(Math.max(step / totalSteps, 0), 1) : 0;

  return (
    <View style={[styles.wrapper, { paddingTop: topPadding }]}>
      <View style={styles.topRow}>
        <CircularBackButton onPress={onBack} />

        {showBrandMark ? (
          <GoAlongMark />
        ) : step ? (
          <Text style={styles.stepLabel}>
            Step {step} of {totalSteps}
          </Text>
        ) : null}
      </View>

      {step ? (
        <View style={styles.progressTrack} accessibilityRole="progressbar">
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round(progressRatio * 100)}%` },
            ]}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 24,
    paddingBottom: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  stepLabel: {
    fontSize: 13.5,
    fontWeight: '500',
    color: V3_COLORS.inkSecondary,
  },
  progressTrack: {
    width: '100%',
    height: 3.5,
    borderRadius: V3_RADII.pill,
    backgroundColor: V3_COLORS.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: V3_RADII.pill,
    backgroundColor: V3_COLORS.inkPrimary,
  },
});


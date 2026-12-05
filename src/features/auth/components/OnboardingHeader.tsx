import React from 'react';
import { Platform, StatusBar as RNStatusBar, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CircularBackButton } from '@/components/v3/CircularBackButton';
import { GoAlongMark } from '@/components/v3/GoAlongMark';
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
    <View className="px-6 pb-1" style={{ paddingTop: topPadding }}>
      <View className="mb-[14px] flex-row items-center justify-between">
        <CircularBackButton onPress={onBack} />

        {showBrandMark ? (
          <GoAlongMark />
        ) : step ? (
          <Text className="text-[13.5px] font-medium text-ink-secondary">
            Step {step} of {totalSteps}
          </Text>
        ) : null}
      </View>

      {step ? (
        <View className="h-[3.5px] w-full overflow-hidden rounded-full bg-border" accessibilityRole="progressbar">
          <View
            className="h-full rounded-full bg-ink-primary"
            style={{ width: `${Math.round(progressRatio * 100)}%` }}
          />
        </View>
      ) : null}
    </View>
  );
}



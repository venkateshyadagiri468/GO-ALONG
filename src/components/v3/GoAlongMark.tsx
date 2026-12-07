import React from 'react';
import { Text, View } from 'react-native';

interface GoAlongMarkProps {
  /** Whether to render the "GoAlong" wordmark next to the emblem. */
  showWordmark?: boolean;
}

/** Interlocking dark-navy and vibrant-orange GoAlong brand mark. */
export function GoAlongMark({ showWordmark = true }: GoAlongMarkProps) {
  return (
    <View className="flex-row items-center">
      <View
        className="relative h-[15px] w-[22px] justify-center"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <View className="absolute left-0 top-0 h-[15px] w-[15px] rounded-full bg-ink-navy-mark" />
        <View className="absolute left-[8px] top-[1px] h-[14px] w-[14px] rounded-full bg-brand-orange opacity-95" />
        <View className="absolute left-[9px] top-[5px] h-[6px] w-[6px] rounded-full bg-surface" />
      </View>
      {showWordmark ? <Text className="ml-2 text-base font-bold tracking-[-0.25px] text-ink-primary">GoAlong</Text> : null}
    </View>
  );
}


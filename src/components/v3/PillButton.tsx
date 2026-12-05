import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';

interface PillButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  accessibilityLabel?: string;
}

/**
 * Full-width GoAlong V3 pill button using TouchableOpacity + static styles
 * to avoid NativeWind Pressable style-callback stripping on Android.
 */
export function PillButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  className,
  accessibilityLabel,
}: PillButtonProps) {
  const isPrimary = variant === 'primary';
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.86}
      className={`h-[54px] w-full flex-row items-center justify-center rounded-full ${isPrimary ? 'bg-brand-orange' : 'border border-border bg-surface shadow-sm'} ${isDisabled ? 'opacity-50' : ''} ${className || ''}`}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#182235" />
      ) : (
        <Text className="text-base font-bold tracking-[-0.1px] text-ink-primary">{label}</Text>
      )}
    </TouchableOpacity>
  );
}


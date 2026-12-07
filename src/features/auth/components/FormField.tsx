import React, { useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type KeyboardTypeOptions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { V3_COLORS } from '@/theme/v3Tokens';

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  secureToggle?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  rightLabelAction?: {
    label: string;
    onPress: () => void;
  };
  helperText?: string;
  maxLength?: number;
  containerClassName?: string;
}

/** Shared V3 form field supporting optional right label action and password visibility toggle. */
export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  leftIcon,
  keyboardType = 'default',
  autoCapitalize = 'none',
  secureToggle = false,
  showPassword = false,
  onTogglePassword,
  rightLabelAction,
  helperText,
  maxLength,
  containerClassName,
}: FormFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View className={containerClassName ?? 'mb-4'}>
      <View className="mb-[7px] flex-row items-center justify-between">
        <Text className="text-[13.5px] font-semibold text-ink-primary">{label}</Text>
        {rightLabelAction ? (
          <TouchableOpacity
            onPress={rightLabelAction.onPress}
            activeOpacity={0.7}
            accessibilityRole="button"
          >
            <Text className="text-[13px] font-semibold text-iris-accent">{rightLabelAction.label}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View className={`h-[52px] flex-row items-center rounded-2xl border bg-surface px-[14px] ${focused ? 'border-ink-primary' : 'border-border'}`}>
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={V3_COLORS.inkMuted}
            className="mr-[10px]"
          />
        ) : null}

        <TextInput
          className="h-full flex-1 py-0 text-[15px] text-ink-primary"
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={V3_COLORS.inkSubtle}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          maxLength={maxLength}
          secureTextEntry={secureToggle && !showPassword}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />

        {secureToggle && onTogglePassword ? (
          <TouchableOpacity
            onPress={onTogglePassword}
            activeOpacity={0.7}
            className="ml-1 p-[6px]"
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={19}
              color={V3_COLORS.inkMuted}
            />
          </TouchableOpacity>
        ) : null}
      </View>

      {helperText ? <Text className="mt-[7px] text-[12.5px] leading-[17px] text-ink-secondary">{helperText}</Text> : null}
    </View>
  );
}



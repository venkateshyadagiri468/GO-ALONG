import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type KeyboardTypeOptions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { V3_COLORS, V3_RADII } from '@/theme/v3Tokens';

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
}: FormFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {rightLabelAction ? (
          <TouchableOpacity
            onPress={rightLabelAction.onPress}
            activeOpacity={0.7}
            accessibilityRole="button"
          >
            <Text style={styles.rightActionText}>{rightLabelAction.label}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={[styles.inputBox, focused && styles.inputBoxFocused]}>
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={V3_COLORS.inkMuted}
            style={styles.leftIcon}
          />
        ) : null}

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={V3_COLORS.inkSubtle}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          secureTextEntry={secureToggle && !showPassword}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />

        {secureToggle && onTogglePassword ? (
          <TouchableOpacity
            onPress={onTogglePassword}
            activeOpacity={0.7}
            style={styles.eyeButton}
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

      {helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '600',
    color: V3_COLORS.inkPrimary,
  },
  rightActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: V3_COLORS.irisAccent,
  },
  inputBox: {
    height: 52,
    borderRadius: V3_RADII.input,
    borderWidth: 1,
    borderColor: V3_COLORS.border,
    backgroundColor: V3_COLORS.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputBoxFocused: {
    borderColor: V3_COLORS.inkPrimary,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: V3_COLORS.inkPrimary,
    paddingVertical: 0,
  },
  eyeButton: {
    padding: 6,
    marginLeft: 4,
  },
  helperText: {
    marginTop: 7,
    fontSize: 12.5,
    lineHeight: 17,
    color: V3_COLORS.inkSecondary,
  },
});


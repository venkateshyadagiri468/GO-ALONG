import React, { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { V3_COLORS, V3_RADII } from '@/theme/v3Tokens';

import { AUTH_RULES, normalizeOtpInput } from '../utils/validators';

interface OtpDigitFieldProps {
  value: string;
  onChange: (code: string) => void;
}

/**
 * Single transparent overlay TextInput driving 6 styled visual digit boxes.
 * Preserves native Android long-press Paste menus and iOS QuickType OTP autofill.
 */
export function OtpDigitField({ value, onChange }: OtpDigitFieldProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  const handleChangeText = (raw: string) => {
    onChange(normalizeOtpInput(raw, value));
  };

  const activeIndex = Math.min(value.length, AUTH_RULES.otpLength - 1);

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      style={styles.wrapper}
      accessible={false}
    >
      <View style={styles.boxesRow} pointerEvents="none">
        {Array.from({ length: AUTH_RULES.otpLength }).map((_, idx) => {
          const digit = value[idx] ?? '';
          const isCurrentBox = focused && idx === activeIndex;
          const isFilled = digit.length > 0;

          return (
            <View
              key={idx}
              style={[
                styles.box,
                isFilled && styles.boxFilled,
                isCurrentBox && styles.boxActive,
              ]}
            >
              <Text style={styles.digitText}>{digit}</Text>
            </View>
          );
        })}
      </View>

      {/* Transparent ink (never opacity: 0) keeps native Paste & selection menus working on Android */}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChangeText}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        caretHidden
        selectionColor="transparent"
        style={styles.overlayInput}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel="6-digit verification code"
        accessibilityHint="Enter or paste the 6-digit verification code sent to your email"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    width: '100%',
    height: 58,
  },
  boxesRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  box: {
    flex: 1,
    height: 58,
    borderRadius: V3_RADII.otpCell,
    borderWidth: 1.2,
    borderColor: V3_COLORS.border,
    backgroundColor: V3_COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxFilled: {
    borderColor: '#94A3B8',
  },
  boxActive: {
    borderWidth: 1.6,
    borderColor: V3_COLORS.inkPrimary,
  },
  digitText: {
    fontSize: 22,
    fontWeight: '700',
    color: V3_COLORS.inkPrimary,
  },
  overlayInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
    color: 'transparent',
    backgroundColor: 'transparent',
    fontSize: 22,
  },
});


import React, { useRef, useState, type ComponentRef } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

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
      className="relative h-[58px] w-full"
      accessible={false}
    >
      <View className="flex-1 flex-row gap-2" pointerEvents="none">
        {Array.from({ length: AUTH_RULES.otpLength }).map((_, idx) => {
          const digit = value[idx] ?? '';
          const isCurrentBox = focused && idx === activeIndex;
          const isFilled = digit.length > 0;

          return (
            <View
              key={idx}
              className={`h-[58px] flex-1 items-center justify-center rounded-[14px] border bg-surface ${isCurrentBox ? 'border-[1.6px] border-ink-primary' : isFilled ? 'border-ink-subtle' : 'border-border'}`}
            >
              <Text className="text-[22px] font-bold text-ink-primary">{digit}</Text>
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
        className="absolute inset-0 z-10 bg-transparent text-[22px] text-transparent"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel="6-digit verification code"
        accessibilityHint="Enter or paste the 6-digit verification code sent to your email"
      />
    </Pressable>
  );
}


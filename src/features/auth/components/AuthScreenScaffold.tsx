import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface AuthScreenScaffoldProps {
  header?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Shared responsive keyboard-safe screen wrapper for V3 auth and onboarding steps.
 * Uses Android `undefined` avoiding behavior so native window resizing is never double-shrunk.
 */
export function AuthScreenScaffold({ header, children }: AuthScreenScaffoldProps) {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-canvas">
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: Math.max(insets.bottom, 24) }}
          keyboardShouldPersistTaps="handled"
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          {header}
          <View className="flex-1 px-6 pt-[18px]">{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}



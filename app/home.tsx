import React from 'react';
import { ActivityIndicator, Image, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GoAlongMark } from '@/components/v3/GoAlongMark';
import { PillButton } from '@/components/v3/PillButton';
import { resolveMediaUrl } from '@/config/api';
import { useAuthFlow } from '@/features/auth/context/AuthFlowContext';
import { V3_COLORS } from '@/theme/v3Tokens';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { authenticatedUser, clearAuthSession, resetOnboardingDraft, isSessionReady } = useAuthFlow();

  const avatarUri = resolveMediaUrl(authenticatedUser?.profileImageUrl);

  const handleSignOut = () => {
    clearAuthSession();
    resetOnboardingDraft();
    router.replace('/');
  };

  return (
    <View className="flex-1 bg-canvas">
      <StatusBar style="dark" />
      <ScrollView
        className="flex-1 px-6"
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, 20) + 12,
          paddingBottom: Math.max(insets.bottom, 24),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-6 flex-row items-center justify-between">
          <GoAlongMark />
          <View className="rounded-full bg-warm-peach px-3 py-1">
            <Text className="text-xs font-semibold text-warm-text">Customer Account</Text>
          </View>
        </View>

        {!isSessionReady ? (
          <View className="items-center rounded-[18px] border border-border bg-surface p-5">
            <ActivityIndicator color={V3_COLORS.inkPrimary} />
            <Text className="mt-3 text-sm text-ink-secondary">Restoring your session…</Text>
          </View>
        ) : !authenticatedUser ? (
          <View className="rounded-[18px] border border-border bg-surface p-5">
            <Text className="mb-1.5 text-lg font-bold text-ink-primary">Not signed in</Text>
            <Text className="mb-4 text-sm text-ink-secondary">
              Sign in or create an account to explore companions in GoAlong.
            </Text>
            <PillButton label="Back to Welcome" onPress={() => router.replace('/')} variant="primary" />
          </View>
        ) : (
          <>
            <View className="mb-5 flex-row items-center gap-4 rounded-[18px] border border-border bg-surface p-4">
              <View className="h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-warm-ivory">
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} className="h-full w-full" resizeMode="cover" />
                ) : (
                  <Ionicons name="person-outline" size={26} color={V3_COLORS.inkPrimary} />
                )}
              </View>
              <View className="flex-1">
                <Text className="text-xl font-extrabold text-ink-primary">
                  Welcome, {authenticatedUser.displayName || authenticatedUser.fullName || 'Explorer'}
                </Text>
                {authenticatedUser.city ? (
                  <Text className="mt-0.5 text-sm text-ink-secondary">{authenticatedUser.city}</Text>
                ) : null}
              </View>
            </View>

            <View className="mb-5 rounded-[18px] border border-border bg-surface p-4">
              <Text className="mb-2 text-sm font-bold text-ink-primary">Saved Profile</Text>
              <Text className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Languages
              </Text>
              <Text className="mb-3 text-sm text-ink-primary">
                {authenticatedUser.preferredLanguages?.join(', ') || 'None selected'}
              </Text>
              <Text className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Interests
              </Text>
              <Text className="mb-3 text-sm text-ink-primary">
                {authenticatedUser.interests?.join(', ') || 'None selected'}
              </Text>
              <Text className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Session Preference
              </Text>
              <Text className="mb-3 text-sm text-ink-primary">
                {authenticatedUser.sessionPreferences?.join(', ') || 'Not specified'}
              </Text>
              {authenticatedUser.intro ? (
                <>
                  <Text className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Intro
                  </Text>
                  <Text className="text-sm leading-5 text-ink-secondary">
                    {authenticatedUser.intro}
                  </Text>
                </>
              ) : null}
            </View>

            <View className="mb-6 flex-row items-start rounded-[18px] bg-warm-ivory p-4">
              <Ionicons
                name="compass-outline"
                size={20}
                color={V3_COLORS.warmText}
                className="mr-2.5 mt-0.5"
              />
              <Text className="flex-1 text-[13px] leading-[18px] text-ink-secondary">
                Your profile is saved! Discovery & Companion Browse will connect into this home route next.
              </Text>
            </View>

            <PillButton
              label="Edit Profile Setup"
              onPress={() => router.push('/(auth)/register/profile-setup')}
              variant="secondary"
              className="mb-3"
            />
            <PillButton label="Sign Out" onPress={handleSignOut} variant="primary" />
          </>
        )}
      </ScrollView>
    </View>
  );
}

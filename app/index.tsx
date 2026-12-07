import React from 'react';
import {
  Image,
  ActivityIndicator,
  Platform,
  ScrollView,
  StatusBar as RNStatusBar,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GoAlongMark } from '@/components/v3/GoAlongMark';
import { PillButton } from '@/components/v3/PillButton';
import { useAuthFlow } from '@/features/auth/context/AuthFlowContext';
import { useEffect } from 'react';

export default function Index() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { authenticatedUser, isSessionReady } = useAuthFlow();

  useEffect(() => {
    if (!isSessionReady || !authenticatedUser) return;
    router.replace(authenticatedUser.onboardingComplete ? '/home' : '/(auth)/register/profile-setup');
  }, [authenticatedUser, isSessionReady, router]);

  if (!isSessionReady || authenticatedUser) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator color="#182235" />
      </View>
    );
  }

  // Keep the hero image at half the viewport height to match the Stitch proportions across screen sizes
  const heroHeight = Math.max(Math.round(height * 0.5), 300);

  // Large circular chord creates a shallow ~11px upward convex white curve at the bottom of the hero image
  const archDiameter = Math.max(Math.round(width * 8.2), 1600);
  const pillTopOffset =
    Math.max(insets.top, Platform.OS === 'android' ? RNStatusBar.currentHeight || 28 : 20) + 12;

  const handleGetStarted = () => {
    router.push('/(auth)/register');
  };

  const handleLogin = () => {
    router.push('/(auth)/login');
  };

  return (
    <View className="flex-1 bg-canvas">
      <StatusBar style="dark" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: Math.max(insets.bottom, 20) }}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Hero Image Section */}
        <View className="relative w-full overflow-hidden bg-[#DCE3EC]" style={{ height: heroHeight }}>
          <Image
            source={require('../assets/images/hero-community.jpg')}
            className="h-full w-full"
            resizeMode="cover"
          />

          {/* Floating GoAlong Brand Pill */}
          <View className="absolute left-[22px] h-[38px] flex-row items-center rounded-full bg-surface pl-[13px] pr-4 shadow-md" style={{ top: pillTopOffset }}>
            <GoAlongMark />
          </View>

          {/* Subtle Convex Upward Curve Masking Bottom of Hero */}
          <View className="absolute bottom-0 left-0 right-0 h-[14px] items-center overflow-hidden" pointerEvents="none">
            <View
              className="absolute top-0 bg-canvas"
              style={{ width: archDiameter, height: archDiameter, borderRadius: archDiameter / 2 }}
            />
          </View>
        </View>

        {/* Clean White Transition Space + Full-Width Subtle Hairline Divider */}
        <View className="h-[14px] bg-canvas" />
        <View className="h-px w-full bg-hairline" />

        {/* Lower Editorial Headline, Subtitle, CTAs & Trust Caption */}
        <View className="flex-1 justify-between bg-canvas px-6 pt-[14px]">
          <View className="mb-6">
            <Text className="text-[32px] font-extrabold leading-[37px] tracking-[-0.7px] text-ink-primary">
              Good moments{'\n'}are better together.
            </Text>
            <Text className="mt-3 text-[15.5px] leading-[22px] text-ink-secondary">
              Find someone to talk to, explore with, or{'\n'}simply share the moment.
            </Text>
          </View>

          <View className="pt-2">
            <PillButton label="Get Started" onPress={handleGetStarted} variant="primary" />

            <PillButton
              label="I already have an account"
              onPress={handleLogin}
              variant="secondary"
              className="mt-3"
            />

            <Text className="mt-[14px] text-center text-xs leading-4 text-ink-muted">
              Adults 18+ · Respectful, non-dating companionship
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}


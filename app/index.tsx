import React from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GoAlongMark } from '@/components/v3/GoAlongMark';
import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS, V3_RADII, V3_SHADOWS } from '@/theme/v3Tokens';

export default function Index() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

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
    <View style={styles.root}>
      <StatusBar style="dark" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) },
        ]}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Hero Image Section */}
        <View style={[styles.heroContainer, { height: heroHeight }]}>
          <Image
            source={require('../assets/images/hero-community.jpg')}
            style={styles.heroImage}
            resizeMode="cover"
          />

          {/* Floating GoAlong Brand Pill */}
          <View style={[styles.brandPill, { top: pillTopOffset }]}>
            <GoAlongMark />
          </View>

          {/* Subtle Convex Upward Curve Masking Bottom of Hero */}
          <View style={styles.curveClip} pointerEvents="none">
            <View
              style={[
                styles.curveCircle,
                {
                  width: archDiameter,
                  height: archDiameter,
                  borderRadius: archDiameter / 2,
                },
              ]}
            />
          </View>
        </View>

        {/* Clean White Transition Space + Full-Width Subtle Hairline Divider */}
        <View style={styles.transitionBand} />
        <View style={styles.hairlineDivider} />

        {/* Lower Editorial Headline, Subtitle, CTAs & Trust Caption */}
        <View style={styles.bodyContainer}>
          <View style={styles.copyBlock}>
            <Text style={styles.headline}>
              Good moments{'\n'}are better together.
            </Text>
            <Text style={styles.subtitle}>
              Find someone to talk to, explore with, or{'\n'}simply share the moment.
            </Text>
          </View>

          <View style={styles.actionsBlock}>
            <PillButton label="Get Started" onPress={handleGetStarted} variant="primary" />

            <PillButton
              label="I already have an account"
              onPress={handleLogin}
              variant="secondary"
              style={styles.secondarySpacer}
            />

            <Text style={styles.footerCaption}>
              Adults 18+ · Respectful, non-dating companionship
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: V3_COLORS.canvas,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroContainer: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#DCE3EC',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  brandPill: {
    position: 'absolute',
    left: 22,
    height: 38,
    paddingLeft: 13,
    paddingRight: 16,
    borderRadius: V3_RADII.pill,
    backgroundColor: V3_COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    ...V3_SHADOWS.floatingPill,
  },
  curveClip: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 14,
    overflow: 'hidden',
    alignItems: 'center',
  },
  curveCircle: {
    position: 'absolute',
    top: 0,
    backgroundColor: V3_COLORS.canvas,
  },
  transitionBand: {
    height: 14,
    backgroundColor: V3_COLORS.canvas,
  },
  hairlineDivider: {
    width: '100%',
    height: StyleSheet.hairlineWidth,
    backgroundColor: V3_COLORS.hairline,
  },
  bodyContainer: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 14,
    backgroundColor: V3_COLORS.canvas,
  },
  copyBlock: {
    marginBottom: 24,
  },
  headline: {
    fontSize: 32,
    lineHeight: 37,
    fontWeight: '800',
    color: V3_COLORS.inkPrimary,
    letterSpacing: -0.7,
  },
  subtitle: {
    marginTop: 12,
    fontSize: 15.5,
    lineHeight: 22,
    fontWeight: '400',
    color: V3_COLORS.inkSecondary,
  },
  actionsBlock: {
    paddingTop: 8,
  },
  secondarySpacer: {
    marginTop: 12,
  },
  footerCaption: {
    marginTop: 14,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 16,
    color: V3_COLORS.inkMuted,
  },
});

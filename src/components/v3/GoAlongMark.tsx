import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { V3_COLORS } from '@/theme/v3Tokens';

interface GoAlongMarkProps {
  /** Whether to render the "GoAlong" wordmark next to the emblem. */
  showWordmark?: boolean;
}

/** Interlocking dark-navy and vibrant-orange GoAlong brand mark. */
export function GoAlongMark({ showWordmark = true }: GoAlongMarkProps) {
  return (
    <View style={styles.container}>
      <View
        style={styles.markWrapper}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <View style={styles.navyCircle} />
        <View style={styles.orangeCircle} />
        <View style={styles.whiteCore} />
      </View>
      {showWordmark ? <Text style={styles.wordmark}>GoAlong</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  markWrapper: {
    width: 22,
    height: 15,
    position: 'relative',
    justifyContent: 'center',
  },
  navyCircle: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: V3_COLORS.inkNavyMark,
  },
  orangeCircle: {
    position: 'absolute',
    left: 8,
    top: 0.75,
    width: 13.5,
    height: 13.5,
    borderRadius: 6.75,
    backgroundColor: V3_COLORS.brandOrange,
    opacity: 0.94,
  },
  whiteCore: {
    position: 'absolute',
    left: 9,
    top: 4.5,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: V3_COLORS.surface,
  },
  wordmark: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '700',
    color: V3_COLORS.inkPrimary,
    letterSpacing: -0.25,
  },
});


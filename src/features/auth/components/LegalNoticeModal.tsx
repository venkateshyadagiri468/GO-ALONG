import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS, V3_RADII } from '@/theme/v3Tokens';

interface LegalNoticeModalProps {
  visible: boolean;
  initialSection: 'terms' | 'privacy';
  onClose: () => void;
}

export function LegalNoticeModal({
  visible,
  initialSection,
  onClose,
}: LegalNoticeModalProps) {
  const isTerms = initialSection === 'terms';

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {isTerms ? 'Terms of Service' : 'Privacy Policy'}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close legal document"
            >
              <Ionicons name="close" size={20} color={V3_COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {isTerms ? (
              <>
                <Text style={styles.paragraph}>
                  GoAlong connects verified adults aged 18+ for platonic companionship,
                  conversations, city walks, live events, and shared hobbies.
                </Text>
                <Text style={styles.paragraph}>
                  • Respectful Conduct Only: GoAlong is strictly not a dating, escort,
                  therapy, or travel agency platform.
                </Text>
                <Text style={styles.paragraph}>
                  • Public Venues Policy: All in-person sessions must occur in safe,
                  public commercial locations.
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.paragraph}>
                  Your date of birth is collected solely to confirm 18+ eligibility and is
                  never displayed publicly on your GoAlong profile.
                </Text>
                <Text style={styles.paragraph}>
                  • Email & Account Security: Email verification is required before
                  requesting or accepting bookings. Passwords are encrypted and never
                  stored in plain text.
                </Text>
              </>
            )}
          </ScrollView>

          <PillButton label="Got it" onPress={onClose} variant="primary" />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 34, 53, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: V3_COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 28,
    maxHeight: '75%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: V3_COLORS.inkPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: V3_RADII.pill,
    backgroundColor: V3_COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    marginBottom: 18,
  },
  paragraph: {
    fontSize: 14.5,
    lineHeight: 22,
    color: V3_COLORS.inkSecondary,
    marginBottom: 12,
  },
});


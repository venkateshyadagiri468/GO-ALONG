import React from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS } from '@/theme/v3Tokens';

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
      <View className="flex-1 justify-end bg-[rgba(24,34,53,0.45)]">
        <View className="max-h-[75%] rounded-t-[24px] bg-surface px-6 pb-7 pt-5">
          <View className="mb-[14px] flex-row items-center justify-between">
            <Text className="text-xl font-bold text-ink-primary">
              {isTerms ? 'Terms of Service' : 'Privacy Policy'}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              className="h-[34px] w-[34px] items-center justify-center rounded-full bg-surface-muted"
              accessibilityRole="button"
              accessibilityLabel="Close legal document"
            >
              <Ionicons name="close" size={20} color={V3_COLORS.inkPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView className="mb-[18px]" showsVerticalScrollIndicator={false}>
            {isTerms ? (
              <>
                <Text className="mb-3 text-[14.5px] leading-[22px] text-ink-secondary">
                  GoAlong connects verified adults aged 18+ for platonic companionship,
                  conversations, city walks, live events, and shared hobbies.
                </Text>
                <Text className="mb-3 text-[14.5px] leading-[22px] text-ink-secondary">
                  • Respectful Conduct Only: GoAlong is strictly not a dating, escort,
                  therapy, or travel agency platform.
                </Text>
                <Text className="mb-3 text-[14.5px] leading-[22px] text-ink-secondary">
                  • Public Venues Policy: All in-person sessions must occur in safe,
                  public commercial locations.
                </Text>
              </>
            ) : (
              <>
                <Text className="mb-3 text-[14.5px] leading-[22px] text-ink-secondary">
                  Your date of birth is collected solely to confirm 18+ eligibility and is
                  never displayed publicly on your GoAlong profile.
                </Text>
                <Text className="mb-3 text-[14.5px] leading-[22px] text-ink-secondary">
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


import React, { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS, V3_RADII, V3_SHADOWS } from '@/theme/v3Tokens';

import { AuthScreenScaffold } from './components/AuthScreenScaffold';
import { OnboardingHeader } from './components/OnboardingHeader';
import { useAgeConfirmation } from './hooks/useAgeConfirmation';

interface AgeConfirmationScreenProps {
  onBack: () => void;
  onContinue: () => void;
}

export default function AgeConfirmationScreen({
  onBack,
  onContinue,
}: AgeConfirmationScreenProps) {
  const monthRef = useRef<ComponentRef<typeof TextInput>>(null);
  const yearRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focusedField, setFocusedField] = useState<'day' | 'month' | 'year' | null>(null);

  const {
    day,
    month,
    year,
    confirmedAdult,
    isUnderageBlocked,
    displayError,
    updateDay,
    updateMonth,
    updateYear,
    toggleConfirmed,
    submit,
    previewUnderageState,
  } = useAgeConfirmation({ onSuccess: onContinue });

  return (
    <AuthScreenScaffold
      header={<OnboardingHeader step={1} totalSteps={4} onBack={onBack} />}
    >
      {/* 18+ Eligibility Pill */}
      <View style={styles.badge}>
        <Text style={styles.badgeText}>18+ Eligibility Required</Text>
      </View>

      <Text style={styles.title}>Confirm your date of birth</Text>
      <Text style={styles.subtitle}>
        GoAlong is strictly for adults aged 18 and over. Your birthdate stays private and is
        never shown on your profile.
      </Text>

      {/* Date of Birth 3-column selector */}
      <Text style={styles.sectionLabel}>Date of birth (DD / MM / YYYY)</Text>
      <View style={styles.dobRow}>
        <View style={styles.dobCol}>
          <Text style={styles.colCaption}>Day</Text>
          <TextInput
            style={[styles.dobInput, focusedField === 'day' && styles.dobInputFocused]}
            value={day}
            onChangeText={(val) => updateDay(val, () => monthRef.current?.focus())}
            placeholder="14"
            placeholderTextColor={V3_COLORS.inkSubtle}
            keyboardType="number-pad"
            maxLength={2}
            onFocus={() => setFocusedField('day')}
            onBlur={() => setFocusedField(null)}
            accessibilityLabel="Birth day"
          />
        </View>

        <View style={styles.dobCol}>
          <Text style={styles.colCaption}>Month</Text>
          <TextInput
            ref={monthRef}
            style={[styles.dobInput, focusedField === 'month' && styles.dobInputFocused]}
            value={month}
            onChangeText={(val) => updateMonth(val, () => yearRef.current?.focus())}
            placeholder="08"
            placeholderTextColor={V3_COLORS.inkSubtle}
            keyboardType="number-pad"
            maxLength={2}
            onFocus={() => setFocusedField('month')}
            onBlur={() => setFocusedField(null)}
            accessibilityLabel="Birth month"
          />
        </View>

        <View style={styles.dobColYear}>
          <Text style={styles.colCaption}>Year</Text>
          <TextInput
            ref={yearRef}
            style={[styles.dobInput, focusedField === 'year' && styles.dobInputFocused]}
            value={year}
            onChangeText={updateYear}
            placeholder="1996"
            placeholderTextColor={V3_COLORS.inkSubtle}
            keyboardType="number-pad"
            maxLength={4}
            onFocus={() => setFocusedField('year')}
            onBlur={() => setFocusedField(null)}
            accessibilityLabel="Birth year"
          />
        </View>
      </View>

      {/* Warm Ivory Self-Declared Eligibility Disclaimer */}
      <View style={styles.disclaimerCard}>
        <Ionicons
          name="information-circle-outline"
          size={19}
          color={V3_COLORS.warmText}
          style={styles.disclaimerIcon}
        />
        <Text style={styles.disclaimerText}>
          Entering your date of birth confirms self-declared eligibility only; it is not an
          identity verification check. GoAlong is not a dating, escort, therapy, or travel
          agency platform.
        </Text>
      </View>

      {/* Inline Validation / Underage Restriction Alert */}
      {displayError ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={18} color={V3_COLORS.errorText} />
          <Text style={styles.errorText}>{displayError}</Text>
        </View>
      ) : null}

      {/* Confirmation Checkbox Row */}
      <TouchableOpacity
        onPress={toggleConfirmed}
        activeOpacity={0.85}
        style={styles.checkboxCard}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: confirmedAdult }}
      >
        <View style={[styles.checkbox, confirmedAdult && styles.checkboxChecked]}>
          {confirmedAdult ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
        </View>
        <Text style={styles.checkboxLabel}>I confirm I am 18 years of age or older.</Text>
      </TouchableOpacity>

      <PillButton
        label="Continue"
        onPress={submit}
        variant="primary"
        disabled={isUnderageBlocked}
        style={styles.ctaSpacer}
      />

      {__DEV__ ? (
        <TouchableOpacity
          onPress={previewUnderageState}
          activeOpacity={0.7}
          style={styles.devPreviewLink}
        >
          <Text style={styles.devPreviewText}>Preview underage restriction state</Text>
        </TouchableOpacity>
      ) : null}
    </AuthScreenScaffold>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: V3_COLORS.warmPeachPill,
    borderWidth: 1,
    borderColor: V3_COLORS.warmBorder,
    borderRadius: V3_RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 14,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: V3_COLORS.warmText,
  },
  title: {
    fontSize: 27,
    lineHeight: 33,
    fontWeight: '800',
    color: V3_COLORS.inkPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14.5,
    lineHeight: 21,
    color: V3_COLORS.inkSecondary,
    marginBottom: 22,
  },
  sectionLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: V3_COLORS.inkPrimary,
    marginBottom: 8,
  },
  dobRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  dobCol: {
    flex: 1,
  },
  dobColYear: {
    flex: 1.3,
  },
  colCaption: {
    fontSize: 12,
    color: V3_COLORS.inkSecondary,
    marginBottom: 6,
  },
  dobInput: {
    height: 52,
    borderRadius: V3_RADII.input,
    borderWidth: 1,
    borderColor: V3_COLORS.border,
    backgroundColor: V3_COLORS.surface,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: V3_COLORS.inkPrimary,
  },
  dobInputFocused: {
    borderColor: V3_COLORS.inkPrimary,
    borderWidth: 1.5,
  },
  disclaimerCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: V3_COLORS.warmIvory,
    borderRadius: V3_RADII.card,
    padding: 15,
    marginBottom: 16,
  },
  disclaimerIcon: {
    marginTop: 2,
    marginRight: 10,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: V3_COLORS.warmText,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: V3_COLORS.errorBg,
    borderWidth: 1,
    borderColor: V3_COLORS.errorBorder,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 13,
    lineHeight: 18,
    color: V3_COLORS.errorText,
  },
  checkboxCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: V3_COLORS.surface,
    borderWidth: 1,
    borderColor: V3_COLORS.border,
    borderRadius: V3_RADII.card,
    paddingHorizontal: 16,
    paddingVertical: 15,
    marginBottom: 20,
    ...V3_SHADOWS.subtleCard,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: V3_RADII.checkbox,
    borderWidth: 1.5,
    borderColor: V3_COLORS.inkSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    backgroundColor: V3_COLORS.surface,
  },
  checkboxChecked: {
    backgroundColor: V3_COLORS.inkPrimary,
    borderColor: V3_COLORS.inkPrimary,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '500',
    color: V3_COLORS.inkPrimary,
  },
  ctaSpacer: {
    marginTop: 2,
  },
  devPreviewLink: {
    marginTop: 14,
    alignSelf: 'center',
    paddingVertical: 4,
  },
  devPreviewText: {
    fontSize: 12.5,
    color: V3_COLORS.inkSecondary,
  },
});


import React, { useRef, useState, type ComponentRef } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS } from '@/theme/v3Tokens';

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
  } = useAgeConfirmation({ onSuccess: onContinue });

  return (
    <AuthScreenScaffold
      header={<OnboardingHeader step={1} totalSteps={4} onBack={onBack} />}
    >
      {/* 18+ Eligibility Pill */}
      <View className="mb-[14px] self-start rounded-full border border-warm-border bg-warm-peach px-3 py-[5px]">
        <Text className="text-xs font-semibold text-warm-text">18+ Eligibility Required</Text>
      </View>

      <Text className="text-[27px] font-extrabold leading-[33px] tracking-[-0.5px] text-ink-primary">Confirm your date of birth</Text>
      <Text className="mb-[22px] mt-2 text-[14.5px] leading-[21px] text-ink-secondary">
        GoAlong is strictly for adults aged 18 and over. Your birthdate stays private and is
        never shown on your profile.
      </Text>

      {/* Date of Birth 3-column selector */}
      <Text className="mb-2 text-[13.5px] font-semibold text-ink-primary">Date of birth (DD / MM / YYYY)</Text>
      <View className="mb-[18px] flex-row gap-[10px]">
        <View className="flex-1">
          <Text className="mb-[6px] text-xs text-ink-secondary">Day</Text>
          <TextInput
            className={`h-[52px] rounded-2xl border bg-surface text-center text-base font-semibold text-ink-primary ${focusedField === 'day' ? 'border-[1.5px] border-ink-primary' : 'border-border'}`}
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

        <View className="flex-1">
          <Text className="mb-[6px] text-xs text-ink-secondary">Month</Text>
          <TextInput
            ref={monthRef}
            className={`h-[52px] rounded-2xl border bg-surface text-center text-base font-semibold text-ink-primary ${focusedField === 'month' ? 'border-[1.5px] border-ink-primary' : 'border-border'}`}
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

        <View className="flex-[1.3]">
          <Text className="mb-[6px] text-xs text-ink-secondary">Year</Text>
          <TextInput
            ref={yearRef}
            className={`h-[52px] rounded-2xl border bg-surface text-center text-base font-semibold text-ink-primary ${focusedField === 'year' ? 'border-[1.5px] border-ink-primary' : 'border-border'}`}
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
      <View className="mb-4 flex-row items-start rounded-[18px] bg-warm-ivory p-[15px]">
        <Ionicons
          name="information-circle-outline"
          size={19}
          color={V3_COLORS.warmText}
          className="mr-[10px] mt-0.5"
        />
        <Text className="flex-1 text-[13px] leading-[19px] text-warm-text">
          Entering your date of birth confirms self-declared eligibility only; it is not an
          identity verification check. GoAlong is not a dating, escort, therapy, or travel
          agency platform.
        </Text>
      </View>

      {/* Inline Validation / Underage Restriction Alert */}
      {displayError ? (
        <View className="mb-[14px] flex-row items-center rounded-[14px] border border-error-border bg-error-bg px-3 py-2.5">
          <Ionicons name="alert-circle-outline" size={18} color={V3_COLORS.errorText} />
          <Text className="ml-2 flex-1 text-[13px] leading-[18px] text-error-text">{displayError}</Text>
        </View>
      ) : null}

      {/* Confirmation Checkbox Row */}
      <TouchableOpacity
        onPress={toggleConfirmed}
        activeOpacity={0.85}
        className="mb-5 flex-row items-center rounded-[18px] border border-border bg-surface px-4 py-[15px] shadow-sm"
        accessibilityRole="checkbox"
        accessibilityState={{ checked: confirmedAdult }}
      >
        <View className={`mr-3 h-[22px] w-[22px] items-center justify-center rounded-[6px] border-[1.5px] ${confirmedAdult ? 'border-ink-primary bg-ink-primary' : 'border-ink-subtle bg-surface'}`}>
          {confirmedAdult ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
        </View>
        <Text className="flex-1 text-[14.5px] font-medium text-ink-primary">I confirm I am 18 years of age or older.</Text>
      </TouchableOpacity>

      <PillButton
        label="Continue"
        onPress={submit}
        variant="primary"
        disabled={isUnderageBlocked}
        className="mt-[2px]"
      />

    </AuthScreenScaffold>
  );
}

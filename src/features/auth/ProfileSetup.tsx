import React, { useState } from 'react';
import { ActivityIndicator, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PillButton } from '@/components/v3/PillButton';
import { V3_COLORS } from '@/theme/v3Tokens';

import { AuthError } from './components/AuthError';
import { AuthScreenScaffold } from './components/AuthScreenScaffold';
import { ChipGroup } from './components/ChipGroup';
import { FormField } from './components/FormField';
import { OnboardingHeader } from './components/OnboardingHeader';
import { ProfileAvatarPicker } from './components/ProfileAvatarPicker';
import { useProfileSetup } from './hooks/useProfileSetup';
import type { AuthUser } from './types/auth.types';
import { PROFILE_RULES } from './utils/validators';

interface ProfileSetupScreenProps {
  onBack: () => void;
  onComplete: (user: AuthUser) => void;
  onRequireAuth: () => void;
}

/** Step 4 of 4: Customer profile setup matching the GoAlong V3 design tokens. */
export default function ProfileSetupScreen({
  onBack,
  onComplete,
  onRequireAuth,
}: ProfileSetupScreenProps) {
  const [introFocused, setIntroFocused] = useState(false);

  const {
    hasActiveSession,
    isSessionReady,
    avatarUri,
    displayName,
    city,
    preferredLanguages,
    interests,
    sessionPreference,
    intro,
    languageOptions,
    interestOptions,
    sessionPreferenceOptions,
    isSubmitting,
    error,
    updateDisplayName,
    updateCity,
    updateIntro,
    toggleLanguage,
    toggleInterest,
    selectSessionPreference,
    pickProfilePhoto,
    submit,
  } = useProfileSetup({ onComplete });

  return (
    <AuthScreenScaffold header={<OnboardingHeader step={4} totalSteps={4} onBack={onBack} />}>
      {!isSessionReady ? (
        <View className="mt-4 items-center rounded-[18px] border border-border bg-surface p-5">
          <ActivityIndicator color={V3_COLORS.inkPrimary} />
          <Text className="mt-3 text-sm text-ink-secondary">Restoring your session…</Text>
        </View>
      ) : !hasActiveSession ? (
        <View className="mt-4 rounded-[18px] border border-border bg-surface p-5">
          <Text className="mb-1.5 text-lg font-bold text-ink-primary">Sign in required</Text>
          <Text className="mb-4 text-sm leading-5 text-ink-secondary">
            Your active session expired before finishing profile setup. Sign in to resume Step 4.
          </Text>
          <PillButton label="Go to Sign In" onPress={onRequireAuth} variant="primary" />
        </View>
      ) : (
        <>
          {/* Avatar Upload & Title Row */}
          <View className="mb-4 flex-row items-center gap-4">
            <ProfileAvatarPicker
              imageUri={avatarUri}
              onPress={pickProfilePhoto}
              disabled={isSubmitting}
            />

            <View className="flex-1">
              <Text className="text-[24px] font-extrabold leading-[30px] tracking-[-0.5px] text-ink-primary">
                Set up your profile
              </Text>
              <Text className="mt-1 text-[13.5px] leading-[19px] text-ink-secondary">
                Only your first name, city, and shared interests are visible to companions.
              </Text>
            </View>
          </View>

          {/* Display Name & City Two-Column Row */}
          <View className="mb-3.5 flex-row gap-3">
            <FormField
              label="Display name"
              placeholder="Aarav S."
              value={displayName}
              onChangeText={updateDisplayName}
              autoCapitalize="words"
              maxLength={PROFILE_RULES.maxDisplayNameLength}
              containerClassName="flex-1"
            />

            <FormField
              label="City"
              placeholder="Hyderabad"
              value={city}
              onChangeText={updateCity}
              autoCapitalize="words"
              maxLength={PROFILE_RULES.maxCityLength}
              containerClassName="flex-1"
            />
          </View>

          <ChipGroup
            label="Preferred languages"
            options={languageOptions}
            selected={preferredLanguages}
            onToggle={toggleLanguage}
          />

          <ChipGroup
            label="Interests"
            options={interestOptions}
            selected={interests}
            onToggle={toggleInterest}
          />

          <ChipGroup
            label="Session preference"
            options={sessionPreferenceOptions}
            selected={sessionPreference ? [sessionPreference] : []}
            onToggle={selectSessionPreference}
            fullWidthRow
          />

          {/* Short Introduction Textarea */}
          <View className="mb-3.5">
            <Text className="mb-[6px] text-[13.5px] font-semibold text-ink-primary">
              Short introduction (optional)
            </Text>
            <View
              className={`min-h-[78px] rounded-2xl border bg-surface px-[14px] py-2.5 ${
                introFocused ? 'border-ink-primary' : 'border-border'
              }`}
            >
              <TextInput
                className="min-h-[56px] py-0 text-[15px] leading-[21px] text-ink-primary"
                value={intro}
                onChangeText={updateIntro}
                placeholder="New to Hyderabad — always up for filter coffee, art galleries, and quiet weekend walks."
                placeholderTextColor={V3_COLORS.inkSubtle}
                multiline
                maxLength={PROFILE_RULES.maxIntroLength}
                textAlignVertical="top"
                onFocus={() => setIntroFocused(true)}
                onBlur={() => setIntroFocused(false)}
              />
            </View>
          </View>

          {/* Customer Account First Callout */}
          <View className="mb-4 flex-row items-start rounded-[18px] bg-warm-ivory p-3.5">
            <Ionicons
              name="shield-checkmark-outline"
              size={19}
              color={V3_COLORS.inkPrimary}
              className="mr-[10px] mt-0.5"
            />
            <View className="flex-1">
              <Text className="mb-1 text-[13.5px] font-bold text-ink-primary">
                Customer account first
              </Text>
              <Text className="text-[12.5px] leading-[18px] text-ink-secondary">
                You're joining as a Customer. Want to Become a Companion later? You can apply
                anytime from Home or Profile—separate ID and eligibility verification is required
                before offering services.
              </Text>
            </View>
          </View>

          <AuthError message={error} />

          <PillButton
            label="Save & Explore GoAlong"
            onPress={submit}
            variant="primary"
            loading={isSubmitting}
          />
        </>
      )}
    </AuthScreenScaffold>
  );
}


import { useEffect, useMemo, useRef, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';

import { resolveMediaUrl } from '@/config/api';

import { useAuthFlow } from '../context/AuthFlowContext';
import {
  getMyProfile,
  saveOnboardingProfile,
  uploadProfilePhoto,
} from '../services/auth.service';
import type {
  AuthUser,
  LocalPhotoAsset,
  SessionPreferenceOption,
} from '../types/auth.types';
import {
  formatDefaultDisplayName,
  mergeOptionLists,
  normalizeImageMimeType,
  PROFILE_RULES,
  resolvePhotoFileName,
  resolveSessionPreferenceOption,
  validateCity,
  validateDisplayName,
  validatePreferredLanguages,
  validateProfileIntro,
  validateSessionPreference,
} from '../utils/validators';

export const DEFAULT_LANGUAGE_OPTIONS = ['English', 'Hindi', 'Telugu', 'Tamil'] as const;
export const DEFAULT_INTEREST_OPTIONS = [
  'Coffee & Chat',
  'City Walks',
  'Listening',
  'Events',
  'Shopping',
] as const;
export const SESSION_PREFERENCE_OPTIONS: readonly SessionPreferenceOption[] = [
  'In-person',
  'Online',
  'Both',
];

interface UseProfileSetupProps {
  onComplete: (user: AuthUser) => void;
}

function toggleListItem(current: string[], option: string): string[] {
  return current.includes(option)
    ? current.filter((item) => item !== option)
    : [...current, option];
}

export function useProfileSetup({ onComplete }: UseProfileSetupProps) {
  const {
    accessToken,
    authenticatedUser,
    isSessionReady,
    fullName,
    updateAuthenticatedUser,
  } = useAuthFlow();

  const [displayName, setDisplayName] = useState(
    () =>
      authenticatedUser?.displayName?.trim() ||
      formatDefaultDisplayName(authenticatedUser?.fullName || fullName),
  );
  const [city, setCity] = useState(() => authenticatedUser?.city?.trim() || '');
  const [preferredLanguages, setPreferredLanguages] = useState<string[]>(
    () => authenticatedUser?.preferredLanguages ?? [],
  );
  const [interests, setInterests] = useState<string[]>(
    () => authenticatedUser?.interests ?? [],
  );
  const [sessionPreference, setSessionPreference] = useState<SessionPreferenceOption | null>(
    () => resolveSessionPreferenceOption(authenticatedUser?.sessionPreferences),
  );
  const [intro, setIntro] = useState(() => authenticatedUser?.intro || '');

  const [selectedPhoto, setSelectedPhoto] = useState<LocalPhotoAsset | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const uploadedPhotoUriRef = useRef<string | null>(null);
  const hasEditedRef = useRef(false);

  useEffect(() => {
    if (!authenticatedUser) return;
    let active = true;

    getMyProfile(accessToken)
      .then(({ user }) => {
        if (!active) return;
        updateAuthenticatedUser(user);

        if (hasEditedRef.current) return;

        setDisplayName((prev) =>
          prev || user.displayName?.trim() || formatDefaultDisplayName(user.fullName || fullName),
        );
        setCity((prev) => prev || user.city?.trim() || '');
        if (user.preferredLanguages?.length) {
          setPreferredLanguages((prev) => (prev.length ? prev : user.preferredLanguages || []));
        }
        if (user.interests?.length) {
          setInterests((prev) => (prev.length ? prev : user.interests || []));
        }
        const hydratedPref = resolveSessionPreferenceOption(user.sessionPreferences);
        if (hydratedPref) {
          setSessionPreference((prev) => prev ?? hydratedPref);
        }
        setIntro((prev) => prev || user.intro || '');
      })
      .catch(() => {
        // Hydrating optional existing fields stays silent; submit surfaces real API errors.
      });

    return () => {
      active = false;
    };
  }, [authenticatedUser?.id, accessToken, fullName, updateAuthenticatedUser]);

  const languageOptions = useMemo(
    () => mergeOptionLists(DEFAULT_LANGUAGE_OPTIONS, preferredLanguages),
    [preferredLanguages],
  );

  const interestOptions = useMemo(
    () => mergeOptionLists(DEFAULT_INTEREST_OPTIONS, interests),
    [interests],
  );

  const avatarUri = selectedPhoto?.uri || resolveMediaUrl(authenticatedUser?.profileImageUrl);

  const markDirty = () => {
    hasEditedRef.current = true;
    setError('');
  };

  const updateDisplayName = (value: string) => {
    markDirty();
    setDisplayName(value);
  };

  const updateCity = (value: string) => {
    markDirty();
    setCity(value);
  };

  const updateIntro = (value: string) => {
    markDirty();
    setIntro(value);
  };

  const toggleLanguage = (option: string) => {
    markDirty();
    setPreferredLanguages((prev) => toggleListItem(prev, option));
  };

  const toggleInterest = (option: string) => {
    markDirty();
    setInterests((prev) => toggleListItem(prev, option));
  };

  const selectSessionPreference = (option: string) => {
    markDirty();
    setSessionPreference(option as SessionPreferenceOption);
  };

  const pickProfilePhoto = async () => {
    if (isSubmitting) return;
    setError('');

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError('Please allow photo library access to upload a profile picture.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > PROFILE_RULES.maxPhotoBytes) {
        setError('Profile photo must be 5 MB or smaller.');
        return;
      }

      const normalizedMime = normalizeImageMimeType(asset.mimeType, asset.fileName || asset.uri);
      if (!normalizedMime) {
        setError('Please choose a JPEG, PNG, or WebP image.');
        return;
      }

      hasEditedRef.current = true;
      setSelectedPhoto({
        uri: asset.uri,
        mimeType: normalizedMime,
        fileName: resolvePhotoFileName(normalizedMime, asset.fileName || asset.uri),
        fileSize: asset.fileSize,
      });
    } catch {
      setError('Could not open your photo library right now. Try again.');
    }
  };

  const validate = (): boolean => {
    if (!authenticatedUser) {
      setError('Your session has expired. Please sign in to save your profile.');
      return false;
    }

    const checks = [
      validateDisplayName(displayName),
      validateCity(city),
      validatePreferredLanguages(preferredLanguages),
      validateSessionPreference(sessionPreference),
      validateProfileIntro(intro),
    ];

    const firstError = checks.find(Boolean);
    if (firstError) {
      setError(firstError);
      return false;
    }

    return true;
  };

  const submit = async () => {
    if (isSubmitting || !validate() || !authenticatedUser || !sessionPreference) {
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      if (selectedPhoto && selectedPhoto.uri !== uploadedPhotoUriRef.current) {
        const photoResult = await uploadProfilePhoto(accessToken, selectedPhoto);
        uploadedPhotoUriRef.current = selectedPhoto.uri;
        updateAuthenticatedUser(photoResult.user);
      }

      const { user } = await saveOnboardingProfile(accessToken, {
        displayName: displayName.trim(),
        city: city.trim(),
        preferredLanguages,
        interests,
        sessionPreferences: [sessionPreference],
        intro: intro.trim(),
      });

      updateAuthenticatedUser(user);
      onComplete(user);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to save your profile right now.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    hasActiveSession: Boolean(authenticatedUser),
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
    sessionPreferenceOptions: SESSION_PREFERENCE_OPTIONS,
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
  };
}

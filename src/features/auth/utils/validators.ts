export const AUTH_RULES = {
  minAgeYears: 18,
  minPasswordLength: 8,
  otpLength: 6,
  minDobYear: 1900,
} as const;

export const PROFILE_RULES = {
  maxDisplayNameLength: 50,
  maxCityLength: 100,
  maxIntroLength: 500,
  maxLanguages: 20,
  maxInterests: 50,
  maxPhotoBytes: 5 * 1024 * 1024,
} as const;

export type SupportedPhotoMime = 'image/jpeg' | 'image/png' | 'image/webp';

export interface DobValidationResult {
  isComplete: boolean;
  isValidDate: boolean;
  isAdult: boolean;
  dobIso: string | null;
  error: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LETTER_AND_NUMBER_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).+$/;

/**
 * Validates Day / Month / Year inputs against real calendar boundaries
 * and calculates exact 18+ age eligibility against `referenceDate`.
 */
export function validateAdultDob(
  dayRaw: string,
  monthRaw: string,
  yearRaw: string,
  referenceDate: Date = new Date(),
): DobValidationResult {
  const dayStr = dayRaw.trim();
  const monthStr = monthRaw.trim();
  const yearStr = yearRaw.trim();

  if (!dayStr || !monthStr || yearStr.length < 4) {
    return {
      isComplete: false,
      isValidDate: false,
      isAdult: false,
      dobIso: null,
      error: '',
    };
  }

  const day = Number.parseInt(dayStr, 10);
  const month = Number.parseInt(monthStr, 10);
  const year = Number.parseInt(yearStr, 10);
  const currentYear = referenceDate.getUTCFullYear();

  if (
    !Number.isInteger(day) ||
    !Number.isInteger(month) ||
    !Number.isInteger(year) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    year < AUTH_RULES.minDobYear ||
    year > currentYear
  ) {
    return {
      isComplete: true,
      isValidDate: false,
      isAdult: false,
      dobIso: null,
      error: 'Please enter a valid calendar date of birth.',
    };
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  const isRealCalendarDate =
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day;

  if (!isRealCalendarDate) {
    return {
      isComplete: true,
      isValidDate: false,
      isAdult: false,
      dobIso: null,
      error: 'Please enter a valid calendar date of birth.',
    };
  }

  const todayUtc = new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate(),
    ),
  );

  if (parsed.getTime() > todayUtc.getTime()) {
    return {
      isComplete: true,
      isValidDate: false,
      isAdult: false,
      dobIso: null,
      error: 'Date of birth cannot be in the future.',
    };
  }

  const eighteenthBirthday = new Date(
    Date.UTC(year + AUTH_RULES.minAgeYears, month - 1, day),
  );
  const isAdult = eighteenthBirthday.getTime() <= todayUtc.getTime();
  const dobIso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  if (!isAdult) {
    return {
      isComplete: true,
      isValidDate: true,
      isAdult: false,
      dobIso,
      error: 'You must be at least 18 years old to join GoAlong.',
    };
  }

  return {
    isComplete: true,
    isValidDate: true,
    isAdult: true,
    dobIso,
    error: '',
  };
}

export function validateEmail(emailRaw: string): string {
  const email = emailRaw.trim();
  if (!email) {
    return 'Please enter your email address.';
  }
  if (!EMAIL_PATTERN.test(email)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

export function validateFullName(nameRaw: string): string {
  const name = nameRaw.trim();
  if (name.length < 2) {
    return 'Please enter your full name.';
  }
  return '';
}

export function validateSignupPassword(password: string): string {
  if (password.length < AUTH_RULES.minPasswordLength) {
    return 'Password must be at least 8 characters long.';
  }
  if (!LETTER_AND_NUMBER_PATTERN.test(password)) {
    return 'Password must include letters and at least one number.';
  }
  return '';
}

export function validateLoginPassword(password: string): string {
  if (!password) {
    return 'Please enter your password.';
  }
  if (password.length < AUTH_RULES.minPasswordLength) {
    return 'Invalid email or password.';
  }
  return '';
}

/**
 * Sanitizes incoming OTP keystrokes or pasted codes, replacing existing digits cleanly
 * when a multi-digit string is pasted into a partially filled input.
 */
export function normalizeOtpInput(rawInput: string, previousValue: string): string {
  const digits = rawInput.replace(/\D/g, '');
  if (!digits) {
    return '';
  }

  if (digits.length <= AUTH_RULES.otpLength) {
    return digits;
  }

  // Handle pasting a 6-digit code either before or after existing characters
  if (previousValue && digits.endsWith(previousValue)) {
    return digits.slice(0, AUTH_RULES.otpLength);
  }

  return digits.slice(-AUTH_RULES.otpLength);
}

/** Validates Step 4 display name against backend length constraints (1-50 trimmed chars). */
export function validateDisplayName(nameRaw: string): string {
  const name = nameRaw.trim();
  if (!name) {
    return 'Please enter a display name.';
  }
  if (name.length > PROFILE_RULES.maxDisplayNameLength) {
    return `Display name must be ${PROFILE_RULES.maxDisplayNameLength} characters or fewer.`;
  }
  return '';
}

/** Validates Step 4 city against backend length constraints (1-100 trimmed chars). */
export function validateCity(cityRaw: string): string {
  const city = cityRaw.trim();
  if (!city) {
    return 'Please enter your city.';
  }
  if (city.length > PROFILE_RULES.maxCityLength) {
    return `City must be ${PROFILE_RULES.maxCityLength} characters or fewer.`;
  }
  return '';
}

/** Ensures at least one preferred language is chosen within backend bounds. */
export function validatePreferredLanguages(languages: readonly string[]): string {
  if (!languages.length) {
    return 'Please select at least one preferred language.';
  }
  if (languages.length > PROFILE_RULES.maxLanguages) {
    return `Select up to ${PROFILE_RULES.maxLanguages} languages.`;
  }
  return '';
}

/** Ensures a session preference option is selected. */
export function validateSessionPreference(preference: string | null | undefined): string {
  if (!preference?.trim()) {
    return 'Please select a session preference.';
  }
  return '';
}

/** Validates optional Step 4 short bio length. */
export function validateProfileIntro(introRaw: string): string {
  if (introRaw.trim().length > PROFILE_RULES.maxIntroLength) {
    return `Short introduction must be ${PROFILE_RULES.maxIntroLength} characters or fewer.`;
  }
  return '';
}

/** Converts a signup full name into the V3 "First L." default display format. */
export function formatDefaultDisplayName(fullName?: string | null): string {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, PROFILE_RULES.maxDisplayNameLength);
  }
  const first = parts[0];
  const lastInitial = parts[parts.length - 1][0]?.toUpperCase();
  const formatted = lastInitial ? `${first} ${lastInitial}.` : first;
  return formatted.slice(0, PROFILE_RULES.maxDisplayNameLength);
}

/** Normalizes picker MIME types and extensions to match backend multer fileFilter rules. */
export function normalizeImageMimeType(
  mimeType?: string | null,
  fileNameOrUri?: string | null,
): SupportedPhotoMime | null {
  const normalizedMime = mimeType?.trim().toLowerCase().split(';')[0];
  if (normalizedMime === 'image/jpeg' || normalizedMime === 'image/jpg') {
    return 'image/jpeg';
  }
  if (normalizedMime === 'image/png' || normalizedMime === 'image/webp') {
    return normalizedMime;
  }

  const extMatch = (fileNameOrUri || '').toLowerCase().match(/\.([a-z0-9]+)(?:$|\?)/);
  const ext = extMatch?.[1];
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  return null;
}

/** Derives a safe upload filename whose extension matches the verified image MIME type. */
export function resolvePhotoFileName(
  mimeType: SupportedPhotoMime,
  fileNameOrUri?: string | null,
): string {
  const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  const rawName = (fileNameOrUri || '').split(/[\\/]/).pop()?.split('?')[0] || '';
  const stem = rawName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '');
  return `${stem || 'profile-photo'}.${ext}`;
}

/** Maps stored backend sessionPreferences arrays back to the 3-choice V3 UI toggle. */
export function resolveSessionPreferenceOption(
  values?: readonly string[] | null,
): 'In-person' | 'Online' | 'Both' | null {
  if (!values?.length) {
    return null;
  }
  const normalized = values.map((item) => item.trim().toLowerCase()).filter(Boolean);
  if (
    normalized.includes('both') ||
    (normalized.includes('in-person') && normalized.includes('online'))
  ) {
    return 'Both';
  }
  if (normalized.includes('in-person')) return 'In-person';
  if (normalized.includes('online')) return 'Online';
  return null;
}

/** Merges default chips with any previously stored custom tags without duplicates. */
export function mergeOptionLists(
  defaults: readonly string[],
  existing?: readonly string[] | null,
): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];

  for (const item of [...defaults, ...(existing || [])]) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(trimmed);
    }
  }

  return merged;
}


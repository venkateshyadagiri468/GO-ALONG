export const AUTH_RULES = {
  minAgeYears: 18,
  minPasswordLength: 8,
  otpLength: 6,
  minDobYear: 1900,
} as const;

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


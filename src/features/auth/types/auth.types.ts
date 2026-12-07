export interface LoginCredentials {
  email: string;
  password: string;
}

export interface DobFields {
  day: string;
  month: string;
  year: string;
}

export interface RequestCodePayload {
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
  email: string;
  password: string;
}

export interface VerifyCodePayload {
  email: string;
  code: string;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName?: string;
  dateOfBirth?: string;
  profileImageUrl?: string | null;
  displayName?: string;
  city?: string;
  preferredLanguages?: string[];
  interests?: string[];
  sessionPreferences?: string[];
  intro?: string;
  onboardingComplete?: boolean;
}

export interface AuthSessionResponse {
  accessToken?: string;
  refreshToken?: string;
  user: AuthUser;
}

export type SessionPreferenceOption = 'In-person' | 'Online' | 'Both';

export interface OnboardingProfilePayload {
  displayName: string;
  city: string;
  preferredLanguages: string[];
  interests: string[];
  sessionPreferences: string[];
  intro: string;
}

export interface OnboardingProfileResponse {
  message: string;
  user: AuthUser;
}

export interface LocationSuggestion {
  id: string;
  label: string;
  area: string;
  city: string;
  region: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  resultType: string;
}

export interface ProfilePhotoUploadResponse {
  profileImageUrl: string;
  user: AuthUser;
}

export interface LocalPhotoAsset {
  uri: string;
  mimeType: string;
  fileName: string;
  fileSize?: number;
}

export class AuthServiceError extends Error {
  status: number;
  code?:
    | 'INVALID_CREDENTIALS'
    | 'UNAUTHORIZED'
    | 'EMAIL_EXISTS'
    | 'RATE_LIMITED'
    | 'OTP_INVALID'
    | 'BAD_REQUEST'
    | 'SERVER_ERROR';

  constructor(
    message: string,
    status = 400,
    code?: AuthServiceError['code'],
  ) {
    super(message);
    this.name = 'AuthServiceError';
    this.status = status;
    this.code = code;
  }
}

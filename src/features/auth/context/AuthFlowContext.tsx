import React, { createContext, useCallback, useContext, useState } from 'react';

import { API_CONFIG } from '@/config/api';

import type { AuthUser, DobFields, VerificationOrigin } from '../types/auth.types';

interface AuthFlowContextValue {
  dobFields: DobFields;
  dobIso: string | null;
  fullName: string;
  pendingEmail: string;
  pendingPassword: string;
  verificationOrigin: VerificationOrigin;
  resendAvailableAt: number;
  tempAccessToken: string | null;
  authenticatedUser: AuthUser | null;
  setDobData: (fields: DobFields, dobIso: string) => void;
  setSignupDraft: (fullName: string, email: string, password: string) => void;
  startVerificationCooldown: () => void;
  setVerificationOrigin: (origin: VerificationOrigin) => void;
  setAuthSession: (token: string, user: AuthUser) => void;
  resetOnboardingDraft: () => void;
  clearAuthSession: () => void;
}

const AuthFlowContext = createContext<AuthFlowContextValue | undefined>(undefined);

const EMPTY_DOB: DobFields = { day: '', month: '', year: '' };

/**
 * In-memory state container shared strictly across `(auth)` routes.
 * Sensitive DOB and temporary verification tokens never touch URL query params or plain storage.
 */
export function AuthFlowProvider({ children }: { children: React.ReactNode }) {
  const [dobFields, setDobFields] = useState<DobFields>(EMPTY_DOB);
  const [dobIso, setDobIso] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [pendingPassword, setPendingPassword] = useState('');
  const [verificationOrigin, setVerificationOrigin] = useState<VerificationOrigin>('signup');
  const [resendAvailableAt, setResendAvailableAt] = useState(0);
  const [tempAccessToken, setTempAccessToken] = useState<string | null>(null);
  const [authenticatedUser, setAuthenticatedUser] = useState<AuthUser | null>(null);

  const setDobData = useCallback((fields: DobFields, iso: string) => {
    setDobFields(fields);
    setDobIso(iso);
  }, []);

  const setSignupDraft = useCallback((name: string, email: string, password: string) => {
    setFullName(name);
    setPendingEmail(email);
    setPendingPassword(password);
  }, []);

  const startVerificationCooldown = useCallback(() => {
    setResendAvailableAt(Date.now() + API_CONFIG.otpCooldownSeconds * 1000);
  }, []);

  const setAuthSession = useCallback((token: string, user: AuthUser) => {
    setTempAccessToken(token);
    setAuthenticatedUser(user);
    // Purge sensitive signup data immediately once OTP verification succeeds
    setDobIso(null);
    setDobFields(EMPTY_DOB);
    setPendingPassword('');
  }, []);

  const resetOnboardingDraft = useCallback(() => {
    setDobFields(EMPTY_DOB);
    setDobIso(null);
    setFullName('');
    setPendingEmail('');
    setPendingPassword('');
    setVerificationOrigin('signup');
    setResendAvailableAt(0);
  }, []);

  const clearAuthSession = useCallback(() => {
    setTempAccessToken(null);
    setAuthenticatedUser(null);
  }, []);

  return (
    <AuthFlowContext.Provider
      value={{
        dobFields,
        dobIso,
        fullName,
        pendingEmail,
        pendingPassword,
        verificationOrigin,
        resendAvailableAt,
        tempAccessToken,
        authenticatedUser,
        setDobData,
        setSignupDraft,
        startVerificationCooldown,
        setVerificationOrigin,
        setAuthSession,
        resetOnboardingDraft,
        clearAuthSession,
      }}
    >
      {children}
    </AuthFlowContext.Provider>
  );
}

export function useAuthFlow() {
  const ctx = useContext(AuthFlowContext);
  if (!ctx) {
    throw new Error('useAuthFlow must be used within AuthFlowProvider');
  }
  return ctx;
}

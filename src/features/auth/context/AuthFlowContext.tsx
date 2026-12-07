import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { API_CONFIG } from '@/config/api';

import type { AuthUser, DobFields } from '../types/auth.types';
import {
  logoutAuthSession,
  persistAuthSession,
  restoreAuthSession,
} from '../services/auth.service';

interface AuthFlowContextValue {
  dobFields: DobFields;
  dobIso: string | null;
  fullName: string;
  pendingEmail: string;
  pendingPassword: string;
  resendAvailableAt: number;
  accessToken: string | null;
  authenticatedUser: AuthUser | null;
  isSessionReady: boolean;
  setDobData: (fields: DobFields, dobIso: string) => void;
  setSignupDraft: (fullName: string, email: string, password: string) => void;
  startVerificationCooldown: () => void;
  setAuthSession: (session: { accessToken?: string; refreshToken?: string; user: AuthUser }) => Promise<void>;
  updateAuthenticatedUser: (user: AuthUser) => void;
  resetOnboardingDraft: () => void;
  clearAuthSession: () => void;
}

const AuthFlowContext = createContext<AuthFlowContextValue | undefined>(undefined);

const EMPTY_DOB: DobFields = { day: '', month: '', year: '' };

/**
 * Holds the current user and short-lived access token in memory. Native refresh tokens
 * are stored in SecureStore; web sessions use HttpOnly cookies managed by the browser.
 */
export function AuthFlowProvider({ children }: { children: React.ReactNode }) {
  const [dobFields, setDobFields] = useState<DobFields>(EMPTY_DOB);
  const [dobIso, setDobIso] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [pendingPassword, setPendingPassword] = useState('');
  const [resendAvailableAt, setResendAvailableAt] = useState(0);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authenticatedUser, setAuthenticatedUser] = useState<AuthUser | null>(null);
  const [isSessionReady, setIsSessionReady] = useState(false);

  useEffect(() => {
    let active = true;
    restoreAuthSession()
      .then((session) => {
        if (!active || !session) return;
        setAccessToken(session.accessToken ?? null);
        setAuthenticatedUser(session.user);
        setFullName(session.user.fullName ?? '');
        setPendingEmail(session.user.email);
      })
      .catch(() => {
        // A network outage should not erase the protected refresh token; later API requests can retry.
      })
      .finally(() => {
        if (active) setIsSessionReady(true);
      });
    return () => { active = false; };
  }, []);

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

  const setAuthSession = useCallback(async (session: { accessToken?: string; refreshToken?: string; user: AuthUser }) => {
    await persistAuthSession(session);
    setAccessToken(session.accessToken ?? null);
    setAuthenticatedUser(session.user);
    setFullName(session.user.fullName ?? '');
    setPendingEmail(session.user.email);
    // Purge sensitive signup data immediately once OTP verification succeeds
    setDobIso(null);
    setDobFields(EMPTY_DOB);
    setPendingPassword('');
  }, []);

  const updateAuthenticatedUser = useCallback((user: AuthUser) => {
    setAuthenticatedUser(user);
  }, []);

  const resetOnboardingDraft = useCallback(() => {
    setDobFields(EMPTY_DOB);
    setDobIso(null);
    setFullName('');
    setPendingEmail('');
    setPendingPassword('');
    setResendAvailableAt(0);
  }, []);

  const clearAuthSession = useCallback(() => {
    setAccessToken(null);
    setAuthenticatedUser(null);
    void logoutAuthSession();
  }, []);

  return (
    <AuthFlowContext.Provider
      value={{
        dobFields,
        dobIso,
        fullName,
        pendingEmail,
        pendingPassword,
        resendAvailableAt,
        accessToken,
        authenticatedUser,
        isSessionReady,
        setDobData,
        setSignupDraft,
        startVerificationCooldown,
        setAuthSession,
        updateAuthenticatedUser,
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

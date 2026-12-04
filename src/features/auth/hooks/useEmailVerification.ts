import { useEffect, useState } from 'react';

import { useAuthFlow } from '../context/AuthFlowContext';
import { requestVerificationCode, verifyEmailCode } from '../services/auth.service';
import type { AuthUser } from '../types/auth.types';
import { AUTH_RULES } from '../utils/validators';

export function useEmailVerification() {
  const {
    dobIso,
    fullName,
    pendingEmail,
    pendingPassword,
    verificationOrigin,
    resendAvailableAt,
    startVerificationCooldown,
    setAuthSession,
  } = useAuthFlow();

  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000)),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [verifiedUser, setVerifiedUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const syncRemaining = () => {
      const remaining = Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
    };

    syncRemaining();
    if (resendAvailableAt <= Date.now()) {
      return;
    }

    const timer = setInterval(syncRemaining, 1000);
    return () => clearInterval(timer);
  }, [resendAvailableAt]);

  const updateCode = (val: string) => {
    setCode(val);
    setError('');
  };

  const canResend = secondsLeft === 0 && !isResending;
  const canVerify = code.length === AUTH_RULES.otpLength && !isSubmitting;

  const formattedTimer = `${Math.floor(secondsLeft / 60)}:${String(
    secondsLeft % 60,
  ).padStart(2, '0')}`;

  const resendCode = async () => {
    if (!canResend) {
      return;
    }

    try {
      setIsResending(true);
      setError('');
      setNotice('');

      if (pendingEmail && pendingPassword && dobIso && fullName) {
        await requestVerificationCode({
          fullName,
          dateOfBirth: dobIso,
          email: pendingEmail,
          password: pendingPassword,
        });
      }

      startVerificationCooldown();
      setNotice(`A fresh 6-digit code was sent to ${pendingEmail || 'your email'}.`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to resend verification code right now.';
      setError(message);
    } finally {
      setIsResending(false);
    }
  };

  const submit = async () => {
    if (!canVerify) {
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      setNotice('');

      const session = await verifyEmailCode({
        email: pendingEmail || 'user@example.com',
        code,
      });

      setAuthSession(session.token, session.user);
      setVerifiedUser(session.user);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Verification failed. Check your code and try again.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const previewExpiredState = () => {
    setVerifiedUser(null);
    setNotice('');
    setError('This verification code has expired. Tap Resend code to receive a new one.');
  };

  const previewVerifiedState = () => {
    setError('');
    setCode('529418');
    setVerifiedUser({
      id: 'mock-verified-001',
      fullName: fullName || 'Aarav Sharma',
      email: pendingEmail || 'aarav.sharma@gmail.com',
      onboardingComplete: false,
    });
  };

  return {
    email: pendingEmail || 'your email',
    verificationOrigin,
    code,
    secondsLeft,
    formattedTimer,
    canResend,
    canVerify,
    isSubmitting,
    isResending,
    error,
    notice,
    verifiedUser,
    updateCode,
    resendCode,
    submit,
    previewExpiredState,
    previewVerifiedState,
  };
}


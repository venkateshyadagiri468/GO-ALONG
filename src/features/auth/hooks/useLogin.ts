import { useState } from 'react';

import { useAuthFlow } from '../context/AuthFlowContext';
import { loginUser } from '../services/auth.service';
import { AuthServiceError, type AuthUser } from '../types/auth.types';
import { validateEmail, validateLoginPassword } from '../utils/validators';

interface UseLoginProps {
  onSuccess: (user: AuthUser) => void;
}

export function useLogin({ onSuccess }: UseLoginProps) {
  const {
    setAuthSession,
    setSignupDraft,
    setVerificationOrigin,
    startVerificationCooldown,
  } = useAuthFlow();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);

  const updateEmail = (value: string) => {
    setEmail(value);
    setError('');
    setNeedsVerification(false);
  };

  const updatePassword = (value: string) => {
    setPassword(value);
    setError('');
    setNeedsVerification(false);
  };

  const validate = (): boolean => {
    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return false;
    }

    const pwdErr = validateLoginPassword(password);
    if (pwdErr) {
      setError(pwdErr);
      return false;
    }

    return true;
  };

  const submit = async () => {
    if (isSubmitting || !validate()) {
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    try {
      setIsSubmitting(true);
      setError('');
      setNeedsVerification(false);

      const session = await loginUser({
        email: cleanEmail,
        password,
      });

      setAuthSession(session.token, session.user);
      onSuccess(session.user);
    } catch (err) {
      if (err instanceof AuthServiceError && err.code === 'EMAIL_UNVERIFIED') {
        setNeedsVerification(true);
        setError(err.message);
        return;
      }

      const message =
        err instanceof Error ? err.message : 'Invalid email or password.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const prepareUnverifiedVerification = () => {
    setSignupDraft('', email.trim().toLowerCase(), '');
    setVerificationOrigin('login');
    startVerificationCooldown();
  };

  const previewInvalidCredentials = () => {
    setNeedsVerification(false);
    setError('Invalid email or password. Please check your credentials and try again.');
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  return {
    email,
    password,
    showPassword,
    isSubmitting,
    error,
    needsVerification,
    updateEmail,
    updatePassword,
    togglePasswordVisibility,
    submit,
    prepareUnverifiedVerification,
    previewInvalidCredentials,
  };
}

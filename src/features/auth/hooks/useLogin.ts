import { useState } from 'react';

import { useAuthFlow } from '../context/AuthFlowContext';
import { loginUser } from '../services/auth.service';
import type { AuthUser } from '../types/auth.types';
import { validateEmail, validateLoginPassword } from '../utils/validators';

interface UseLoginProps {
  onSuccess: (user: AuthUser) => void;
}

export function useLogin({ onSuccess }: UseLoginProps) {
  const { setAuthSession } = useAuthFlow();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const updateEmail = (value: string) => {
    setEmail(value);
    setError('');
  };

  const updatePassword = (value: string) => {
    setPassword(value);
    setError('');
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

      const session = await loginUser({
        email: cleanEmail,
        password,
      });

      setAuthSession(session.token, session.user);
      onSuccess(session.user);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Invalid email or password.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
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
    updateEmail,
    updatePassword,
    togglePasswordVisibility,
    submit,
  };
}

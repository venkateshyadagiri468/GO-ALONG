import { useState } from 'react';

import { useAuthFlow } from '../context/AuthFlowContext';
import { requestVerificationCode } from '../services/auth.service';
import {
  validateEmail,
  validateFullName,
  validateSignupPassword,
} from '../utils/validators';

interface UseSignUpProps {
  onSuccess: () => void;
}

export function useSignUp({ onSuccess }: UseSignUpProps) {
  const {
    dobIso,
    fullName: savedName,
    pendingEmail: savedEmail,
    setSignupDraft,
    setVerificationOrigin,
    startVerificationCooldown,
  } = useAuthFlow();

  const [fullName, setFullName] = useState(savedName);
  const [email, setEmail] = useState(savedEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const updateFullName = (val: string) => {
    setFullName(val);
    setError('');
  };

  const updateEmail = (val: string) => {
    setEmail(val);
    setError('');
  };

  const updatePassword = (val: string) => {
    setPassword(val);
    setError('');
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const toggleAgreedTerms = () => {
    setAgreedTerms((prev) => !prev);
    setError('');
  };

  const validate = (): boolean => {
    if (!dobIso) {
      setError('Date of birth is missing. Please go back and confirm your age.');
      return false;
    }

    const nameErr = validateFullName(fullName);
    if (nameErr) {
      setError(nameErr);
      return false;
    }

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return false;
    }

    const pwdErr = validateSignupPassword(password);
    if (pwdErr) {
      setError(pwdErr);
      return false;
    }

    if (!agreedTerms) {
      setError("Please agree to GoAlong's Terms of Service and Privacy Policy.");
      return false;
    }

    return true;
  };

  const submit = async () => {
    if (isSubmitting || !validate() || !dobIso) {
      return;
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    try {
      setIsSubmitting(true);
      setError('');

      await requestVerificationCode({
        fullName: cleanName,
        dateOfBirth: dobIso,
        email: cleanEmail,
        password,
      });

      setSignupDraft(cleanName, cleanEmail, password);
      setVerificationOrigin('signup');
      startVerificationCooldown();
      onSuccess();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Could not send verification code. Please try again.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    fullName,
    email,
    password,
    showPassword,
    agreedTerms,
    isSubmitting,
    error,
    updateFullName,
    updateEmail,
    updatePassword,
    togglePasswordVisibility,
    toggleAgreedTerms,
    submit,
  };
}


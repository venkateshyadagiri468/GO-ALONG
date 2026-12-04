import { useMemo, useState } from 'react';

import { useAuthFlow } from '../context/AuthFlowContext';
import { validateAdultDob } from '../utils/validators';

interface UseAgeConfirmationProps {
  onSuccess: () => void;
}

export function useAgeConfirmation({ onSuccess }: UseAgeConfirmationProps) {
  const { dobFields, setDobData } = useAuthFlow();

  const [day, setDay] = useState(dobFields.day);
  const [month, setMonth] = useState(dobFields.month);
  const [year, setYear] = useState(dobFields.year);
  const [confirmedAdult, setConfirmedAdult] = useState(false);
  const [submitAttemptError, setSubmitAttemptError] = useState('');

  const dobResult = useMemo(
    () => validateAdultDob(day, month, year),
    [day, month, year],
  );

  const updateDay = (raw: string, onReachedMax?: () => void) => {
    const clean = raw.replace(/\D/g, '').slice(0, 2);
    const shouldAdvance = day.length < 2 && clean.length === 2;
    setDay(clean);
    setSubmitAttemptError('');
    if (shouldAdvance && onReachedMax) {
      onReachedMax();
    }
  };

  const updateMonth = (raw: string, onReachedMax?: () => void) => {
    const clean = raw.replace(/\D/g, '').slice(0, 2);
    const shouldAdvance = month.length < 2 && clean.length === 2;
    setMonth(clean);
    setSubmitAttemptError('');
    if (shouldAdvance && onReachedMax) {
      onReachedMax();
    }
  };

  const updateYear = (raw: string) => {
    const clean = raw.replace(/\D/g, '').slice(0, 4);
    setYear(clean);
    setSubmitAttemptError('');
  };

  const toggleConfirmed = () => {
    setConfirmedAdult((prev) => !prev);
    setSubmitAttemptError('');
  };

  const isUnderageBlocked = dobResult.isComplete && dobResult.isValidDate && !dobResult.isAdult;
  const canContinue =
    dobResult.isComplete && dobResult.isValidDate && dobResult.isAdult && confirmedAdult;

  const submit = () => {
    if (!dobResult.isComplete) {
      setSubmitAttemptError('Please enter your complete date of birth (DD / MM / YYYY).');
      return;
    }
    if (!dobResult.isValidDate || !dobResult.isAdult || !dobResult.dobIso) {
      setSubmitAttemptError(dobResult.error || 'You must be at least 18 years old.');
      return;
    }
    if (!confirmedAdult) {
      setSubmitAttemptError('Please confirm that you are 18 years of age or older.');
      return;
    }

    setDobData({ day, month, year }, dobResult.dobIso);
    onSuccess();
  };

  const previewUnderageState = () => {
    const currentYear = new Date().getUTCFullYear();
    setDay('14');
    setMonth('08');
    setYear(String(currentYear - 16));
    setConfirmedAdult(false);
    setSubmitAttemptError('');
  };

  const displayError = dobResult.error || submitAttemptError;

  return {
    day,
    month,
    year,
    confirmedAdult,
    isUnderageBlocked,
    canContinue,
    displayError,
    updateDay,
    updateMonth,
    updateYear,
    toggleConfirmed,
    submit,
    previewUnderageState,
  };
}


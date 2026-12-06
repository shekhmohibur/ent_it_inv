// File: src/hooks/useForgotPasswordForm.js
// Description: Isolated multi-step state, validation (Email, Phone, or ID No), cooldown, and API logic for password recovery.

'use client';

import { useState, useEffect } from 'react';

const INITIAL_STATE = {
  identifier: '',
  code: '',
  newPassword: '',
  confirmPassword: '',
};

const RESEND_COOLDOWN_SECONDS = 60;

// Function: validateIdentifierStep
function validateIdentifierStep(identifier) {
  const errors = {};
  if (!identifier.trim()) {
    errors.identifier = 'Email, phone number, or ID no is required.';
  }
  return errors;
}

// Function: validateResetStep
function validateResetStep(data) {
  const errors = {};

  if (!data.code.trim()) {
    errors.code = 'Verification code is required.';
  } else if (!/^\d{6}$/.test(data.code.trim())) {
    errors.code = 'Enter the 6-digit verification code.';
  }

  if (!data.newPassword) {
    errors.newPassword = 'New password is required.';
  } else if (data.newPassword.length < 8) {
    errors.newPassword = 'Password must be at least 8 characters.';
  }

  if (!data.confirmPassword) {
    errors.confirmPassword = 'Confirm your new password.';
  } else if (data.newPassword !== data.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

// Hook: useForgotPasswordForm
export default function useForgotPasswordForm() {
  const [step, setStep] = useState('request'); // 'request' | 'reset' | 'done'
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [devCode, setDevCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Countdown timer for resend code button
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Handler: handleChange
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  // Function: requestCode
  const requestCode = async () => {
    setIsSubmitting(true);
    setServerError('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: formData.identifier.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Failed to send verification code.');
        return;
      }

      setInfoMessage(data.message || 'Verification code sent.');
      setDevCode(data.devCode || '');
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setStep('reset');
    } catch {
      setServerError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler: handleRequestSubmit (Step 1)
  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateIdentifierStep(formData.identifier);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    await requestCode();
  };

  // Handler: handleResendCode
  const handleResendCode = async () => {
    if (cooldown > 0 || isSubmitting) return;
    await requestCode();
  };

  // Handler: handleResetSubmit (Step 2)
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateResetStep(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setServerError('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: formData.identifier.trim(),
          code: formData.code.trim(),
          newPassword: formData.newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Failed to reset password.');
        return;
      }

      setDevCode('');
      setStep('done');
    } catch {
      setServerError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler: handleBackToRequest
  const handleBackToRequest = () => {
    setStep('request');
    setErrors({});
    setServerError('');
    setInfoMessage('');
  };

  return {
    step,
    formData,
    errors,
    serverError,
    infoMessage,
    devCode,
    isSubmitting,
    cooldown,
    handleChange,
    handleRequestSubmit,
    handleResetSubmit,
    handleResendCode,
    handleBackToRequest,
  };
}
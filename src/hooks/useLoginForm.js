// File: src/hooks/useLoginForm.js
// Description: Isolated state, validation, API authentication, browser credential saving, and redirect for login.

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const INITIAL_STATE = {
  identifier: '',
  password: '',
  rememberMe: false,
};

const REMEMBER_STORAGE_KEY = 'it_inventory_remembered_identifier';

// Function: validateLoginData
function validateLoginData(data) {
  const errors = {};

  if (!data.identifier.trim()) {
    errors.identifier = 'Email, phone number, or ID no is required.';
  }

  if (!data.password) {
    errors.password = 'Password is required.';
  }

  return errors;
}

// Function: triggerBrowserRemember
async function triggerBrowserRemember({ identifier, password }) {
  if (typeof window === 'undefined') return;

  try {
    if (
      window.PasswordCredential &&
      navigator.credentials &&
      typeof navigator.credentials.store === 'function'
    ) {
      const credential = new window.PasswordCredential({
        id: identifier,
        password,
      });
      await navigator.credentials.store(credential);
    }
  } catch {
    // Fallback to native browser autocomplete
  }
}

// Hook: useLoginForm
export default function useLoginForm(onSubmitCallback) {
  const router = useRouter();
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Restore remembered identifier if previously saved
  useEffect(() => {
    try {
      const savedIdentifier = localStorage.getItem(REMEMBER_STORAGE_KEY);
      if (savedIdentifier) {
        setFormData((prev) => ({
          ...prev,
          identifier: savedIdentifier,
          rememberMe: true,
        }));
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Handler: handleChange
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: fieldValue,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
    if (successMessage) setSuccessMessage('');
  };

  // Handler: handleSubmit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const validationErrors = validateLoginData(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const trimmedIdentifier = formData.identifier.trim();

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: trimmedIdentifier,
          password: formData.password,
          rememberMe: formData.rememberMe,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Login failed.');
        return;
      }

      if (formData.rememberMe) {
        localStorage.setItem(REMEMBER_STORAGE_KEY, trimmedIdentifier);
        await triggerBrowserRemember({
          identifier: trimmedIdentifier,
          password: formData.password,
        });
      } else {
        localStorage.removeItem(REMEMBER_STORAGE_KEY);
      }

      setSuccessMessage(data.message || 'Login successful.');

      if (typeof onSubmitCallback === 'function') {
        await onSubmitCallback(data.user);
      } else {
        router.push('/');
        router.refresh();
      }
    } catch {
      setServerError('Network error. Could not reach the server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formData,
    errors,
    serverError,
    successMessage,
    isSubmitting,
    handleChange,
    handleSubmit,
  };
}
// File: src/hooks/useSignupForm.js
// Description: Isolated state, validation, API submission, and status feedback for the signup form.

'use client';

import { useState, useEffect } from 'react';

const INITIAL_STATE = {
  fullName: '',
  email: '',
  phone: '',
  idNo: '',
  password: '',
  confirmPassword: '',
  rememberMe: false,
};

const REMEMBER_STORAGE_KEY = 'it_inventory_remembered_identifier';

// Function: validateSignupData
function validateSignupData(data) {
  const errors = {};

  if (!data.fullName.trim()) {
    errors.fullName = 'Full name is required.';
  }

  if (!data.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!data.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!/^\+?[0-9\s-]{7,15}$/.test(data.phone.trim())) {
    errors.phone = 'Enter a valid phone number.';
  }

  if (!data.idNo.trim()) {
    errors.idNo = 'ID number is required.';
  }

  if (!data.password) {
    errors.password = 'Password is required.';
  } else if (data.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }

  if (!data.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (data.password !== data.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

// Function: triggerBrowserRemember
async function triggerBrowserRemember({ email, fullName, password }) {
  if (typeof window === 'undefined') return;

  try {
    if (
      window.PasswordCredential &&
      navigator.credentials &&
      typeof navigator.credentials.store === 'function'
    ) {
      const credential = new window.PasswordCredential({
        id: email,
        name: fullName,
        password,
      });
      await navigator.credentials.store(credential);
    }
  } catch {
    // Fallback to native browser autocomplete
  }
}

// Hook: useSignupForm
export default function useSignupForm(onSubmitCallback) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    try {
      const savedIdentifier = localStorage.getItem(REMEMBER_STORAGE_KEY);
      if (savedIdentifier && savedIdentifier.includes('@')) {
        setFormData((prev) => ({
          ...prev,
          email: savedIdentifier,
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

    const validationErrors = validateSignupData(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          idNo: formData.idNo,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setServerError(data.error || 'Failed to submit access request.');
        return;
      }

      if (formData.rememberMe) {
        localStorage.setItem(REMEMBER_STORAGE_KEY, formData.email);
        await triggerBrowserRemember({
          email: formData.email,
          fullName: formData.fullName,
          password: formData.password,
        });
      } else {
        localStorage.removeItem(REMEMBER_STORAGE_KEY);
      }

      setSuccessMessage(data.message || 'Access request submitted.');
      setFormData((prev) => ({
        ...INITIAL_STATE,
        email: prev.rememberMe ? prev.email : '',
        rememberMe: prev.rememberMe,
      }));

      if (typeof onSubmitCallback === 'function') {
        await onSubmitCallback(data.user);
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
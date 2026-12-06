// File: src/components/shared/ForgotPasswordForm.jsx
// Description: Pure UI multi-step password recovery form supporting Email, Phone, or ID No.

'use client';

import Link from 'next/link';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';
import useForgotPasswordForm from '@/hooks/useForgotPasswordForm';

// Component: ForgotPasswordForm
export default function ForgotPasswordForm() {
  const {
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
  } = useForgotPasswordForm();

  // Step 3: Password Reset Confirmation View
  if (step === 'done') {
    return (
      <div className="w-full text-center">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>

        <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg 2xl:text-xl">
          Password Updated
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">
          Your password for{' '}
          <span className="font-medium text-foreground">
            {formData.identifier}
          </span>{' '}
          has been reset. You can now sign in with your new credentials.
        </p>

        <div className="mt-5 2xl:mt-6">
          <Link href="/login" className="block w-full">
            <Button type="button" variant="primary" size="md" fullWidth>
              Return to Login
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      method="post"
      onSubmit={step === 'request' ? handleRequestSubmit : handleResetSubmit}
      noValidate
      className="w-full"
    >
      {/* Form Header Section */}
      <div className="mb-4 text-center 2xl:mb-6">
        <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg 2xl:text-xl">
          {step === 'request' ? 'Reset Password' : 'Verify & Set Password'}
        </h2>
        <p className="mt-1 text-xs text-muted sm:text-sm">
          {step === 'request'
            ? 'Enter your email, phone number, or ID no to receive a reset code.'
            : `Enter the 6-digit code sent for ${formData.identifier}.`}
        </p>
      </div>

      {/* Server Error Alert */}
      {serverError && (
        <div
          role="alert"
          className="mb-3.5 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2 text-xs font-medium text-danger sm:text-sm"
        >
          {serverError}
        </div>
      )}

      {/* Info & Dev Testing Notice (Step 2) */}
      {step === 'reset' && (infoMessage || devCode) && (
        <div className="mb-3.5 rounded-lg border border-border bg-secondary px-3.5 py-2 text-xs text-foreground sm:text-sm">
          {infoMessage && <p>{infoMessage}</p>}
          {devCode && (
            <p className="mt-1 text-muted">
              Dev test code:{' '}
              <span className="font-mono font-semibold text-primary">
                {devCode}
              </span>
            </p>
          )}
        </div>
      )}

      {/* Step 1: Request Code Fields */}
      {step === 'request' ? (
        <div className="flex flex-col gap-3.5 2xl:gap-4">
          <Input
            id="forgot-identifier"
            name="identifier"
            label="Email, Phone, or ID No"
            type="text"
            placeholder="Email, phone number, or ID no"
            autoComplete="username"
            required
            value={formData.identifier}
            onChange={handleChange}
            error={errors.identifier}
          />
        </div>
      ) : (
        /* Step 2: Verification & New Password Fields */
        <div className="flex flex-col gap-3 2xl:gap-4">
          <Input
            id="forgot-code"
            name="code"
            label="Verification Code"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="6-digit code"
            autoComplete="one-time-code"
            required
            value={formData.code}
            onChange={handleChange}
            error={errors.code}
          />

          <Input
            id="forgot-newPassword"
            name="newPassword"
            label="New Password"
            type="password"
            placeholder="Min. 8 characters"
            autoComplete="new-password"
            required
            value={formData.newPassword}
            onChange={handleChange}
            error={errors.newPassword}
          />

          <Input
            id="forgot-confirmPassword"
            name="confirmPassword"
            label="Confirm New Password"
            type="password"
            placeholder="Re-enter new password"
            autoComplete="new-password"
            required
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />

          {/* Step 2 Secondary Actions */}
          <div className="flex items-center justify-between pt-0.5 text-xs sm:text-sm">
            <button
              type="button"
              onClick={handleBackToRequest}
              className="cursor-pointer font-medium text-muted hover:text-foreground transition-colors"
            >
              Change account
            </button>

            <button
              type="button"
              onClick={handleResendCode}
              disabled={cooldown > 0 || isSubmitting}
              className="cursor-pointer font-semibold text-primary hover:text-primary-hover disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
            </button>
          </div>
        </div>
      )}

      {/* Submit Action Section */}
      <div className="mt-5 2xl:mt-6">
        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          disabled={isSubmitting}
        >
          {isSubmitting
            ? step === 'request'
              ? 'Sending code...'
              : 'Resetting password...'
            : step === 'request'
              ? 'Send Reset Code'
              : 'Reset Password'}
        </Button>
      </div>

      {/* Footer Navigation Section */}
      <div className="mt-5 border-t border-border pt-4 text-center 2xl:mt-6 2xl:pt-5">
        <p className="text-xs text-muted sm:text-sm 2xl:text-base">
          Remembered your password?{' '}
          <Link
            href="/login"
            className="font-semibold text-primary hover:text-primary-hover transition-colors"
          >
            Back to Sign in
          </Link>
        </p>
      </div>
    </form>
  );
}
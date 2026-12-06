// File: src/components/shared/LoginForm.jsx
// Description: Pure UI login form accepting Email, Phone, or ID No.

'use client';

import Link from 'next/link';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';
import useLoginForm from '@/hooks/useLoginForm';

// Component: LoginForm
export default function LoginForm({ onSubmit }) {
const {
    formData,
    errors,
    serverError,
    successMessage,
    isSubmitting,
    handleChange,
    handleSubmit,
  } = useLoginForm(onSubmit);

  return (
    <form
      method="post"
      autoComplete="on"
      onSubmit={handleSubmit}
      noValidate
      className="w-full"
    >
      {/* Form Header Section */}
      <div className="mb-4 text-center 2xl:mb-6">
        <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg 2xl:text-xl">
          Sign In
        </h2>
        <p className="mt-1 text-xs text-muted sm:text-sm">
          Use your email, phone number, or ID no to continue.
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

      {/* Success Alert */}
      {successMessage && (
        <div
          role="status"
          className="mb-3.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 sm:text-sm"
        >
          {successMessage}
        </div>
      )}

      {/* Form Fields Section */}
      <div className="flex flex-col gap-3.5 2xl:gap-4">
        <Input
          id="login-identifier"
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

        <Input
          id="login-password"
          name="password"
          label="Password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
        />

        {/* Remember Me & Forgot Password Section */}
        <div className="flex items-center justify-between pt-0.5">
          <label
            htmlFor="login-rememberMe"
            className="flex cursor-pointer items-center gap-2.5 select-none"
          >
            <input
              id="login-rememberMe"
              name="rememberMe"
              type="checkbox"
              checked={formData.rememberMe}
              onChange={handleChange}
              className="h-4 w-4 rounded border-border accent-primary focus:ring-2 focus:ring-ring/40 2xl:h-4.5 2xl:w-4.5"
            />
            <span className="text-xs font-medium text-foreground sm:text-sm 2xl:text-base">
              Remember me
            </span>
          </label>

          <Link
            href="/forgot-password"
            className="text-xs font-semibold text-primary hover:text-primary-hover transition-colors sm:text-sm 2xl:text-base"
          >
            Forgot password?
          </Link>
        </div>
      </div>

      {/* Submit Action Section */}
      <div className="mt-5 2xl:mt-6">
        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Signing in...' : 'Login'}
        </Button>
      </div>

      {/* Footer Navigation Section */}
      <div className="mt-5 border-t border-border pt-4 text-center 2xl:mt-6 2xl:pt-5">
        <p className="text-xs text-muted sm:text-sm 2xl:text-base">
          Need portal access?{' '}
          <Link
            href="/signup"
            className="font-semibold text-primary hover:text-primary-hover transition-colors"
          >
            Request Access
          </Link>
        </p>
      </div>
    </form>
  );
}
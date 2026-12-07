// File: src/components/shared/SignupForm.jsx
// Description: Pure UI signup form with Full Name, ID No, Email, Phone Number, Password, Confirm Password, and Remember Me.

'use client';

import Link from 'next/link';
import Input from '@/components/reusable/Input';
import Button from '@/components/reusable/Button';
import useSignupForm from '@/hooks/useSignupForm';

// Component: SignupForm
export default function SignupForm({ onSubmit }) {
const {
    formData,
    errors,
    serverError,
    successMessage,
    isSubmitting,
    handleChange,
    handleSubmit,
  } = useSignupForm(onSubmit);

  return (
    <form
      method="post"
      autoComplete="on"
      onSubmit={handleSubmit}
      noValidate
      className="w-full"
    >
      {/* Form Header Section */}
      <div className="mb-3.5 text-center 2xl:mb-5">
        <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg 2xl:text-xl">
          Request Access
        </h2>
        <p className="mt-1 text-xs text-muted sm:text-sm">
          Enter your employee details to submit a request.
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
      <div className="flex flex-col gap-3 2xl:gap-4">
        {/* Row 1: Full Name & ID No */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:gap-4">
          <Input
            id="signup-fullName"
            name="fullName"
            label="Full Name"
            type="text"
            placeholder="John Doe"
            autoComplete="name"
            required
            value={formData.fullName}
            onChange={handleChange}
            error={errors.fullName}
          />

          <Input
            id="signup-idNo"
            name="idNo"
            label="ID No"
            type="text"
            placeholder="EMP-ID-NO"
            autoComplete="off"
            required
            value={formData.idNo}
            onChange={handleChange}
            error={errors.idNo}
          />
        </div>

        {/* Row 2: Email & Phone Number */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:gap-4">
          <Input
            id="signup-email"
            name="email"
            label="Email Address"
            type="email"
            placeholder="name@company.com"
            autoComplete="username"
            required
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />

          <Input
            id="signup-phone"
            name="phone"
            label="Phone Number"
            type="tel"
            placeholder="+880 1XXX-XXXXXX"
            autoComplete="tel"
            required
            value={formData.phone}
            onChange={handleChange}
            error={errors.phone}
          />
        </div>

        {/* Row 3: Password & Confirm Password */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:gap-4">
          <Input
            id="signup-password"
            name="password"
            label="Password"
            type="password"
            placeholder="Min. 8 characters"
            autoComplete="new-password"
            required
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
          />

          <Input
            id="signup-confirmPassword"
            name="confirmPassword"
            label="Confirm Password"
            type="password"
            placeholder="Re-enter password"
            autoComplete="new-password"
            required
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />
        </div>

        {/* Remember Me Section */}
        <label
          htmlFor="signup-rememberMe"
          className="flex cursor-pointer items-center gap-2.5 select-none pt-0.5"
        >
          <input
            id="signup-rememberMe"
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
      </div>

      {/* Submit Action Section */}
      <div className="mt-4 2xl:mt-6">
        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : 'Request Access'}
        </Button>
      </div>

      {/* Footer Navigation Section */}
      <div className="mt-4 border-t border-border pt-3.5 text-center 2xl:mt-6 2xl:pt-5">
        <p className="text-xs text-muted sm:text-sm 2xl:text-base">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-primary hover:text-primary-hover transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </form>
  );
}
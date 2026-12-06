// File: src/components/reusable/Button.jsx
// Description: Enterprise theme-driven reusable button with tactile depth and resolution scaling.

const VARIANT_STYLES = {
  primary:
    'bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover focus-visible:ring-ring/40',
  secondary:
    'bg-secondary text-secondary-foreground border border-border hover:bg-secondary-hover focus-visible:ring-border',
  outline:
    'border border-border bg-transparent text-foreground hover:bg-surface-hover focus-visible:ring-ring/30',
  danger:
    'bg-danger text-danger-foreground shadow-sm hover:bg-danger-hover focus-visible:ring-danger/40',
  ghost:
    'bg-transparent text-foreground hover:bg-surface-hover focus-visible:ring-border',
};

const SIZE_STYLES = {
  sm: 'h-8 px-3 text-xs sm:text-sm 2xl:h-9 2xl:px-3.5',
  md: 'h-9 px-4 text-sm sm:h-10 sm:px-5 2xl:h-11 2xl:px-6 2xl:text-base',
  lg: 'h-10 px-5 text-sm sm:h-11 sm:text-base 2xl:h-12 2xl:px-7 2xl:text-lg',
};

// Component: Button
export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  className = '',
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 rounded-lg font-semibold tracking-tight transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100';

  const variantClass = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const sizeClass = SIZE_STYLES[size] || SIZE_STYLES.md;
  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${baseStyles} ${variantClass} ${sizeClass} ${widthClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
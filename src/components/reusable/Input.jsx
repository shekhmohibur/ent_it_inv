// File: src/components/reusable/Input.jsx
// Description: Enterprise theme-driven reusable input with clean focus rings, elevation, and resolution scaling.

// Component: Input
export default function Input({
  id,
  name,
  label,
  type = 'text',
  placeholder = '',
  error = '',
  helperText = '',
  required = false,
  disabled = false,
  className = '',
  ...props
}) {
  const inputId = id || name;

const baseInputStyles =
    'h-9 w-full rounded-lg border bg-input px-3 text-sm text-foreground shadow-xs placeholder:text-muted/70 transition-all duration-150 focus:outline-none focus:ring-4 sm:h-10 2xl:h-11 2xl:px-3.5 2xl:text-base disabled:cursor-not-allowed disabled:bg-surface-hover disabled:opacity-60';

  const stateStyles = error
    ? 'border-danger focus:border-danger focus:ring-danger/15'
    : 'border-border hover:border-muted/50 focus:border-primary focus:ring-ring/15';

  return (
    <div className="flex w-full flex-col gap-1">
      {/* Label Section */}
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-medium tracking-tight text-foreground sm:text-sm 2xl:text-base"
        >
          {label}
          {required && <span className="ml-1 text-danger">*</span>}
        </label>
      )}

      {/* Input Field Section */}
      <input
        id={inputId}
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className={`${baseInputStyles} ${stateStyles} ${className}`.trim()}
        {...props}
      />

      {/* Feedback Section */}
      {error ? (
        <p className="text-xs font-medium text-danger sm:text-xs 2xl:text-sm">
          {error}
        </p>
      ) : (
        helperText && (
          <p className="text-xs text-muted 2xl:text-sm">{helperText}</p>
        )
      )}
    </div>
  );
}
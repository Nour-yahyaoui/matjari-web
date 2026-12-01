// src/components/UI/Field.jsx
import Icon from "./Icon";

const BASE =
  "w-full px-3.5 py-2.5 bg-surface border rounded-md text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors";

/** Label + control wrapper with optional hint and error message. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className = "",
}) {
  return (
    <label htmlFor={htmlFor} className={`block ${className}`}>
      {label && (
        <span className="block text-xs font-medium text-ink-2 mb-1.5">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </span>
      )}
      {children}
      {error ? (
        <span className="block text-xs text-danger mt-1.5">{error}</span>
      ) : hint ? (
        <span className="block text-xs text-muted mt-1.5">{hint}</span>
      ) : null}
    </label>
  );
}

export function Input({
  label,
  icon,
  error,
  hint,
  required,
  className = "",
  id,
  rightSlot,
  ...props
}) {
  const inputId = id || props.name;
  return (
    <Field
      label={label}
      htmlFor={inputId}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <div className="relative">
        {icon && (
          <Icon
            name={icon}
            size={16}
            className="absolute inset-y-0 start-3.5 my-auto text-muted pointer-events-none"
          />
        )}
        <input
          id={inputId}
          aria-invalid={error || undefined}
          className={`${BASE} ${icon ? "ps-10" : ""} ${
            error ? "border-danger focus:border-danger" : "border-rule"
          } ${rightSlot ? "pe-10" : ""}`}
          {...props}
        />
        {rightSlot && (
          <div className="absolute inset-y-0 end-0 my-auto flex items-center pe-3 pointer-events-none">
            {rightSlot}
          </div>
        )}
      </div>
    </Field>
  );
}

export function Textarea({ label, error, hint, required, className = "", id, ...props }) {
  const inputId = id || props.name;
  return (
    <Field
      label={label}
      htmlFor={inputId}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <textarea
        id={inputId}
        aria-invalid={error || undefined}
        className={`${BASE} min-h-[80px] resize-y ${
          error ? "border-danger focus:border-danger" : "border-rule"
        }`}
        {...props}
      />
    </Field>
  );
}

export function Select({
  label,
  error,
  hint,
  required,
  className = "",
  id,
  children,
  ...props
}) {
  const inputId = id || props.name;
  return (
    <Field
      label={label}
      htmlFor={inputId}
      error={error}
      hint={hint}
      required={required}
      className={className}
    >
      <select
        id={inputId}
        aria-invalid={error || undefined}
        className={`${BASE} ${error ? "border-danger" : "border-rule"}`}
        {...props}
      >
        {children}
      </select>
    </Field>
  );
}

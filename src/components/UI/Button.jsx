// src/components/UI/Button.jsx
import Icon from "./Icon";
import Spinner from "./Spinner";

const VARIANTS = {
  primary: "bg-accent text-accent-fg hover:bg-accent-hover shadow-sm",
  success: "bg-success text-white hover:brightness-110 shadow-sm",
  warning: "bg-warning text-white hover:brightness-110 shadow-sm",
  danger: "bg-danger text-white hover:brightness-110 shadow-sm",
  outline:
    "bg-surface text-ink border border-rule hover:bg-surface-2 hover:border-muted",
  ghost: "bg-transparent text-ink-2 hover:bg-sunken",
  subtle: "bg-sunken text-ink-2 hover:bg-rule",
};

const SIZES = {
  sm: "px-3 py-1.5 text-xs gap-1.5",
  md: "px-4 py-2 text-sm gap-2",
  lg: "px-5 py-2.5 text-sm gap-2",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center font-medium rounded-md font-sans transition-colors duration-150 select-none focus-visible:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <Spinner size={size === "sm" ? 14 : 16} />
      ) : (
        icon && <Icon name={icon} size={size === "sm" ? 14 : 16} />
      )}
      {children}
      {iconRight && !loading && <Icon name={iconRight} size={size === "sm" ? 14 : 16} />}
    </button>
  );
}

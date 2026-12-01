// src/components/UI/Card.jsx
import Icon from "./Icon";
import Bidi from "./Bidi";
import Button from "./Button";

const TONES = {
  neutral: "bg-sunken text-ink-2",
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "bg-info-soft text-info",
};

/** Surface container with a hairline border and subtle elevation. */
export function Card({ children, className = "", hover = false, ...props }) {
  return (
    <div
      className={`bg-surface border border-rule rounded-lg shadow-sm ${
        hover ? "transition-colors hover:border-muted" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

/** Section heading with an optional eyebrow label. */
export function SectionTitle({ eyebrow, title, action, className = "" }) {
  return (
    <div
      className={`flex items-center justify-between gap-3 mb-3 ${className}`}
    >
      <div>
        {eyebrow && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted mb-0.5">
            {eyebrow}
          </p>
        )}
        <h2 className="text-base font-semibold text-ink">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Badge({ tone = "neutral", children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium leading-none ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

/** KPI tile for dashboard headlines. */
export function KpiCard({
  label,
  value,
  trend,
  trendTone = "neutral",
  icon,
  iconBg = "bg-accent-soft",
  iconColor = "text-accent",
  className = "",
}) {
  const trendTones = {
    neutral: "text-muted",
    success: "text-success",
    warning: "text-warning",
    danger: "text-danger",
    info: "text-info",
  };
  return (
    <Card className={`p-4 sm:p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted mb-1.5 truncate">{label}</p>
          <p className="text-xl sm:text-2xl font-semibold text-ink tabular nums">
            <Bidi text={value} />
          </p>
          {trend && (
            <span className={`text-[11px] mt-1.5 inline-block ${trendTones[trendTone]}`}>
              {trend}
            </span>
          )}
        </div>
        {icon && (
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-md flex items-center justify-center shrink-0 ${iconBg} ${iconColor}`}
          >
            <Icon name={icon} size={18} />
          </div>
        )}
      </div>
    </Card>
  );
}

/** Compact stat tile. */
export function StatCard({ label, value, icon, color = "text-ink", className = "" }) {
  return (
    <Card className={`p-3.5 flex items-center justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <p className="text-[11px] text-muted truncate">{label}</p>
        <p className={`text-sm font-semibold tabular ${color} truncate`}>
          <Bidi text={value} />
        </p>
      </div>
      {icon && <Icon name={icon} size={18} className={`${color} opacity-80`} />}
    </Card>
  );
}

/** Empty state: what this is, why it's empty, what to do. */
export function EmptyState({
  icon = "inbox",
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-12 px-4 ${className}`}>
      <div className="w-12 h-12 rounded-full bg-sunken flex items-center justify-center text-muted mb-3">
        <Icon name={icon} size={22} />
      </div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description && (
        <p className="text-xs text-muted mt-1 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Error state with a retry affordance. */
export function ErrorState({
  icon = "alert",
  title = "حدث خطأ",
  description,
  onRetry,
  retryLabel = "إعادة المحاولة",
  className = "",
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center py-12 px-4 ${className}`}>
      <div className="w-12 h-12 rounded-full bg-danger-soft flex items-center justify-center text-danger mb-3">
        <Icon name={icon} size={22} />
      </div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description && <p className="text-xs text-muted mt-1 max-w-sm">{description}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry} icon="refresh">
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

/** Skeleton block matching a card / row. */
export function Skeleton({ className = "", variant = "text" }) {
  const variants = {
    text: "h-3.5 rounded",
    card: "h-24 rounded-lg",
    row: "h-9 rounded",
    circle: "rounded-full",
  };
  return <div className={`skeleton bg-sunken ${variants[variant] || variants.text} ${className}`} />;
}

export default Card;

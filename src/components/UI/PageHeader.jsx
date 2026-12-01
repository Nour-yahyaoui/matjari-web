// src/components/UI/PageHeader.jsx
import Icon from "./Icon";

export default function PageHeader({
  title,
  subtitle,
  icon,
  action,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col md:flex-row md:items-center justify-between gap-3 ${className}`}
    >
      <div className="flex items-start gap-3 min-w-0">
        {icon && (
          <div className="w-9 h-9 rounded-md bg-accent-soft text-accent flex items-center justify-center shrink-0">
            <Icon name={icon} size={18} />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-semibold text-ink leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-muted mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="flex items-center gap-2 flex-wrap">{action}</div>}
    </div>
  );
}

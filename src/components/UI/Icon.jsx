// src/components/UI/Icon.jsx
import { getIcon } from "./icons";

/**
 * Inline SVG icon from actix-icons. Inherits `currentColor` and is
 * keyboard-invisible by default — put the accessible label on the button
 * or link that contains it.
 */
export default function Icon({
  name,
  size = 20,
  className = "",
  title,
  ...rest
}) {
  const svg = getIcon(name);

  if (!svg) {
    if (typeof console !== "undefined") {
      console.warn(`[Icon] unknown icon: "${name}"`);
    }
    return null;
  }

  const labelled = Boolean(title);

  return (
    <span
      role={labelled ? "img" : undefined}
      aria-label={labelled ? title : undefined}
      aria-hidden={labelled ? undefined : "true"}
      title={labelled ? title : undefined}
      className={`inline-flex items-center justify-center leading-none ${className}`}
      style={{ width: size, height: size, display: "inline-flex" }}
      dangerouslySetInnerHTML={{ __html: svg }}
      {...rest}
    />
  );
}

// src/components/UI/Spinner.jsx
import Icon from "./Icon";

export default function Spinner({ size = 18, className = "" }) {
  return (
    <Icon
      name="spinner"
      size={size}
      className={`animate-spin text-current ${className}`}
      aria-hidden="true"
    />
  );
}

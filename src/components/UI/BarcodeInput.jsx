// src/components/UI/BarcodeInput.jsx
import { useEffect, useRef } from "react";
import Icon from "./Icon";

/**
 * USB/Bluetooth barcode scanners act as keyboards: they "type" the code very
 * fast into whatever input is focused, then send an Enter. This keeps a scan
 * input focused so scans land here and fire onScan(code) on Enter.
 */
export default function BarcodeInput({
  onScan,
  placeholder = "امسح الباركود أو أدخله يدويًا...",
  autoFocus = true,
  className = "",
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const refocus = () => {
    setTimeout(() => {
      const active = document.activeElement;
      const tag = active?.tagName;
      if (!active || (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT" && tag !== "BUTTON")) {
        inputRef.current?.focus();
      }
    }, 60);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const value = e.currentTarget.value.trim();
      if (value) {
        onScan(value);
        e.currentTarget.value = "";
      }
    }
  };

  return (
    <div className={`relative ${className}`}>
      <Icon
        name="barcode"
        size={16}
        className="absolute inset-y-0 end-3 my-auto text-muted pointer-events-none"
      />
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        onKeyDown={handleKeyDown}
        onBlur={refocus}
        autoComplete="off"
        className="w-full px-3.5 py-2.5 pe-10 bg-surface border border-rule rounded-md text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
      />
    </div>
  );
}

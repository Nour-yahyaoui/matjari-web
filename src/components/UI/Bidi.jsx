// src/components/UI/Bidi.jsx
//
// Mixed-direction text that behaves, powered by bidi-kit.
// Arabic next to French, a phone number inside Arabic, a currency figure —
// each run is isolated so the surrounding paragraph can't drag it out of place.
import { inline } from "bidi-kit";

/**
 * Wrap a string in an isolating, direction-aware span.
 * Safe for our own formatted values (numbers, currency, phones); the library
 * escapes the content.
 */
export default function Bidi({ text, className = "", as = "span", lang, ...rest }) {
  const value = text === null || text === undefined ? "" : String(text);
  const html = inline(value, {
    dir: "auto",
    lang,
    element: "span",
  });

  const Wrapper = as;
  return (
    <Wrapper
      className={`bidi-run ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
      {...rest}
    />
  );
}

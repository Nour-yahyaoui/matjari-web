"use client";

// src/components/BidiStyles.jsx
// Injects bidi-kit's mixed-direction isolation rules once at app boot, so
// Arabic next to French (and phone numbers inside Arabic) render correctly.

import { useEffect } from "react";
import { CSS, ROOT_CSS } from "bidi-kit";

export function BidiStyles() {
  useEffect(() => {
    if (document.getElementById("bidi-kit-styles")) return;
    const el = document.createElement("style");
    el.id = "bidi-kit-styles";
    el.textContent = CSS + ROOT_CSS;
    document.head.append(el);
  }, []);
  return null;
}

export default BidiStyles;

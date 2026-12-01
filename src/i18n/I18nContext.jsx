"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  dictionaries,
  languages,
  DEFAULT_LANG,
} from "./dictionary";

const I18nContext = createContext(null);

const STORAGE_KEY = "matjari.lang";

function detectInitial() {
  if (typeof window === "undefined") return DEFAULT_LANG;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && dictionaries[stored]) return stored;
  } catch {}
  // Default is French per requirement; only fall back to Arabic if the user's
  // browser is clearly Arabic and they never chose.
  const nav = typeof navigator !== "undefined" ? navigator.language : "";
  if (nav && nav.toLowerCase().startsWith("ar")) return "ar";
  return DEFAULT_LANG;
}

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(detectInitial);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
    const root = document.documentElement;
    root.lang = lang;
    root.dir = "rtl";
    // Switch the body font family to the Arabic stack for Arabic.
    if (lang === "ar") {
      document.body.classList.add("lang-ar");
    } else {
      document.body.classList.remove("lang-ar");
    }
  }, [lang]);

  const value = useMemo(() => {
    const dict = dictionaries[lang] || dictionaries[DEFAULT_LANG];
    const t = (key) => {
      if (key in dict) return dict[key];
      // Fall back to French, then the key itself.
      if (lang !== "fr" && key in dictionaries.fr) return dictionaries.fr[key];
      return key;
    };
    const isAr = lang === "ar";
    const other = languages.find((l) => l.code !== lang) || languages[1];
    return {
      lang,
      dir: "rtl",
      isAr,
      t,
      setLang,
      toggle: () => setLang((l) => (l === "ar" ? "fr" : "ar")),
      otherLang: other,
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  // During SSR / build-time rendering (e.g. the not-found page) the provider
  // may not be in the tree. Return a safe default instead of throwing.
  if (!ctx) {
    const dict = dictionaries.fr;
    return {
      lang: "fr",
      dir: "rtl",
      isAr: false,
      t: (key) => dict[key] || key,
      setLang: () => {},
      toggle: () => {},
      otherLang: { code: "ar", label: "العربية", dir: "rtl" },
    };
  }
  return ctx;
}

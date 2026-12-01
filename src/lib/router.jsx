"use client";

// src/lib/router.jsx
// ---------------------------------------------------------------------------
// Compatibility shim: the page components were written against
// react-router-dom. Inside the Next.js App Router there is no react-router
// context, so we re-implement the small surface the app uses on top of
// next/navigation + next/link. Pages import from "@/lib/router" and behave
// exactly as before — same hook names, same Link/NavLink props.
// ---------------------------------------------------------------------------

import { useRouter, usePathname, useParams as useNextParams, useSearchParams as useNextSearchParams } from "next/navigation";
import NextLink from "next/link";
import { useCallback, useEffect } from "react";

export { NextLink as Link };

/** Navigate — render-less redirect, mirrors react-router's <Navigate />. */
export function Navigate({ to, replace = false }) {
  const router = useRouter();
  useEffect(() => {
    if (replace) router.replace(to, { scroll: false });
    else router.push(to, { scroll: false });
  }, [router, to, replace]);
  return null;
}

/** useNavigate — push/replace/back/forward, mirroring react-router's signature. */
export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (to, opts = {}) => {
      if (typeof to === "number") {
        if (to < 0) router.back();
        else if (to > 0) router.forward();
        return;
      }
      const method = opts.replace ? "replace" : "push";
      router[method](to, { scroll: false });
    },
    [router]
  );
}

/** useParams — reads the dynamic segment for the current route. */
export function useParams() {
  return useNextParams();
}

/** useSearchParams — reads the current query string. */
export function useSearchParams() {
  return useNextSearchParams();
}

/** useLocation — lightweight pathname-based location. */
export function useLocation() {
  const pathname = usePathname();
  return { pathname, search: "" };
}

/**
 * NavLink — a link that knows whether it is the active route. Mirrors the
 * react-router NavLink className-function form used by the sidebar.
 */
export function NavLink({ to, className, children, onClick, ...rest }) {
  const pathname = usePathname();
  const isActive =
    to === "/"
      ? pathname === "/"
      : pathname === to || pathname.startsWith(to + "/");

  const handleClick = (e) => {
    onClick?.(e);
  };

  const resolved = typeof className === "function" ? className({ isActive }) : className;

  return (
    <NextLink
      href={to}
      onClick={handleClick}
      className={resolved}
      scroll={false}
      {...rest}
    >
      {children}
    </NextLink>
  );
}

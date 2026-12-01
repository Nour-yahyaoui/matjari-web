// src/lib/queryClient.js
// Shared QueryClient created at module scope — the standard Next.js + React
// Query pattern. Stable across renders and available during SSR so pages that
// use useQueryClient() work during prerendering.

import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Stats are cached on the backend; don't refetch on every mount or
      // window focus — this is what caused the per-second fetch storm.
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      retry: 1,
      gcTime: 5 * 60_000,
    },
  },
});

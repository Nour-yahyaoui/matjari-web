"use client";

// src/lib/useAppQuery.js
// A useQuery replacement that uses the shared module-scope queryClient directly,
// bypassing the QueryClientProvider context. This avoids the Next.js App Router
// issue where the provider context doesn't reach pages during the build's
// page-data collection (which caused "No QueryClient set" errors).

import { useState, useEffect, useCallback, useRef } from "react";
import { queryClient } from "./queryClient";

export function useAppQuery(options) {
  const key = JSON.stringify(options.queryKey);
  const [state, setState] = useState({
    data: undefined,
    error: null,
    isLoading: true,
    isFetching: false,
  });
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, isFetching: true }));

    // In TanStack Query v5, fetchQuery resolves to the data directly (TData),
    // NOT a query object. So `result` IS the data — do NOT access result.data.
    queryClient
      .fetchQuery({
        ...optionsRef.current,
      })
      .then((result) => {
        if (active) {
          setState({
            data: result,
            error: null,
            isLoading: false,
            isFetching: false,
          });
        }
      })
      .catch((error) => {
        if (active) {
          setState({
            data: undefined,
            error,
            isLoading: false,
            isFetching: false,
          });
        }
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const refetch = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: options.queryKey });
    // Re-fetch after invalidation
    const result = await queryClient.fetchQuery(optionsRef.current);
    setState({
      data: result,
      error: null,
      isLoading: false,
      isFetching: false,
    });
  }, [key]);

  return {
    data: state.data,
    error: state.error,
    isLoading: state.isLoading,
    isFetching: state.isFetching,
    refetch,
  };
}

"use client";

// src/lib/useAppMutation.js
// A useMutation replacement that uses the shared module-scope queryClient
// directly, bypassing the QueryClientProvider context (same rationale as
// useAppQuery).

import { useState, useCallback, useRef } from "react";
import { queryClient } from "./queryClient";

export function useAppMutation(mutationFn, options = {}) {
  const [state, setState] = useState({
    data: undefined,
    error: null,
    isLoading: false,
    isPending: false,
  });
  const mutationFnRef = useRef(mutationFn);
  mutationFnRef.current = mutationFn;
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const mutate = useCallback(
    async (vars) => {
      setState((s) => ({ ...s, isLoading: true, isPending: true, error: null }));
      try {
        const result = await mutationFnRef.current(vars);
        setState({
          data: result,
          error: null,
          isLoading: false,
          isPending: false,
        });
        return result;
      } catch (error) {
        setState({
          data: undefined,
          error,
          isLoading: false,
          isPending: false,
        });
        throw error;
      }
    },
    []
  );

  const mutateAsync = useCallback(
    async (vars) => {
      setState((s) => ({ ...s, isLoading: true, isPending: true, error: null }));
      try {
        const result = await mutationFnRef.current(vars);
        setState({
          data: result,
          error: null,
          isLoading: false,
          isPending: false,
        });
        return result;
      } catch (error) {
        setState({
          data: undefined,
          error,
          isLoading: false,
          isPending: false,
        });
        throw error;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setState({ data: undefined, error: null, isLoading: false, isPending: false });
  }, []);

  return {
    data: state.data,
    error: state.error,
    isLoading: state.isLoading,
    isPending: state.isPending,
    mutate,
    mutateAsync,
    reset,
  };
}

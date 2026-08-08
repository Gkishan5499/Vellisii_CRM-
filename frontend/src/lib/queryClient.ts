import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 30 seconds before background refetch
      staleTime: 30 * 1000,
      // Cache retained for 5 minutes after component unmounts
      gcTime: 5 * 60 * 1000,
      // Retry failed queries up to 2 times with exponential backoff
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
      // Refetch when user returns to the browser tab
      refetchOnWindowFocus: true,
    },
    mutations: {
      // Don't retry mutations — they may have side effects
      retry: 0,
    },
  },
});

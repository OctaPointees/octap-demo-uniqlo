"use client";

import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { EarnRate } from "@/lib/orders/earn-estimate";
import { queryKeys } from "@/lib/query-client";

/** The program's earn rate and the live campaign, the same for everyone, signed in or not. */
export function useEarnRate() {
  return useQuery({
    queryKey: queryKeys.earnRate(),
    queryFn: () => api.get<EarnRate>("/api/earn-rate", { anonymous: true }),
    // the rate changes rarely, but a campaign can start or end at any time
    staleTime: 60_000,
  });
}

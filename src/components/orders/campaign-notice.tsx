"use client";

import { Sparkles } from "lucide-react";

import { useEarnRate } from "@/components/orders/use-earn-rate";
import { formatMultiplier } from "@/lib/orders/earn-estimate";

/** One line in the cart and checkout summary while a campaign boosts points. Nothing otherwise. */
export function CampaignNotice() {
  const campaign = useEarnRate().data?.campaign;
  if (!campaign) return null;
  return (
    <p className="flex items-start gap-2 border-l-4 border-primary bg-white px-3 py-2.5 text-sm">
      <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <span className="min-w-0 break-words">
        Đang có <strong>{formatMultiplier(campaign.multiplierBps)} điểm</strong>: {campaign.name}
      </span>
    </p>
  );
}

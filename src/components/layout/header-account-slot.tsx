"use client";

import { LogOut, UserRound } from "lucide-react";
import Link from "next/link";

import { LevelUpNotice } from "@/components/account/level-up-notice";
import { TierBadge } from "@/components/account/tier-style";
import { SignInButton } from "@/components/auth/sign-in-button";
import { useAuth } from "@/components/auth/auth-provider";
import { useMember } from "@/components/auth/member-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { tierOf } from "@/lib/membership";

/**
 * SLOT: header account controls (OCT-385): the OctaP sign-in button, or the
 * account link and sign-out once a customer is signed in. The account link wears the customer's
 * tier badge (gold, silver, …) when their level is named after one.
 */
export function HeaderAccountSlot() {
  const { status, signOut, sessionExpired } = useAuth();
  const { me } = useMember();
  const level = me?.level ?? null;
  const tier = level ? tierOf(level.name) : "plain";

  if (status === "unconfigured") return null;
  if (status === "loading") return <Skeleton className="size-8" />;
  if (status === "signed-out") {
    return (
      <div className="flex items-center gap-2">
        {sessionExpired && (
          <span role="status" className="hidden text-xs text-amber-700 lg:inline">
            Phiên đã hết hạn, hãy đăng nhập lại
          </span>
        )}
        <SignInButton variant="icon" />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <LevelUpNotice />
      <Link
        href="/account"
        className="flex size-9 items-center justify-center transition-opacity hover:opacity-60"
        aria-label={level ? `Tài khoản, hạng ${level.name}` : "Tài khoản"}
        title={level?.name ?? "Tài khoản"}
      >
        {tier === "plain" ? (
          <UserRound className="size-[22px]" strokeWidth={1.6} aria-hidden />
        ) : (
          <TierBadge tier={tier} className="size-7 [&_svg]:size-4" />
        )}
      </Link>
      <Button variant="ghost" size="icon-sm" className="hidden size-9 rounded-none sm:flex" onClick={() => void signOut()} aria-label="Đăng xuất" title="Đăng xuất">
        <LogOut className="size-5" strokeWidth={1.6} aria-hidden />
      </Button>
    </div>
  );
}

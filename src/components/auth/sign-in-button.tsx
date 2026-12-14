"use client";

import { OctapAuthError } from "@octap/browser-sdk";
import { LogIn, UserRound } from "lucide-react";
import { useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";

function messageFor(error: unknown): string | null {
  if (error instanceof OctapAuthError) {
    if (error.code === "sign-in-canceled") return null;
    if (error.code === "popup-blocked") return "Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép pop-up rồi thử lại.";
    return error.message;
  }
  return error instanceof Error ? error.message : String(error);
}

/**
 * Opens OctaP's sign-in page in a popup (`@octap/browser-sdk` 0.2). One click signs the
 * customer in with Google and enrolls them in the store's organization. `signIn()` must
 * run inside the click handler, or the browser blocks the popup.
 */
/** `icon`: the header's person icon; the default is a labelled button. */
export function SignInButton({ size = "sm", variant = "button" }: { size?: "sm" | "default"; variant?: "button" | "icon" }) {
  const { auth } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    if (!auth) return;
    setError(null);
    setPending(true);
    try {
      await auth.signIn();
    } catch (e) {
      setError(messageFor(e));
    } finally {
      setPending(false);
    }
  }

  if (variant === "icon")
    return (
      <button
        type="button"
        onClick={() => void signIn()}
        disabled={!auth || pending}
        className="relative flex size-9 items-center justify-center transition-opacity hover:opacity-60 disabled:opacity-40"
        aria-label={pending ? "Đang đăng nhập…" : "Đăng nhập"}
        title={error ?? "Đăng nhập"}
      >
        <UserRound className="size-[22px]" strokeWidth={1.6} aria-hidden />
        {error && <span className="absolute top-1 right-1 size-2 rounded-full bg-primary" aria-hidden />}
      </button>
    );

  return (
    <div className="flex items-center gap-2">
      {error && (
        <span role="alert" className="max-w-56 truncate text-xs text-destructive" title={error}>
          {error}
        </span>
      )}
      <Button size={size} onClick={() => void signIn()} disabled={!auth || pending}>
        <LogIn aria-hidden />
        {pending ? "Đang đăng nhập…" : "Đăng nhập"}
      </Button>
    </div>
  );
}

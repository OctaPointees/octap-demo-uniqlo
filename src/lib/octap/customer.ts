import "server-only";

import { createHash } from "node:crypto";

import { OctaApiError } from "@octap/sdk";

import { NotConfiguredError } from "@/lib/env";
import { recordCompletedOp } from "@/lib/octap/ops";
import { getOctapClient } from "@/lib/octap/server";

export interface VerifiedMember {
  memberId: string;
  endUserId: string | null;
  suiAddress: string;
}

/** A refusal `requireMember` maps to an HTTP response. */
export class MemberAuthError extends Error {
  constructor(
    readonly status: 401 | 403,
    readonly code: "missing_token" | "invalid_token" | "not_enrolled" | "inactive_member",
    message: string,
  ) {
    super(message);
    this.name = "MemberAuthError";
  }
}

function bearerToken(req: Request): string | null {
  const header = req.headers.get("authorization");
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  return scheme?.toLowerCase() === "bearer" && token ? token.trim() : null;
}

type Verified = Awaited<ReturnType<ReturnType<typeof getOctapClient>["verifyCustomer"]>>;

/** How long one token's check is reused: short, and never past the token's own expiry. */
const VERIFY_REUSE_MS = 60_000;
const VERIFY_CACHE_MAX = 500;
const verifyCache = new Map<string, { until: number; result: Promise<Verified> }>();

/** The token's `exp` in ms, read without checking the signature: only to bound the reuse. */
function tokenExpiry(idToken: string): number | null {
  try {
    const payload = JSON.parse(Buffer.from(idToken.split(".")[1] ?? "", "base64url").toString("utf8")) as {
      exp?: unknown;
    };
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

/**
 * `verifyCustomer` once per token per minute. The order page asks for the order, the points and
 * the vouchers at once: they share one check instead of three round trips to OctaP. A refusal is
 * not kept, so the next request asks OctaP again.
 */
async function verifyOnce(idToken: string, key: string): Promise<{ verified: Verified; fresh: boolean }> {
  const now = Date.now();
  const hit = verifyCache.get(key);
  if (hit && hit.until > now) return { verified: await hit.result, fresh: false };

  const result = getOctapClient().verifyCustomer(idToken);
  const expiry = tokenExpiry(idToken);
  if (expiry !== null && expiry > now) {
    if (verifyCache.size >= VERIFY_CACHE_MAX) {
      for (const [k, v] of verifyCache) if (v.until <= now) verifyCache.delete(k);
      if (verifyCache.size >= VERIFY_CACHE_MAX) verifyCache.clear();
    }
    verifyCache.set(key, { until: Math.min(now + VERIFY_REUSE_MS, expiry), result });
    result.catch(() => verifyCache.delete(key));
  }
  return { verified: await result, fresh: true };
}

/**
 * Checks the customer behind a request with `verifyCustomer(idToken)`. The browser
 * sends the id_token from `@octap/browser-sdk` as `Authorization: Bearer <token>`.
 * A member ID sent by the browser is never trusted.
 *
 * - no token, a token Core refuses, or no memberId → MemberAuthError 401
 * - an enrolled member that is not active → MemberAuthError 403
 *
 * One token's answer is reused for up to a minute ({@link verifyOnce}). Successful checks are
 * logged to `octap_ops` (kind `verify_customer`) when OctaP is asked, so the Inspector shows them
 * without one row per request.
 */
export async function requireMember(req: Request): Promise<VerifiedMember> {
  const idToken = bearerToken(req);
  if (!idToken) throw new MemberAuthError(401, "missing_token", "Sign in to continue.");
  const tokenHash = createHash("sha256").update(idToken).digest("hex");

  let verified: Verified;
  let fresh: boolean;
  try {
    ({ verified, fresh } = await verifyOnce(idToken, tokenHash));
  } catch (error) {
    if (error instanceof OctaApiError && (error.statusCode === 400 || error.statusCode === 401)) {
      throw new MemberAuthError(401, "invalid_token", "Session expired, sign in again.");
    }
    throw error;
  }

  if (!verified.memberId) {
    throw new MemberAuthError(401, "not_enrolled", "This account is not a member of the store yet. Sign in again.");
  }

  if (fresh) {
    await recordCompletedOp(
      "verify_customer",
      `verify:${verified.memberId}:${tokenHash.slice(0, 16)}`,
      { idToken: "[redacted]" },
      verified,
      { memberId: verified.memberId },
    );
  }

  if (!verified.active) {
    throw new MemberAuthError(403, "inactive_member", "This membership is not active.");
  }
  return { memberId: verified.memberId, endUserId: verified.endUserId, suiAddress: verified.suiAddress };
}

/**
 * Maps errors from a customer route to a JSON response: MemberAuthError → 401/403,
 * NotConfiguredError → 503, an OctaP API error → 502, anything else → 500.
 */
export function customerErrorResponse(error: unknown): Response {
  if (error instanceof MemberAuthError) {
    return Response.json({ error: error.code, message: error.message }, { status: error.status });
  }
  if (error instanceof NotConfiguredError) {
    return Response.json({ error: "not_configured", message: error.message }, { status: 503 });
  }
  if (error instanceof OctaApiError) {
    console.error("OctaP API error", error.statusCode, error.message);
    return Response.json(
      { error: "octap_error", message: `OctaP answered ${error.statusCode}.`, status: error.statusCode },
      { status: 502 },
    );
  }
  console.error(error);
  return Response.json({ error: "internal", message: "Something went wrong." }, { status: 500 });
}

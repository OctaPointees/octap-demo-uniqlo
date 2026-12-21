import { requireMember } from "@/lib/octap/customer";
import { noStore, voucherErrorResponse } from "@/lib/orders/http";
import {
  cancelOctapPending,
  getOctapPending,
} from "@/lib/orders/octap-pending";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** What an earlier Pay left waiting for the customer's confirmation in OctaP (`pending: null` if nothing). */
export async function GET(
  req: Request,
  ctx: RouteContext<"/api/orders/[id]/octap-pending">,
) {
  try {
    const member = await requireMember(req);
    const { id } = await ctx.params;
    return Response.json(
      { pending: await getOctapPending(id, member.memberId) },
      { headers: noStore },
    );
  } catch (error) {
    return voucherErrorResponse(error);
  }
}

/** Cancels it: the held points and vouchers are free again at once. */
export async function DELETE(
  req: Request,
  ctx: RouteContext<"/api/orders/[id]/octap-pending">,
) {
  try {
    const member = await requireMember(req);
    const { id } = await ctx.params;
    return Response.json(
      { pending: await cancelOctapPending(id, member.memberId) },
      { headers: noStore },
    );
  } catch (error) {
    return voucherErrorResponse(error);
  }
}

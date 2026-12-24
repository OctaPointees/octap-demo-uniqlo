import { requireMember } from "@/lib/octap/customer";
import { cancelOrder } from "@/lib/orders/cancel";
import { noStore, voucherErrorResponse } from "@/lib/orders/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Cancels the customer's unpaid order and answers with the order as it is now. */
export async function POST(req: Request, ctx: RouteContext<"/api/orders/[id]/cancel">) {
  try {
    const { memberId } = await requireMember(req);
    const { id } = await ctx.params;
    return Response.json(await cancelOrder(id, memberId), { headers: noStore });
  } catch (error) {
    return voucherErrorResponse(error);
  }
}

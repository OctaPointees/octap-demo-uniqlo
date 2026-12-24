import { getOctapServerEnv } from "@/lib/env";
import { customerErrorResponse } from "@/lib/octap/customer";
import { getOctapClient } from "@/lib/octap/server";
import { pickAutoApplied, type EarnRate } from "@/lib/orders/earn-estimate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The program's earn rate, and the campaign that boosts an order paid now: the one the store names on
 * its earns (`OCTAP_CAMPAIGN_ID`) while it is live or, when the store names none, the one OctaP applies
 * on its own. Public, like the rules published on chain: the cart and checkout announce the campaign,
 * and the order page estimates an order's points.
 */
export async function GET() {
  try {
    const client = getOctapClient();
    const campaignId = getOctapServerEnv()?.campaignId;
    const [program, campaign] = await Promise.all([
      client.getProgram(),
      // a campaign that can't be read only loses the boost from the estimate
      (campaignId ? client.getCampaign(campaignId) : client.listCampaigns({ live: true }).then(pickAutoApplied)).catch(
        () => null,
      ),
    ]);
    const body: EarnRate = {
      earnBps: program.earnBps,
      pointValueVnd: program.pointValueVnd,
      campaign:
        campaign?.earnBoostLive && campaign.multiplierBps
          ? { name: campaign.name, multiplierBps: campaign.multiplierBps }
          : null,
    };
    return Response.json(body, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    return customerErrorResponse(error);
  }
}

import { formatBoost } from "@/lib/membership";

/** A membership level as OctaP's `membership.level.changed` webhook carries it. */
export interface LevelRef {
  id: string;
  name: string;
  /** `10000` is 1x: no extra points. */
  multiplierBps: number;
}

export interface LevelChange {
  memberId: string;
  from: LevelRef | null;
  to: LevelRef;
}

function str(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function levelRef(value: unknown): LevelRef | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const id = str(v.id);
  const name = str(v.name);
  if (!id || !name) return null;
  return { id, name, multiplierBps: typeof v.multiplierBps === "number" ? v.multiplierBps : 10_000 };
}

/**
 * The move up a `membership.level.changed` event reports, or null for anything the store doesn't
 * email about: another event type, a move down, a level removed (`to` is null).
 */
export function levelUpOf(type: string, data: unknown): LevelChange | null {
  if (type !== "membership.level.changed" || !data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  const memberId = str(d.organizationEndUserId);
  const to = levelRef(d.to);
  if (d.direction !== "UP" || !memberId || !to) return null;
  return { memberId, from: levelRef(d.from), to };
}

const STORE_NAME = "Thread & Co.";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export interface LevelUpEmail {
  subject: string;
  text: string;
  html: string;
}

/** The congratulations email for a customer who moved up a level. */
export function levelUpEmail(
  change: Pick<LevelChange, "from" | "to">,
  { customerName, storeUrl }: { customerName: string | null; storeUrl: string | null },
): LevelUpEmail {
  const greeting = customerName ? `Chào ${customerName.split(" ").at(-1)},` : "Chào bạn,";
  const boost = formatBoost(change.to.multiplierBps);
  const moved = change.from
    ? `Bạn đã lên hạng từ ${change.from.name} lên ${change.to.name}.`
    : `Bạn đã đạt hạng ${change.to.name}, hạng thành viên đầu tiên của bạn.`;
  const perk = boost
    ? `Từ giờ, mỗi đơn hàng bạn được ${boost}.`
    : "Cảm ơn bạn đã mua sắm cùng chúng tôi.";
  const link = storeUrl ? `${storeUrl}/account` : null;

  const text = [
    greeting,
    "",
    `${moved} ${perk}`,
    ...(link ? ["", `Xem hạng và điểm của bạn: ${link}`] : []),
    "",
    `${STORE_NAME}`,
  ].join("\n");

  const html = `<!doctype html>
<html><body style="margin:0;padding:24px;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;color:#000000">
<table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#ffffff;border-top:6px solid #ff0000;padding:32px">
<tr><td>
<p style="margin:0 0 8px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#767676">Thành viên ${escapeHtml(STORE_NAME)}</p>
<h1 style="margin:0 0 16px;font-size:24px">Chào mừng bạn đến hạng ${escapeHtml(change.to.name)}</h1>
<p style="margin:0 0 12px;font-size:15px;line-height:1.5">${escapeHtml(greeting)}</p>
<p style="margin:0 0 12px;font-size:15px;line-height:1.5">${escapeHtml(moved)} ${escapeHtml(perk)}</p>
${link ? `<p style="margin:24px 0 0"><a href="${escapeHtml(link)}" style="display:inline-block;background:#ff0000;color:#ffffff;text-decoration:none;padding:14px 24px;font-size:14px;font-weight:bold;text-transform:uppercase">Xem hạng của bạn</a></p>` : ""}
</td></tr>
</table>
</body></html>`;

  return { subject: `Bạn đã lên hạng ${change.to.name} tại ${STORE_NAME}`, text, html };
}

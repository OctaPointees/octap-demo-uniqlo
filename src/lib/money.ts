const vnd = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

/** Formats VND minor units (đồng), as "1.275.000 VND". VND has no decimals, so minor = major. */
export function formatVnd(minor: number | bigint): string {
  return `${vnd.format(typeof minor === "bigint" ? Number(minor) : minor)} VND`;
}

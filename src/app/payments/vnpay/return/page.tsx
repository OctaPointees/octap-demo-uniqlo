import { CheckCircle2, CircleAlert, CircleX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { getVnpayEnv } from "@/lib/env";
import { formatVnd } from "@/lib/money";
import { readResult, verifySignature, vnpParams } from "@/lib/payments/vnpay-sign";

export const metadata: Metadata = { title: "Kết quả thanh toán | Thread & Co." };
export const dynamic = "force-dynamic";

type View = { tone: "ok" | "failed" | "unknown"; title: string; body: string };

/**
 * Where VNPay sends the customer back. It only shows the result: the order is paid and
 * earns on VNPay's IPN, never here, since anyone can open this URL.
 */
export default async function VnpayReturnPage({ searchParams }: PageProps<"/payments/vnpay/return">) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") query.set(key, value);
  }

  const env = getVnpayEnv();
  const params = vnpParams(query);
  const valid = env !== null && verifySignature(params, env.hashSecret);
  const result = readResult(params);

  let view: View;
  if (!valid) {
    view = {
      tone: "unknown",
      title: "Không kiểm tra được kết quả thanh toán",
      body: "Trang đơn hàng hiển thị đúng những gì cửa hàng nhận được từ VNPay.",
    };
  } else if (result.success) {
    view = {
      tone: "ok",
      title: "Đã nhận thanh toán",
      body: "Đơn hàng được xác nhận khi VNPay báo cho cửa hàng, và điểm được cộng lúc đó. Thường chỉ mất vài giây.",
    };
  } else if (result.responseCode === "24") {
    view = { tone: "failed", title: "Đã huỷ thanh toán", body: "Bạn đã huỷ ở VNPay nên không bị trừ tiền và không có điểm được cộng." };
  } else {
    view = {
      tone: "failed",
      title: "Thanh toán không thành công",
      body: `VNPay trả về mã ${result.responseCode ?? "không rõ"}. Bạn không bị trừ tiền và không có điểm được cộng.`,
    };
  }

  const Icon = view.tone === "ok" ? CheckCircle2 : view.tone === "failed" ? CircleX : CircleAlert;
  const iconClass =
    view.tone === "ok"
      ? "text-emerald-600 dark:text-emerald-400"
      : view.tone === "failed"
        ? "text-destructive"
        : "text-muted-foreground";

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-12">
      <Card>
        <CardHeader>
          <Icon className={`size-8 ${iconClass}`} aria-hidden />
          <CardTitle className="mt-2 text-xl">{view.title}</CardTitle>
          <CardDescription>{view.body}</CardDescription>
        </CardHeader>
        {valid && result.amountMinor !== null && (
          <CardContent className="text-sm text-muted-foreground">
            Số tiền <span className="font-medium text-foreground tabular-nums">{formatVnd(result.amountMinor)}</span>
            {result.transactionNo && result.transactionNo !== "0" && (
              <>
                {" "}
                · Mã VNPay <code className="font-mono">{result.transactionNo}</code>
              </>
            )}
          </CardContent>
        )}
        <CardFooter>
          {result.orderId ? (
            <Button asChild>
              <Link href={`/orders/${result.orderId}`}>Xem đơn hàng</Link>
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link href="/">Về cửa hàng</Link>
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

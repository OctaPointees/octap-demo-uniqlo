import { SessionExpiredNotice } from "@/components/auth/session-expired-notice";
import { OrdersView } from "@/components/orders/orders-view";

export const metadata = { title: "Đơn hàng | Thread & Co." };

/** The customer's order history. It is read in the browser: the API needs the customer's OctaP token. */
export default function OrdersPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-8 sm:px-5">
      <SessionExpiredNotice />
      <h1 className="font-heading text-[40px] leading-none font-bold uppercase">Đơn hàng của tôi</h1>
      <OrdersView />
    </div>
  );
}

import { SessionExpiredNotice } from "@/components/auth/session-expired-notice";
import { ConfigNotice } from "@/components/config-notice";
import { MyVouchers } from "@/components/rewards/my-vouchers";
import { RewardsCatalog } from "@/components/rewards/rewards-catalog";
import { missingServerEnv } from "@/lib/env";

export const metadata = { title: "Ưu đãi | Thread & Co." };
export const dynamic = "force-dynamic";

export default function RewardsPage() {
  const missing = missingServerEnv();

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pt-8 sm:px-5 flex flex-col gap-8">
      <SessionExpiredNotice />
      <section className="flex flex-col gap-2">
        <h1 className="font-heading text-[40px] leading-none font-bold uppercase">Ưu đãi thành viên</h1>
        <p className="max-w-2xl text-[#4a4a4a]">
          Đổi điểm lấy voucher. Điểm chỉ bị trừ khi bạn ký xác nhận trên thiết bị của mình, và mỗi voucher dùng được một lần.
        </p>
      </section>

      {missing.length > 0 ? (
        <ConfigNotice missing={missing} />
      ) : (
        <RewardsCatalog />
      )}

      <div className="h-4"></div>

      <MyVouchers />
    </div>
  );
}

import { AccountView } from "@/components/account/account-view";
import { SessionExpiredNotice } from "@/components/auth/session-expired-notice";

export const metadata = { title: "Tài khoản | Thread & Co." };

export default function AccountPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 pt-8 sm:px-5 flex flex-col gap-6">
      <SessionExpiredNotice />
      <AccountView />
    </div>
  );
}

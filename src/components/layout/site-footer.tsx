import Link from "next/link";

const COLUMNS = [
  {
    title: "Về Thread & Co.",
    links: [
      { href: "/", label: "Trang chủ" },
      { href: "/products", label: "Tất cả sản phẩm" },
      { href: "/rewards", label: "Ưu đãi & voucher" },
    ],
  },
  {
    title: "Hỗ trợ",
    links: [
      { href: "/orders", label: "Đơn hàng của tôi" },
      { href: "/rewards", label: "Cách tích điểm" },
      { href: "/products", label: "Hướng dẫn chọn size" },
    ],
  },
  {
    title: "Tài khoản",
    links: [
      { href: "/account", label: "Thành viên & hạng" },
      { href: "/favorites", label: "Danh sách yêu thích" },
      { href: "/cart", label: "Giỏ hàng" },
    ],
  },
  {
    title: "Mua sắm",
    links: [
      { href: "/products?gender=women", label: "Nữ" },
      { href: "/products?gender=men", label: "Nam" },
      { href: "/search", label: "Tìm kiếm" },
    ],
  },
] as const;

/** Four columns of links, then the legal line. */
export function SiteFooter() {
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto grid w-full max-w-[1100px] grid-cols-2 gap-8 px-5 py-12 md:grid-cols-4">
        {COLUMNS.map((column) => (
          <div key={column.title} className="flex flex-col gap-3">
            <h2 className="font-heading text-sm font-bold tracking-[0.08em] uppercase">{column.title}</h2>
            <ul className="flex flex-col gap-2.5 text-sm text-[#4a4a4a]">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-2 border-t px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        <span>
          <Link href="/terms" className="hover:underline">
            Điều khoản sử dụng
          </Link>
          {" · "}
          <Link href="/privacy" className="hover:underline">
            Chính sách bảo mật
          </Link>
          {" · "}
          <Link href="/cookies" className="hover:underline">
            Cookie
          </Link>
        </span>
        <span>© Thread &amp; Co. Cửa hàng mô phỏng, tích điểm bằng OctaP.</span>
      </div>
    </footer>
  );
}

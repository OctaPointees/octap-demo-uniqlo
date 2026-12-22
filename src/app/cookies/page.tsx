import { LegalLink, LegalPage, type LegalSection } from "@/components/legal/legal-page";

export const metadata = {
  title: "Cookie và lưu trữ trình duyệt | Thread & Co.",
};

const UPDATED_ON = "22/12/2026";

interface StoredItem {
  name: string;
  /** The name is a description, not the key itself (the SDK picks the key). */
  described?: boolean;
  where: "localStorage" | "sessionStorage";
  purpose: string;
  kept: string;
}

/**
 * Everything the store itself keeps in the browser. Keep this list in step with the code: the cart
 * (`cart-store.ts`), favorites (`favorites-store.ts`), the level-up notice (`level-up-notice.tsx`),
 * the inspector flag (`use-inspector-enabled.ts`) and OctaP's sign-in session (`auth-provider.tsx`).
 */
const STORED: StoredItem[] = [
  {
    name: "thread-co:cart:v2",
    where: "localStorage",
    purpose: "Giỏ hàng: sản phẩm, kích cỡ, màu sắc và số lượng bạn đã thêm.",
    kept: "Đến khi bạn đặt hàng, xóa sản phẩm khỏi giỏ hoặc xóa dữ liệu trình duyệt.",
  },
  {
    name: "thread-co:favorites:v1",
    where: "localStorage",
    purpose: "Danh sách sản phẩm bạn đã bấm yêu thích.",
    kept: "Đến khi bạn bỏ yêu thích hoặc xóa dữ liệu trình duyệt.",
  },
  {
    name: "octap-demo:seen-level:<mã thành viên>",
    where: "localStorage",
    purpose: "Ghi nhớ hạng thành viên bạn đã thấy, để thông báo lên hạng chỉ hiện một lần.",
    kept: "Đến khi bạn xóa dữ liệu trình duyệt.",
  },
  {
    name: "Phiên đăng nhập OctaP",
    described: true,
    where: "sessionStorage",
    purpose: "Giữ bạn đăng nhập trong lúc mua sắm, để website biết bạn là thành viên nào.",
    kept: "Đến khi bạn đăng xuất hoặc đóng thẻ trình duyệt.",
  },
  {
    name: "octap-demo:inspector",
    where: "sessionStorage",
    purpose: "Bật bảng trình diễn kỹ thuật của bản demo, chỉ khi trang được mở với ?inspector=1.",
    kept: "Đến khi bạn đóng thẻ trình duyệt hoặc mở trang với ?inspector=0.",
  },
];

function StoredTable() {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b">
            <th className="py-2 pr-4 font-bold">Tên</th>
            <th className="py-2 pr-4 font-bold">Nơi lưu</th>
            <th className="py-2 pr-4 font-bold">Dùng để</th>
            <th className="py-2 font-bold">Thời gian giữ</th>
          </tr>
        </thead>
        <tbody className="text-[#333]">
          {STORED.map((item) => (
            <tr key={item.name} className="border-b align-top">
              <td className={item.described ? "py-2 pr-4" : "py-2 pr-4 font-mono text-xs break-all"}>{item.name}</td>
              <td className="py-2 pr-4 font-mono text-xs">{item.where}</td>
              <td className="py-2 pr-4">{item.purpose}</td>
              <td className="py-2">{item.kept}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SECTIONS: LegalSection[] = [
  {
    id: "tom-tat",
    title: "Tóm tắt",
    items: [
      "Website của Thread & Co. không dùng cookie quảng cáo, không dùng cookie theo dõi và không gắn công cụ phân tích của bên thứ ba.",
      "Website chỉ lưu trong trình duyệt những gì cần để cửa hàng hoạt động: giỏ hàng, danh sách yêu thích và phiên đăng nhập.",
      "Những dữ liệu này nằm trên thiết bị của bạn. Danh sách yêu thích không bao giờ được gửi lên máy chủ của chúng tôi; giỏ hàng chỉ được gửi khi bạn đặt hàng.",
    ],
  },
  {
    id: "cookie-la-gi",
    title: "Cookie và lưu trữ trình duyệt là gì",
    paragraphs: [
      "Cookie là tệp nhỏ mà website lưu trong trình duyệt của bạn. Ngoài cookie, trình duyệt còn có bộ nhớ cục bộ (localStorage), giữ dữ liệu cho đến khi bạn xóa, và bộ nhớ phiên (sessionStorage), tự xóa khi bạn đóng thẻ. Website của chúng tôi dùng hai loại bộ nhớ này, không đặt cookie riêng.",
    ],
  },
  {
    id: "danh-sach",
    title: "Những gì website lưu",
    paragraphs: [
      "Tất cả các mục dưới đây đều cần thiết để website hoạt động, nên không cần bạn đồng ý riêng. Nếu bạn xóa chúng, website vẫn dùng được, nhưng giỏ hàng và danh sách yêu thích sẽ trống và bạn cần đăng nhập lại.",
    ],
    extra: <StoredTable />,
  },
  {
    id: "ben-thu-ba",
    title: "Trang của bên thứ ba",
    paragraphs: [
      "Khi bạn đăng nhập, cửa sổ đăng nhập của OctaP và Google mở ra; khi bạn thanh toán, bạn được chuyển đến trang của VNPay. Các trang đó có thể đặt cookie riêng theo chính sách của từng bên. Chúng tôi không đọc được và không kiểm soát các cookie này.",
    ],
  },
  {
    id: "quan-ly",
    title: "Cách xóa dữ liệu đã lưu",
    items: [
      "Đăng xuất hoặc đóng thẻ trình duyệt để kết thúc phiên đăng nhập.",
      "Xóa sản phẩm khỏi giỏ hàng hoặc bỏ yêu thích ngay trên website.",
      "Xóa toàn bộ dữ liệu của website trong phần cài đặt quyền riêng tư của trình duyệt (thường gọi là “Xóa dữ liệu duyệt web” hoặc “Dữ liệu trang web”).",
    ],
  },
  {
    id: "lien-he",
    title: "Liên hệ",
    paragraphs: [
      <>
        Nếu có câu hỏi, vui lòng email hotro@threadco.example. Cách chúng tôi xử lý thông tin cá nhân được trình bày tại{" "}
        <LegalLink href="/privacy">Chính sách bảo mật</LegalLink>.
      </>,
    ],
  },
];

export default function CookiesPage() {
  return <LegalPage href="/cookies" title="Cookie và lưu trữ trình duyệt" updatedOn={UPDATED_ON} sections={SECTIONS} />;
}

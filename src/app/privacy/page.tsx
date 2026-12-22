import { LegalLink, LegalPage, type LegalSection } from "@/components/legal/legal-page";

export const metadata = { title: "Chính sách bảo mật | Thread & Co." };

const UPDATED_ON = "22/12/2026";

/**
 * The store's privacy policy: what it collects, why, who it shares it with, and the customer's
 * rights. Written from what the store actually keeps (orders, emails, OctaP's member profile).
 */
const SECTIONS: LegalSection[] = [
  {
    id: "pham-vi",
    title: "Phạm vi áp dụng",
    paragraphs: [
      "Chính sách này giải thích cách Thread & Co. (sau đây gọi là “chúng tôi”) thu thập, sử dụng, chia sẻ và bảo vệ thông tin cá nhân của bạn khi bạn dùng website, đăng nhập, đặt hàng và tham gia chương trình thành viên. Chúng tôi xử lý thông tin cá nhân theo quy định của pháp luật Việt Nam về bảo vệ dữ liệu cá nhân.",
      "Đây là cửa hàng mô phỏng phục vụ trình diễn chương trình khách hàng thân thiết. Dù vậy, thông tin bạn nhập vẫn được lưu và xử lý như mô tả dưới đây, nên vui lòng không nhập thông tin bạn không muốn chia sẻ.",
    ],
  },
  {
    id: "thu-thap",
    title: "Thông tin chúng tôi thu thập",
    items: [
      "Khi bạn đăng nhập qua OctaP bằng tài khoản Google: địa chỉ email và tên tài khoản Google của bạn.",
      "Khi bạn trở thành thành viên: họ tên và số điện thoại (được xác minh bằng mã gửi đến số đó). Ngày sinh, giới tính và địa chỉ nếu bạn chọn cung cấp.",
      "Khi bạn đặt hàng: tên, số điện thoại và địa chỉ người nhận; sản phẩm, kích cỡ, màu sắc và số lượng; số tiền, phí giao hàng, điểm và voucher đã dùng; mã giao dịch thanh toán.",
      "Khi bạn tham gia chương trình thành viên: điểm đã tích và đã dùng, voucher đã đổi, hạng thành viên, và các email chúng tôi đã gửi cho bạn.",
      <>
        Trong trình duyệt của bạn: giỏ hàng, danh sách yêu thích và phiên đăng nhập. Xem chi tiết tại{" "}
        <LegalLink href="/cookies">Cookie và lưu trữ trình duyệt</LegalLink>.
      </>,
    ],
    extra: (
      <p className="mt-3 leading-relaxed text-[#333]">
        Chúng tôi không nhận và không lưu mật khẩu Google, số thẻ hay số tài khoản ngân hàng của bạn. Mật khẩu chỉ nhập
        trên trang của Google, thông tin thẻ chỉ nhập trên trang của VNPay.
      </p>
    ),
  },
  {
    id: "muc-dich",
    title: "Mục đích sử dụng",
    items: [
      "Xử lý, giao và chăm sóc đơn hàng của bạn, kể cả đổi trả và hoàn tiền.",
      "Vận hành chương trình thành viên: tích điểm, dùng điểm, đổi và dùng voucher, xét hạng.",
      "Gửi email liên quan đến tài khoản thành viên của bạn, chẳng hạn email chúc mừng khi bạn lên hạng.",
      "Trả lời câu hỏi và yêu cầu hỗ trợ của bạn.",
      "Phát hiện và ngăn chặn gian lận, lạm dụng ưu đãi, và bảo vệ an toàn của website.",
      "Thực hiện nghĩa vụ theo quy định của pháp luật, chẳng hạn lưu chứng từ kế toán.",
    ],
    extra: (
      <p className="mt-3 leading-relaxed text-[#333]">
        Chúng tôi không dùng thông tin của bạn để quảng cáo nhắm mục tiêu và không bán thông tin của bạn cho bất kỳ ai.
      </p>
    ),
  },
  {
    id: "chia-se",
    title: "Chia sẻ thông tin",
    paragraphs: ["Chúng tôi chỉ chia sẻ thông tin cần thiết với các bên sau, để thực hiện dịch vụ cho bạn:"],
    items: [
      "OctaP: cung cấp đăng nhập, chương trình tích điểm, voucher và hạng thành viên. OctaP lưu hồ sơ thành viên của bạn (họ tên, số điện thoại, email và các thông tin tùy chọn) và lịch sử điểm.",
      "Google: xác thực đăng nhập, và gửi email của cửa hàng qua dịch vụ Gmail.",
      "VNPay: xử lý thanh toán. VNPay nhận số tiền và mã đơn hàng; thông tin thẻ do bạn nhập trực tiếp trên trang của VNPay.",
      "Đơn vị giao hàng: nhận tên, số điện thoại và địa chỉ người nhận để giao hàng.",
      "Nhà cung cấp hạ tầng: lưu trữ cơ sở dữ liệu và vận hành máy chủ cho website, chỉ xử lý thông tin theo yêu cầu của chúng tôi.",
      "Cơ quan nhà nước có thẩm quyền, khi pháp luật yêu cầu.",
    ],
  },
  {
    id: "blockchain",
    title: "Điểm thưởng trên blockchain",
    paragraphs: [
      "OctaP ghi nhận điểm thưởng, voucher và hạng thành viên trên blockchain Sui, để không ai có thể tự ý sửa đổi, kể cả chúng tôi. Các bản ghi này gắn với mã thành viên của bạn, không chứa họ tên, số điện thoại hay email.",
      "Bản ghi trên blockchain là công khai và không thể sửa hay xóa. Khi bạn yêu cầu xóa thông tin cá nhân, chúng tôi và OctaP xóa các thông tin cho biết bạn là ai, nhưng các bản ghi điểm đã có trên blockchain vẫn còn.",
    ],
  },
  {
    id: "luu-tru",
    title: "Thời gian lưu trữ",
    items: [
      "Hồ sơ thành viên được lưu trong thời gian bạn còn là thành viên, hoặc đến khi bạn yêu cầu xóa.",
      "Đơn hàng và chứng từ thanh toán được lưu trong thời hạn pháp luật về kế toán và thuế yêu cầu.",
      "Giỏ hàng và danh sách yêu thích chỉ nằm trong trình duyệt của bạn và mất khi bạn xóa dữ liệu trình duyệt.",
    ],
  },
  {
    id: "bao-ve",
    title: "Bảo vệ thông tin",
    items: [
      "Mọi kết nối đến website được mã hóa bằng HTTPS.",
      "Khóa truy cập OctaP và cơ sở dữ liệu chỉ nằm trên máy chủ, không bao giờ được gửi xuống trình duyệt.",
      "Phiên đăng nhập chỉ giữ trong thẻ trình duyệt đang mở và kết thúc khi bạn đóng thẻ đó.",
      "Mỗi lần dùng điểm hay voucher đều cần bạn tự xác nhận trong hộp xác nhận của OctaP.",
      "Chỉ những người cần thông tin để làm việc mới được truy cập.",
    ],
  },
  {
    id: "quyen",
    title: "Quyền của bạn",
    paragraphs: ["Với thông tin cá nhân của mình, bạn có quyền:"],
    items: [
      "Được biết chúng tôi đang lưu những thông tin nào về bạn và dùng chúng vào việc gì.",
      "Yêu cầu chỉnh sửa thông tin không chính xác.",
      "Yêu cầu xóa thông tin, trừ những gì pháp luật buộc chúng tôi phải giữ và các bản ghi trên blockchain nêu ở mục trên.",
      "Rút lại sự đồng ý, hoặc phản đối việc xử lý thông tin cho một mục đích cụ thể. Khi đó, một số dịch vụ như chương trình thành viên có thể không còn dùng được.",
      "Khiếu nại với cơ quan có thẩm quyền nếu bạn cho rằng quyền của mình bị vi phạm.",
    ],
    extra: (
      <p className="mt-3 leading-relaxed text-[#333]">
        Để thực hiện các quyền này, hãy gửi email đến hotro@threadco.example. Chúng tôi trả lời trong thời hạn pháp luật
        quy định, và có thể đề nghị bạn xác minh danh tính trước khi xử lý yêu cầu.
      </p>
    ),
  },
  {
    id: "tre-em",
    title: "Trẻ em",
    paragraphs: [
      "Website không dành cho trẻ em dưới 16 tuổi. Nếu bạn dưới 16 tuổi, vui lòng chỉ đăng ký thành viên khi có sự đồng ý của cha mẹ hoặc người giám hộ.",
    ],
  },
  {
    id: "thay-doi",
    title: "Thay đổi chính sách",
    paragraphs: [
      "Chúng tôi có thể cập nhật chính sách này theo thời gian. Phiên bản mới có hiệu lực kể từ ngày đăng trên trang này, với ngày cập nhật ghi ở đầu trang.",
    ],
  },
  {
    id: "lien-he",
    title: "Liên hệ",
    paragraphs: [
      <>
        Nếu có câu hỏi về chính sách này hoặc về thông tin cá nhân của bạn, vui lòng email hotro@threadco.example. Xem
        thêm <LegalLink href="/terms">Điều khoản sử dụng</LegalLink>.
      </>,
    ],
  },
];

export default function PrivacyPage() {
  return <LegalPage href="/privacy" title="Chính sách bảo mật" updatedOn={UPDATED_ON} sections={SECTIONS} />;
}

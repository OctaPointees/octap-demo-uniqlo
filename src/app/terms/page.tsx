import Link from "next/link";

export const metadata = { title: "Điều khoản sử dụng | Thread & Co." };

const UPDATED_ON = "21/12/2026";

interface Section {
  id: string;
  title: string;
  paragraphs?: string[];
  items?: string[];
}

/**
 * The store's terms of use. OctaP asks every business for a terms-of-use page on the same domain as
 * its website, so the demo store keeps its own here. Plain text, no data: it renders on the server.
 */
const SECTIONS: Section[] = [
  {
    id: "gioi-thieu",
    title: "Giới thiệu và chấp nhận điều khoản",
    paragraphs: [
      "Website này do Thread & Co. (sau đây gọi là “chúng tôi”) vận hành để giới thiệu và bán sản phẩm thời trang trực tuyến. Khi truy cập, tạo tài khoản hoặc đặt hàng trên website, bạn đồng ý tuân thủ các điều khoản dưới đây. Nếu không đồng ý, vui lòng ngừng sử dụng website.",
      "Đây là cửa hàng mô phỏng phục vụ trình diễn chương trình khách hàng thân thiết. Thanh toán trên website là thanh toán thử, không trừ tiền thật và không phát sinh giao hàng thật.",
    ],
  },
  {
    id: "tai-khoan",
    title: "Tài khoản thành viên",
    items: [
      "Bạn đăng nhập bằng tài khoản Google thông qua OctaP, đơn vị cung cấp chương trình tích điểm của chúng tôi. Thread & Co. không nhận và không lưu mật khẩu của bạn.",
      "Ở lần đăng nhập đầu tiên, bạn cung cấp họ tên và xác minh số điện thoại để trở thành thành viên. Các thông tin bổ sung như ngày sinh, giới tính, địa chỉ là tùy chọn.",
      "Bạn chịu trách nhiệm giữ an toàn cho tài khoản Google và thiết bị của mình. Mọi giao dịch thực hiện từ tài khoản của bạn được xem là do bạn thực hiện.",
      "Chúng tôi có quyền tạm khóa tài khoản có dấu hiệu gian lận, lạm dụng ưu đãi hoặc vi phạm các điều khoản này.",
    ],
  },
  {
    id: "san-pham-gia",
    title: "Sản phẩm và giá bán",
    items: [
      "Giá niêm yết bằng Việt Nam đồng (₫) và đã bao gồm thuế giá trị gia tăng, chưa bao gồm phí giao hàng.",
      "Hình ảnh sản phẩm mang tính minh họa. Màu sắc thực tế có thể chênh lệch nhẹ do ánh sáng và màn hình hiển thị.",
      "Số lượng tồn kho, giá và chương trình khuyến mãi có thể thay đổi mà không cần báo trước. Giá áp dụng cho đơn hàng là giá tại thời điểm bạn đặt hàng.",
    ],
  },
  {
    id: "dat-hang",
    title: "Đặt hàng và thanh toán",
    items: [
      "Đơn hàng được ghi nhận khi bạn bấm “Đặt hàng và thanh toán” và hoàn tất thanh toán. Chúng tôi gửi xác nhận đơn hàng trong mục Đơn hàng của tôi.",
      "Chúng tôi có quyền từ chối hoặc hủy đơn hàng khi sản phẩm hết hàng, thông tin giao hàng không hợp lệ hoặc có dấu hiệu gian lận. Khoản đã thanh toán, nếu có, sẽ được hoàn lại theo mục Đổi trả và hoàn tiền.",
      "Tại bước thanh toán, bạn có thể dùng điểm thưởng hoặc voucher để giảm giá. Mỗi lần dùng điểm, bạn tự xác nhận trong hộp xác nhận của OctaP; chúng tôi không thể trừ điểm của bạn khi chưa có xác nhận đó.",
    ],
  },
  {
    id: "giao-hang",
    title: "Giao hàng",
    items: [
      "Phí giao hàng đồng giá 30.000 ₫ cho mỗi đơn hàng. Phí giao hàng không được tính điểm thưởng.",
      "Thời gian giao hàng dự kiến từ 2 đến 5 ngày làm việc tùy khu vực, kể từ khi đơn hàng được xác nhận.",
      "Vui lòng kiểm tra sản phẩm khi nhận hàng. Nếu sản phẩm bị lỗi hoặc sai so với đơn hàng, hãy liên hệ với chúng tôi trong vòng 48 giờ.",
    ],
  },
  {
    id: "doi-tra",
    title: "Đổi trả và hoàn tiền",
    items: [
      "Bạn được đổi hoặc trả sản phẩm trong vòng 30 ngày kể từ ngày nhận hàng, với điều kiện sản phẩm còn nguyên tem, nhãn, chưa qua sử dụng và chưa giặt.",
      "Không áp dụng đổi trả với đồ lót, tất và sản phẩm thuộc chương trình xả hàng, trừ khi sản phẩm bị lỗi do nhà sản xuất.",
      "Khi đơn hàng được hoàn tiền, số điểm đã tích từ đơn hàng đó sẽ bị thu hồi. Điểm và voucher đã dùng cho đơn hàng được hoàn lại theo chính sách hoàn voucher đang áp dụng.",
    ],
  },
  {
    id: "thanh-vien",
    title: "Chương trình thành viên và điểm thưởng",
    paragraphs: [
      "Chương trình khách hàng thân thiết của Thread & Co. được vận hành trên nền tảng OctaP. Điểm thưởng và hạng thành viên của bạn được ghi nhận trên blockchain, nên không ai có thể tự ý sửa đổi, kể cả chúng tôi.",
    ],
    items: [
      "Điểm được tích trên số tiền bạn thực trả cho sản phẩm, sau khi đã trừ điểm và voucher, không tính phí giao hàng. Tỷ lệ tích điểm và giá trị mỗi điểm được công bố tại trang Ưu đãi.",
      "Điểm ở trạng thái “đang chờ” cho đến khi được xác nhận, thường chỉ trong vài giây. Chỉ điểm đã xác nhận mới được dùng.",
      "Điểm có thời hạn sử dụng theo quy định của chương trình. Điểm không có giá trị quy đổi thành tiền mặt và không được chuyển nhượng.",
      "Hạng thành viên được xét theo tổng điểm đã tích. Thành viên ở hạng cao hơn được nhân thêm điểm cho mỗi lần mua.",
      "Voucher đổi bằng điểm có số lượng, thời hạn, điều kiện đơn hàng tối thiểu và giới hạn số lần đổi cho mỗi thành viên, được ghi rõ trên từng voucher.",
      "Nếu chương trình thay đổi theo hướng bất lợi cho thành viên, như giảm tỷ lệ tích điểm, giảm giá trị điểm hoặc rút ngắn thời hạn, thay đổi chỉ có hiệu lực sau thời gian báo trước. Điểm đã tích giữ nguyên thời hạn ban đầu.",
    ],
  },
  {
    id: "bao-mat",
    title: "Bảo mật thông tin",
    items: [
      "Chúng tôi thu thập họ tên, số điện thoại, địa chỉ giao hàng và lịch sử mua hàng để xử lý đơn hàng, chăm sóc khách hàng và vận hành chương trình thành viên.",
      "Thông tin của bạn không được bán hay chia sẻ cho bên thứ ba vì mục đích quảng cáo. Chúng tôi chỉ chia sẻ với đối tác cần thiết để thực hiện dịch vụ, gồm đơn vị thanh toán, đơn vị giao hàng và OctaP.",
      "Bạn có quyền yêu cầu xem, chỉnh sửa hoặc xóa thông tin cá nhân của mình bằng cách liên hệ với chúng tôi.",
    ],
  },
  {
    id: "so-huu-tri-tue",
    title: "Quyền sở hữu trí tuệ",
    paragraphs: [
      "Nội dung trên website, bao gồm văn bản, hình ảnh, logo và thiết kế, thuộc quyền sở hữu của Thread & Co. hoặc các bên cấp phép. Bạn không được sao chép, phân phối hay sử dụng cho mục đích thương mại khi chưa có sự đồng ý bằng văn bản của chúng tôi.",
    ],
  },
  {
    id: "hanh-vi-cam",
    title: "Hành vi bị nghiêm cấm",
    items: [
      "Sử dụng thông tin của người khác để đăng ký tài khoản hoặc đặt hàng.",
      "Tạo nhiều tài khoản, dùng công cụ tự động hoặc lợi dụng lỗi hệ thống để nhận điểm, voucher hoặc ưu đãi trái quy định.",
      "Can thiệp, tấn công hoặc làm gián đoạn hoạt động của website.",
    ],
  },
  {
    id: "trach-nhiem",
    title: "Giới hạn trách nhiệm",
    paragraphs: [
      "Chúng tôi nỗ lực để thông tin trên website chính xác và website hoạt động liên tục, nhưng không bảo đảm website không bao giờ gián đoạn hoặc có lỗi. Chúng tôi không chịu trách nhiệm với thiệt hại gián tiếp phát sinh từ việc sử dụng website, trong phạm vi pháp luật cho phép.",
    ],
  },
  {
    id: "thay-doi",
    title: "Thay đổi điều khoản",
    paragraphs: [
      "Chúng tôi có thể cập nhật các điều khoản này theo thời gian. Phiên bản mới có hiệu lực kể từ ngày đăng trên trang này. Việc bạn tiếp tục sử dụng website sau thời điểm đó đồng nghĩa với việc bạn chấp nhận các thay đổi.",
    ],
  },
  {
    id: "luat-ap-dung",
    title: "Luật áp dụng và giải quyết tranh chấp",
    paragraphs: [
      "Các điều khoản này được điều chỉnh bởi pháp luật Việt Nam. Mọi tranh chấp phát sinh trước hết được giải quyết bằng thương lượng. Nếu không thương lượng được, tranh chấp sẽ được đưa ra cơ quan có thẩm quyền theo quy định của pháp luật.",
    ],
  },
  {
    id: "lien-he",
    title: "Liên hệ",
    paragraphs: [
      "Nếu có câu hỏi về các điều khoản này hoặc về đơn hàng, vui lòng liên hệ bộ phận chăm sóc khách hàng của Thread & Co. qua mục Đơn hàng của tôi, hoặc email hotro@threadco.example.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pt-8 sm:px-8">
      <h1 className="font-heading text-[40px] leading-none font-bold uppercase">Điều khoản sử dụng</h1>
      <p className="mt-3 text-sm text-muted-foreground">Cập nhật lần cuối: {UPDATED_ON}</p>

      <nav aria-label="Mục lục" className="mt-8 border-y py-6">
        <h2 className="font-heading text-sm font-bold tracking-[0.08em] uppercase">Mục lục</h2>
        <ol className="mt-3 grid list-decimal gap-1.5 pl-5 text-sm text-[#4a4a4a] sm:grid-cols-2">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="hover:underline">
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="flex flex-col gap-10 py-10">
        {SECTIONS.map((section, index) => (
          <section key={section.id} id={section.id} className="scroll-mt-24">
            <h2 className="font-heading text-xl font-bold uppercase">
              {index + 1}. {section.title}
            </h2>
            {section.paragraphs?.map((text) => (
              <p key={text} className="mt-3 leading-relaxed text-[#333]">
                {text}
              </p>
            ))}
            {section.items && (
              <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 leading-relaxed text-[#333]">
                {section.items.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <p className="border-t pt-6 text-sm text-muted-foreground">
        Xem thêm:{" "}
        <Link href="/rewards" className="underline">
          Ưu đãi &amp; voucher
        </Link>{" "}
        ·{" "}
        <Link href="/orders" className="underline">
          Đơn hàng của tôi
        </Link>
      </p>
    </div>
  );
}

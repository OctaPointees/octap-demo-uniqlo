import { LegalLink, LegalPage, type LegalSection } from "@/components/legal/legal-page";

export const metadata = { title: "Điều khoản sử dụng | Thread & Co." };

const UPDATED_ON = "22/12/2026";

/**
 * The store's terms of use. OctaP asks every business for a terms-of-use page on the same domain as
 * its website, so the demo store keeps its own here.
 */
const SECTIONS: LegalSection[] = [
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
      "Phiên đăng nhập chỉ giữ trong thẻ trình duyệt đang mở và kết thúc khi bạn đóng thẻ đó.",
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
      "Thanh toán được thực hiện qua cổng VNPay ở môi trường thử nghiệm, hoặc bằng thanh toán mô phỏng. Bạn nhập thông tin thẻ trên trang của VNPay; Thread & Co. không nhận và không lưu số thẻ hay tài khoản ngân hàng của bạn.",
      "Sản phẩm trong đơn được giữ cho bạn trong lúc chờ thanh toán. Nếu sản phẩm đã hết hàng khi bạn bấm thanh toán, website báo cho bạn biết và bạn không bị trừ tiền.",
      "Chúng tôi có quyền từ chối hoặc hủy đơn hàng khi sản phẩm hết hàng, thông tin giao hàng không hợp lệ hoặc có dấu hiệu gian lận. Khoản đã thanh toán, nếu có, sẽ được hoàn lại theo mục Đổi trả và hoàn tiền.",
    ],
  },
  {
    id: "diem-voucher-khi-thanh-toan",
    title: "Dùng điểm và voucher khi thanh toán",
    items: [
      "Mỗi đơn hàng dùng được tối đa 3 voucher, mỗi loại voucher một cái. Voucher giảm theo số tiền được trừ trước, sau đó đến voucher giảm theo phần trăm, tính trên số tiền còn lại và trong mức giảm tối đa của voucher đó.",
      "Voucher và điểm chỉ giảm giá tiền hàng, không giảm phí giao hàng. Voucher được trừ trước, điểm được trừ sau.",
      "Khi bấm thanh toán, bạn xác nhận việc dùng điểm và voucher trong hộp xác nhận của OctaP. Chúng tôi không thể trừ điểm hay dùng voucher của bạn khi chưa có xác nhận đó.",
      "Nếu bạn đóng hộp xác nhận mà chưa xác nhận, đơn hàng hiển thị trạng thái đang chờ trong mục Đơn hàng của tôi. Bạn có thể bấm “Ký lại” để xác nhận tiếp, hoặc “Huỷ” để hủy đơn.",
      "Điểm đang được giữ cho một đơn hàng chưa hoàn tất không dùng được cho đơn hàng khác.",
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
      "Hạng thành viên được xét theo tổng điểm đã tích. Thành viên ở hạng cao hơn được nhân thêm điểm cho mỗi lần mua. Khi bạn lên hạng, chúng tôi gửi email chúc mừng đến địa chỉ email tài khoản Google của bạn.",
      "Voucher đổi bằng điểm có số lượng, thời hạn, điều kiện đơn hàng tối thiểu và giới hạn số lần đổi cho mỗi thành viên, được ghi rõ trên từng voucher.",
      "Nếu chương trình thay đổi theo hướng bất lợi cho thành viên, như giảm tỷ lệ tích điểm, giảm giá trị điểm hoặc rút ngắn thời hạn, thay đổi chỉ có hiệu lực sau thời gian báo trước. Điểm đã tích giữ nguyên thời hạn ban đầu.",
    ],
  },
  {
    id: "bao-mat",
    title: "Bảo mật thông tin",
    paragraphs: [
      <>
        Cách chúng tôi thu thập, sử dụng, chia sẻ và bảo vệ thông tin cá nhân của bạn, cùng các quyền của bạn với thông
        tin đó, được trình bày tại <LegalLink href="/privacy">Chính sách bảo mật</LegalLink>. Những gì website lưu trong
        trình duyệt của bạn được trình bày tại <LegalLink href="/cookies">Cookie và lưu trữ trình duyệt</LegalLink>.
      </>,
      "Thông tin của bạn không được bán hay chia sẻ cho bên thứ ba vì mục đích quảng cáo.",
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
  return <LegalPage href="/terms" title="Điều khoản sử dụng" updatedOn={UPDATED_ON} sections={SECTIONS} />;
}

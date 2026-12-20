# Chuẩn bị cửa hàng cho buổi bảo vệ

[English version](defense-setup.en.md)

Cửa hàng chạy trên máy tại `http://localhost:3002`. OctaP không gọi được vào localhost, nên lệnh `npm run demo:tunnel` tạo một địa chỉ công khai cho webhook. Địa chỉ đó chỉ nhận webhook, không mở trang nào của cửa hàng, nên ảnh và dữ liệu Uniqlo không lên internet.

Mọi lệnh chạy trong PowerShell, tại thư mục cửa hàng:

```powershell
cd D:\FPTU_Document\Fall25\octap-demo-uniqlo
```

Không gửi `.env.local` cho ai và không mở file này trên màn chiếu lâu hơn cần thiết.

## 1. Cài một lần

Cần có Node 24, Podman (hoặc Docker) và cloudflared.

```powershell
npm install
podman machine start
npx supabase start
```

Nếu chưa có `.env.local`:

```powershell
Copy-Item .env.example .env.local
npx supabase status -o env
notepad .env.local
```

Điền trong `.env.local`:

| Biến | Giá trị |
|---|---|
| `SUPABASE_URL` | `API_URL` từ lệnh trên |
| `SUPABASE_SERVICE_ROLE_KEY` | `SERVICE_ROLE_KEY` từ lệnh trên |
| `NEXT_PUBLIC_SHOW_INSPECTOR` | `true` (khung nhật ký bên phải) |
| `STORE_URL` | `http://localhost:3002` |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Tuỳ chọn, để gửi email lên hạng thật |

Để trống ba dòng OctaP, vì trên sân khấu mới dán:

```
NEXT_PUBLIC_OCTAP_ORG_ID=
OCTAP_API_KEY=
OCTAP_WEBHOOK_SECRET=
```

Nạp sản phẩm rồi build:

```powershell
npx supabase migration up
node --env-file=.env.local scripts/local/import-clone-catalog.mjs
npm run build
```

Chỉ build lại khi code thay đổi hoặc khi đổi `NEXT_PUBLIC_SHOW_INSPECTOR`.

## 2. Sáng hôm bảo vệ

1. Cắm sạc, tắt chế độ ngủ, kiểm tra mạng.
2. Bật database. Dữ liệu cũ vẫn giữ nguyên.

   ```powershell
   podman machine start
   npx supabase stop
   npx supabase start
   ```

3. Cửa sổ PowerShell thứ nhất, chạy cửa hàng:

   ```powershell
   npm run start -- -p 3002
   ```

4. Cửa sổ thứ hai, bật tunnel:

   ```powershell
   npm run demo:tunnel
   ```

   Nếu Cloudflare chưa trả địa chỉ, lệnh tự thử lại tối đa 6 lần. Chép dòng `https://….trycloudflare.com/api/octap/webhook` vào ghi chú. **Không đóng cửa sổ này.** Mỗi lần chạy lại, địa chỉ sẽ đổi.

5. Mở `http://localhost:3002`. Cửa hàng phải có ảnh sản phẩm và **chưa** có nút đăng nhập.
6. Mở sẵn `.env.local` bằng Notepad, các tab console, và hộp thư của chủ doanh nghiệp.
7. Cho phép pop-up cho `localhost:3002` trong trình duyệt.

## 3. Trên sân khấu (Script 3.2.1)

1. Tạo API key, dán vào `OCTAP_API_KEY=`.
2. Webhook → Thêm endpoint → dán địa chỉ đã chép ở mục 2 → Mọi sự kiện. Dán signing secret vào `OCTAP_WEBHOOK_SECRET=`.
3. Cài đặt → Nguồn đăng nhập → thêm `http://localhost:3002` → Thêm → **Lưu**.
4. Dán ID tổ chức vào `NEXT_PUBLIC_OCTAP_ORG_ID=`, rồi lưu file (Ctrl+S).
5. Ở cửa sổ cửa hàng: Ctrl+C, rồi `npm run start -- -p 3002`. Không cần build lại.
6. Tải lại trang: nút đăng nhập xuất hiện.
7. Console → Webhook → Gửi thử. Phải làm sau bước 5, vì cửa hàng cần có secret mới. Mỗi lần gửi thử cách nhau ít nhất 10 giây.

Khi mua hàng, ba đơn dưới đây khớp với kịch bản và còn đủ mọi size:

| Đơn | Sản phẩm | Giá | Kết quả |
|---|---|---|---|
| 1. Tích điểm, lên hạng | [DRY-EX Áo Hoodie Chống Tia UV](http://localhost:3002/products/m015) | 588.000 ₫ | 5.880 điểm, lên Gold |
| 2. Dùng điểm | [Quần Dài Xếp Ly Dáng Relax](http://localhost:3002/products/b016) | 588.000 ₫ | Bấm **Tối đa** (5.880 điểm), giảm 5.880 ₫ |
| 3. Dùng voucher | [Quần Jeans Baggy](http://localhost:3002/products/b015) | 784.000 ₫ | Giảm 30.000 ₫ |

Tập nhiều lần mà hết hàng thì chạy lại lệnh nạp sản phẩm ở mục 1 để đưa tồn kho về như cũ. Đơn hàng không bị xoá.

Lưu ý:

- Với luật 100.000 ₫ = 1.000 điểm, đơn đầu cần ít nhất **500.000 ₫ tiền hàng** (chưa tính phí giao) để lên Gold (5.000 điểm).
- Voucher ở WF-03 cần 3.000 điểm, lấy từ điểm của đơn 2. Chờ điểm đơn 2 được xác nhận rồi mới đổi voucher.
- Sau khi bấm Huỷ lúc dùng điểm, chọn lại **đúng số điểm cũ**. Điểm đang giữ có thể mất tới 30 phút mới về lại.

## 4. Làm lại giữa các lần tập

1. Xoá giá trị của ba dòng OctaP trong `.env.local`, rồi lưu.
2. Đóng tab cửa hàng để đăng xuất khách.
3. Khởi động lại cửa hàng (Ctrl+C, `npm run start -- -p 3002`).
4. Trong tổ chức cũ, tắt webhook cũ.
5. Tạo tổ chức mới cho lần tập sau.

Không cần gỡ `http://localhost:3002` khỏi tổ chức cũ: localhost dùng được cho nhiều tổ chức cùng lúc. Không chạy `npx supabase db reset`, vì lệnh đó xoá hết đơn hàng và sản phẩm.

## 5. Sửa nhanh

| Hiện tượng | Cách xử lý |
|---|---|
| Không có nút đăng nhập | Thiếu ID tổ chức, hoặc chưa lưu file, chưa khởi động lại |
| Cửa sổ đăng nhập báo 403 | Kiểm tra `http://localhost:3002` trong Nguồn đăng nhập: đúng `http`, không có `/` cuối, đã bấm Lưu |
| Cửa sổ đăng nhập không mở | Cho phép pop-up cho `localhost:3002` |
| Gửi thử báo 503 | Chưa dán `OCTAP_WEBHOOK_SECRET` hoặc chưa khởi động lại |
| Gửi thử báo 400 | Secret sai. Dán lại, lưu, khởi động lại |
| Gửi thử báo 502 | Cửa hàng chưa chạy ở cổng 3002 |
| Gửi thử không kết nối được | Tunnel đã tắt. Không sửa được địa chỉ của endpoint cũ, nên chạy lại `npm run demo:tunnel`, thêm endpoint mới với địa chỉ mới, dán secret mới, khởi động lại |
| Tunnel không lên | Đổi mạng (4G). Nếu vẫn lỗi, bỏ qua Gửi thử: đăng nhập, tích điểm và dùng điểm không đi qua tunnel |
| Không tải được sản phẩm | Làm lại bước 2 của mục 2 |
| Cổng 3002 đang bận | Đóng cửa sổ cửa hàng cũ. Không đổi sang cổng khác, vì Nguồn đăng nhập phải khớp cổng |

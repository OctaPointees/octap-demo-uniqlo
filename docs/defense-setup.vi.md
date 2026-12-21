# Chạy cửa hàng cho buổi bảo vệ

[English version](defense-setup.en.md)

Mọi lệnh chạy trong PowerShell, tại thư mục cửa hàng:

```powershell
cd D:\FPTU_Document\Fall25\octap-demo-uniqlo
```

## 1. Cài một lần

Cần Node 24, Podman và cloudflared.

```powershell
npm install
podman machine start
npx supabase start
Copy-Item .env.example .env.local
npx supabase status -o env
```

Mở `.env.local`, điền:

```
SUPABASE_URL=                  # API_URL ở lệnh trên
SUPABASE_SERVICE_ROLE_KEY=     # SERVICE_ROLE_KEY ở lệnh trên
NEXT_PUBLIC_SHOW_INSPECTOR=true
STORE_URL=http://localhost:3002
```

Ba dòng OctaP (`NEXT_PUBLIC_OCTAP_ORG_ID`, `OCTAP_API_KEY`, `OCTAP_WEBHOOK_SECRET`) để trống, lúc demo mới dán.

```powershell
npx supabase migration up
node --env-file=.env.local scripts/local/import-clone-catalog.mjs
npm run build
```

## 2. Mỗi lần tập hoặc demo

**Cửa sổ 1: database, xoá dữ liệu lần trước**

```powershell
podman machine start
npx supabase start
podman exec supabase_db_octap-demo psql -U postgres -c "truncate orders, octap_ops, octap_webhook_events, customer_emails cascade;"
node --env-file=.env.local scripts/local/import-clone-catalog.mjs
```

Lệnh `truncate` xoá mọi đơn hàng, giữ sản phẩm. Lệnh sau nạp lại tồn kho. Không dùng `npx supabase db reset`.

**Cửa sổ 2: tunnel (giữ mở suốt buổi)**

```powershell
npm run demo:tunnel
```

Chép dòng `https://….trycloudflare.com/api/octap/webhook`. Đóng cửa sổ hoặc chạy lại thì địa chỉ đổi.

**Cửa sổ 3: cửa hàng**

```powershell
npm run build              # chỉ khi code hoặc package vừa đổi
npm run start -- -p 3002
```

Mở `http://localhost:3002`: có sản phẩm, chưa có nút đăng nhập. Cho phép pop-up cho `localhost:3002`.

## 3. Nối cửa hàng với tổ chức mới

Mỗi lần dùng cùng tài khoản Owner tạo một tổ chức mới (WF-01, có mua gói Starter).

1. API key → Tạo key → dán vào `OCTAP_API_KEY=`.
2. Webhook → Thêm endpoint → dán địa chỉ tunnel → Mọi sự kiện → dán signing secret vào `OCTAP_WEBHOOK_SECRET=`.
3. Cài đặt → Nguồn đăng nhập → thêm `http://localhost:3002` → **Lưu**.
4. Dán ID tổ chức vào `NEXT_PUBLIC_OCTAP_ORG_ID=`, lưu file.
5. Cửa sổ 3: Ctrl+C, rồi `npm run start -- -p 3002`.
6. Console → Webhook → **Gửi thử** (cách nhau ít nhất 10 giây).

Khách: dùng một tài khoản Google khác tài khoản Owner. Ở tổ chức mới, khách bắt đầu lại từ 0 điểm.

## 4. Ba đơn trong kịch bản

Size M, số lượng 1. Số điểm tính theo luật 1 điểm = 1 ₫, hoàn 1%.

| Đơn | Sản phẩm | Ghi chú |
|---|---|---|
| 1 | [m015, 588.000 ₫](http://localhost:3002/products/m015) | 5.880 điểm, lên Gold |
| 2 | [b016, 588.000 ₫](http://localhost:3002/products/b016) | Bấm **Tối đa**, rồi **Thanh toán**: một hộp OctaP xác nhận điểm |
| 3 | [b015, 784.000 ₫](http://localhost:3002/products/b015) | Dùng voucher 30.000 ₫ |

- Chờ điểm đơn 2 **đã xác nhận** rồi mới đổi voucher.
- Đơn 3: chọn voucher rồi **Thanh toán**, hộp OctaP hiện ra lần nữa.
- Bấm Huỷ ở hộp OctaP thì bấm Thanh toán lại **với đúng số điểm cũ**. Đổi số điểm hoặc sang đơn khác thì điểm cũ bị giữ tới 30 phút.

## 5. Tập xong

1. Tắt webhook của tổ chức vừa dùng.
2. Xoá giá trị ba dòng OctaP trong `.env.local`.
3. Đăng xuất khách, hoặc dùng cửa sổ ẩn danh cho khách.

Tắt hết: Ctrl+C ở cửa sổ 2 và 3, rồi `npx supabase stop` và `podman machine stop`.

## 6. Sửa nhanh

| Hiện tượng | Cách xử lý |
|---|---|
| Không có nút đăng nhập | Thiếu ID tổ chức, hoặc chưa lưu file, chưa khởi động lại |
| Đăng nhập báo 403 | Nguồn đăng nhập phải đúng `http://localhost:3002` và đã bấm Lưu |
| Gửi thử báo 503 / 400 | Thiếu hoặc sai secret. Dán lại, lưu, khởi động lại |
| Gửi thử báo 502 | Cửa hàng chưa chạy ở cổng 3002 |
| Gửi thử không kết nối được | Tunnel đã tắt. Chạy lại tunnel, thêm endpoint mới, dán secret mới, khởi động lại |
| Không tải được sản phẩm | Chạy lại cửa sổ 1 (hai lệnh đầu) |
| Cổng 3002 bận | Đóng cửa hàng cũ. Không đổi cổng |

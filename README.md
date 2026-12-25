# Evolve — Unified Workspace (PC Web · Android APK · iOS IPA)

Nền tảng quản lý dự án và tài liệu nhóm kết hợp tốc độ của **Linear**, đa góc nhìn trực quan của **Monday.com** và tài liệu dạng block của **Notion** — chạy đồng bộ **PC Web**, **Android (`.apk`)** và **iOS (`.ipa` / PWA)** dùng chung một máy chủ REST API.

> **Tải sẵn bản phát hành tại mục [Releases `v1.0.0`](../../releases/tag/v1.0.0):**
> - 🤖 **Android:** `evolve-app.apk`
> - 🍎 **iOS:** `Evolve-iOS-unsigned.ipa` (hoặc cài PWA trực tiếp qua Safari)
> - 📊 **Slide báo cáo HUST (ET4711):** `BaoCao_ET4711_Nhom_Evolve_HUST.pptx`
> - 🌐 **Web Online (HTTPS):** `https://desktop-99g4oqt.tail958814.ts.net`

---

## 1. Kiến trúc & Công nghệ

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| **Web Frontend** (`web/`) | Vite 6, React 19, TypeScript, Tailwind CSS v4, Zustand, TipTap, `@dnd-kit` | Ứng dụng SPA responsive (Desktop + Mobile Bottom Navigation) |
| **Mobile APK** (`web/android/`) | Capacitor 6 (Android SDK 34) + `@capacitor/app`, `status-bar`, `keyboard` | Đóng gói Web responsive thành ứng dụng Android gốc (`evolve-app.apk`) đồng bộ 100% tính năng |
| **Backend API** (`server/`) | Express 5, TypeScript, Prisma ORM, SQLite, Zod, JWT, bcryptjs, Swagger UI | REST API + phục vụ luôn bản Web tĩnh trong 1 máy chủ duy nhất (không cần Docker) |

---

## 2. Tính năng nổi bật

1. **Multi-Workspace, Phân quyền RBAC & Lịch sử hoạt động (`Activity`)**
   - Tạo và chuyển đổi nhiều Workspace với dữ liệu tách biệt hoàn toàn.
   - Mời thành viên theo email, phân quyền **`OWNER`** (toàn quyền), **`MEMBER`** (tạo/sửa/xóa), **`VIEWER`** (chỉ xem và tham gia thảo luận).
   - Tự động ghi nhật ký hoạt động cho mọi thay đổi trên công việc, tài liệu và thành viên.
   - Bảng điều khiển Tổng quan (KPI tiến độ, phân bổ trạng thái, tiến độ theo dự án, khối lượng thành viên).

2. **Comment thảo luận, `@mention` & Hộp thư Inbox**
   - Bình luận thảo luận trên cả **Công việc (Issue)** và **Trang tài liệu (Doc)**.
   - Gõ `@` mở gợi ý danh sách thành viên trong Workspace; tự động gửi thông báo vào **Inbox** cho người được nhắc, người được giao việc hoặc tác giả.
   - Bộ đếm thông báo chưa đọc trên Sidebar / Mobile Bottom Nav, lọc chưa đọc, đánh dấu đọc hết, bấm vào nhảy thẳng tới nội dung liên quan.

3. **Tài liệu (Docs) kiểu Notion**
   - Cây trang phân cấp cha – con không giới hạn tầng, tìm kiếm nhanh, chọn biểu tượng Emoji, đổi ảnh bìa gradient, gắn với Dự án.
   - Trình soạn thảo dạng **Block (TipTap)**: gõ `/` hoặc bấm `+ Khối` để chèn Heading 1–3, Checklist tương tác, Danh sách, Callout Quote, Code Block, Bảng dữ liệu (Table 3×3), Đường kẻ phân cách — tự động lưu.
   - **Liên kết hai chiều Doc ↔ Issue:** gắn công việc vào trang tài liệu và xem ngược tài liệu liên quan ngay trong chi tiết công việc.

4. **5 Góc nhìn công việc kiểu Monday.com + Saved Views**
   - **List:** nhóm theo trạng thái có thể thu gọn, đổi trạng thái nhanh.
   - **Board (Kanban):** 5 cột kéo thả bằng `@dnd-kit` hỗ trợ cả chuột và **cảm ứng điện thoại**.
   - **Table (Monday.com):** sửa trực tiếp tiêu đề, trạng thái, ưu tiên, người làm, ngày bắt đầu và hạn chót ngay trên ô, sắp xếp theo cột.
   - **Calendar:** lịch tháng theo ngày hạn (`dueDate`), kéo thả thẻ sang ngày khác để dời hạn, tạo nhanh việc theo ngày.
   - **Timeline (Gantt):** thanh tiến độ từ `startDate` đến `dueDate`, kéo thanh để dịch chuyển lịch hoặc kéo mép phải để kéo dài hạn.
   - **Saved Views:** lưu và mở lại tổ hợp góc nhìn + bộ lọc chỉ bằng 1 chạm; tìm kiếm toàn cục `Ctrl+K`.

---

## 3. Tài khoản Demo có sẵn (mật khẩu: `password123`)

| Họ tên | Email | Vai trò trong `Nhóm Đồ Án Evolve` |
|---|---|---|
| Nguyễn Văn An | `an@evolve.dev` | `OWNER` (cũng có thêm `Không gian cá nhân` riêng) |
| Trần Thị Bình | `binh@evolve.dev` | `MEMBER` |
| Lê Minh Chi | `chi@evolve.dev` | `MEMBER` |
| Nguyễn Hoàng Nam | `nam@evolve.dev` | `VIEWER` (chỉ xem & bình luận) |

---

## 4. Cách chạy trên máy tính (Web + API)

### Chạy bản tích hợp (1 lệnh duy nhất cho cả Web & API)
```powershell
npm run build
npm start
```
Mở trình duyệt tại **`http://localhost:4000`** (tài liệu Swagger API tại **`http://localhost:4000/api/docs-ui`**).

### Chạy chế độ phát triển (Hot Reload)
```powershell
npm run dev
```
- Web dev server: `http://localhost:5173`
- Backend API: `http://localhost:4000`

### Nạp lại dữ liệu mẫu & chạy kiểm thử API
```powershell
npm run db:seed
npm test
```

---

## 5. Cài đặt & kết nối Mobile Android APK (`evolve-app.apk`)

File APK đã build sẵn nằm ngay tại thư mục gốc: **`evolve-app.apk`**.

### Cách cài lên điện thoại / máy tính bảng Android
- **Cách 1:** Chép file `evolve-app.apk` sang điện thoại và mở trực tiếp để cài đặt.
- **Cách 2 (qua ADB):**
  ```powershell
  C:\platform-tools\adb.exe install -r evolve-app.apk
  ```

### Kết nối APK với máy chủ để đồng bộ dữ liệu Web ↔ Mobile
1. Chạy file **`start-evolve-server.bat`** (hoặc `npm start` + `tailscale funnel --bg 4000`) trên máy tính chủ.
2. Đường dẫn online cố định (HTTPS): **`https://desktop-99g4oqt.tail958814.ts.net`**
3. File **`evolve-app.apk`** đã gắn sẵn đường dẫn HTTPS trên làm mặc định — chỉ cần cài đặt và mở app (qua 4G hoặc Wi-Fi bất kỳ đâu), đăng nhập `an@evolve.dev` / `password123` là đồng bộ tức thì với bản Web!
4. Nếu muốn đổi sang máy chủ khác hoặc chạy nội bộ LAN Wi-Fi (`http://192.168.1.176:4000`), bấm biểu tượng **Máy chủ (Server)** ở góc trên màn hình đăng nhập.

### Build lại APK sau khi chỉnh sửa code
```powershell
npm run apk:build
```
File output nằm tại `web/android/app/build/outputs/apk/debug/app-debug.apk`.

---

## 6. Cài đặt trên iPhone / iPad (iOS)

### Cách 1 — Cài ngay bản PWA toàn màn hình qua Safari (Khuyên dùng, không cần máy Mac)
1. Mở **Safari** trên iPhone và truy cập: **`https://desktop-99g4oqt.tail958814.ts.net`**
2. Bấm nút **Chia sẻ (Share)** ở thanh dưới cùng → chọn **Thêm vào Màn hình chính (Add to Home Screen)** → bấm **Thêm**.
3. Biểu tượng **Evolve** xuất hiện ngay trên màn hình chính iPhone; mở ra chạy **toàn màn hình không có thanh địa chỉ**, đồng bộ dữ liệu trực tiếp với Web & Android APK.

### Cách 2 — Xuất file `.ipa` Native (qua GitHub Actions macOS hoặc Xcode trên Mac)
- Dự án Capacitor iOS đã được khởi tạo sẵn tại `web/ios/` kèm AppIcon `1024×1024` và cấu hình `Info.plist`.
- Đẩy thư mục dự án lên GitHub → vào tab **Actions → Build iOS IPA → Run workflow** để GitHub tự build trên máy ảo `macos-latest` và tải về file **`Evolve-iOS-unsigned.ipa`**.
- Dùng **Sideloadly** hoặc **AltStore** để cài file `.ipa` lên iPhone thật (hoặc mở `web/ios/App/App.xcworkspace` bằng Xcode trên máy Mac để ký và chạy trực tiếp).

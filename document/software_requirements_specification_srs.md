# Software Requirements Specification (SRS)
**Project Name:** MotoCare – Ứng dụng Quản lý Bảo dưỡng Xe máy Cá nhân  
**Version:** 1.0  
**Platform:** Android (Mobile App)  
**Tech Stack:** React Native (Expo SDK 52+), TypeScript, Local JSON Storage  

---

## 1. Giới thiệu (Introduction)

### 1.1. Mục đích
Tài liệu này mô tả chi tiết các yêu cầu chức năng và phi chức năng cho ứng dụng **MotoCare**. Ứng dụng giúp người dùng cá nhân ghi chép nhanh lịch sử bảo dưỡng xe máy (số ODO, hạng mục thay thế, ngày tháng, chi phí) thay cho việc ghi chú thủ công, đồng thời tự động tính toán và cảnh báo các hạng mục sắp đến kỳ bảo dưỡng tiếp theo.

### 1.2. Phạm vi hệ thống
* Ứng dụng hoạt động **100% Offline** trên thiết bị Android.
* Dữ liệu được lưu trữ cục bộ dưới dạng cấu trúc JSON thông qua `AsyncStorage` (hoặc `expo-file-system`).
* Hỗ trợ sao lưu (Export) và phục hồi (Import) dữ liệu qua tệp `.json` tiêu chuẩn.
* Không yêu cầu đăng nhập, không cần máy chủ Backend.

---

## 2. Yêu cầu Chức năng (Functional Requirements)

### 2.1. Quản lý Dashboard & Lịch sử Bảo dưỡng (FR-01)
* **FR-01.1 (Thẻ Nhắc lịch Thông minh - Predictive Reminder Card):**
  * Hiển thị ở trên cùng của màn hình chính.
  * Hiển thị mốc ODO cao nhất hiện tại của xe (VD: `51,500 km`).
  * Tự động liệt kê các hạng mục sắp đến hạn hoặc đã quá hạn bảo dưỡng dựa trên chu kỳ km đã cấu hình.
  * Phân loại trạng thái trực quan theo màu sắc:
    * **Quá hạn (`remaining_km <= 0`):** Cảnh báo màu đỏ.
    * **Sắp đến hạn (`0 < remaining_km <= 300`):** Cảnh báo màu cam/vàng.
    * **An toàn (`remaining_km > 300`):** Màu xanh lá (chỉ hiển thị tối đa 2-3 mục gần nhất hoặc thu gọn).
* **FR-01.2 (Danh sách Card Lịch sử):**
  * Hiển thị toàn bộ các lần bảo dưỡng đã ghi nhận theo thứ tự thời gian/ODO mới nhất lên đầu (`FlatList`).
  * Mỗi Card hiển thị đầy đủ:
    * Ngày bảo dưỡng (định dạng `DD/MM/YYYY`).
    * Số ODO lúc bảo dưỡng (định dạng phân tách hàng nghìn, VD: `51,500 km`).
    * Các thẻ (Chips/Badges) tên hạng mục đã thực hiện (VD: `Nhớt máy`, `Nhớt lap`, `Lọc gió`).
    * Tổng chi phí (định dạng VNĐ, VD: `320,000 đ`).
    * Ghi chú ngắn (nếu có).
* **FR-01.3 (Chi tiết, Chỉnh sửa & Xóa):**
  * Khi người dùng chạm vào một Card lịch sử, mở Bottom Sheet hoặc Modal cho phép chỉnh sửa lại thông tin hoặc xóa bản ghi (có hộp thoại xác nhận trước khi xóa).

### 2.2. Nhập liệu Nhanh qua Bottom Sheet (FR-02)
* **FR-02.1 (Nút thao tác chính):**
  * Nút Floating Action Button (FAB) nổi bật ở cạnh dưới màn hình chính với nhãn `+ Bảo dưỡng`.
* **FR-02.2 (Form nhập liệu trong Bottom Sheet):**
  * Khi bấm nút FAB, trượt lên một Bottom Sheet chiếm ~75-85% chiều cao màn hình gồm các trường:
    1. **Số ODO (km) [Bắt buộc]:** Bàn phím số, tự động gợi ý hoặc hiển thị mờ mốc ODO gần nhất để người dùng đối chiếu.
    2. **Ngày bảo dưỡng [Bắt buộc]:** Mặc định là ngày hiện tại (`Today`), hỗ trợ DatePicker để chọn lại ngày quá khứ.
    3. **Chọn nhanh Hạng mục (Multi-select Tags) [Bắt buộc chọn >= 1]:**
       * Hiển thị lưới các thẻ bấm chọn nhanh (VD: *Nhớt máy, Nhớt lap, Lọc gió, Bugi, Nước làm mát, Vệ sinh nồi, Bố thắng trước, Bố thắng sau, Dây curoa, Lốp xe*).
       * Cho phép chạm để bật/tắt nhiều thẻ cùng lúc.
       * Có nút `+ Thêm mục` để nhập nhanh một hạng mục phát sinh ngoài danh sách mặc định.
    4. **Tổng chi phí (VNĐ) [Tùy chọn]:** Bàn phím số, tự động định dạng dấu phẩy hàng nghìn khi nhập.
    5. **Ghi chú [Tùy chọn]:** Ô văn bản ngắn (VD: loại nhớt sử dụng, tên cửa hàng).

### 2.3. Cấu hình Chu kỳ Bảo dưỡng (FR-03)
* Cho phép người dùng xem và chỉnh sửa chu kỳ km mặc định của từng hạng mục (VD: đổi chu kỳ `Nhớt máy` từ `1,500 km` thành `2,000 km`).
* Cho phép thêm mới hoặc xóa bớt các thẻ hạng mục mặc định.

### 2.4. Import & Export Dữ liệu JSON (FR-04)
* **FR-04.1 (Export JSON):**
  * Cho phép người dùng xuất toàn bộ dữ liệu (bao gồm danh sách cấu hình hạng mục và lịch sử bảo dưỡng) thành một file `motocare_backup_YYYYMMDD.json`.
  * Sử dụng `expo-sharing` hoặc `expo-file-system` để mở hộp thoại chia sẻ/lưu file của hệ điều hành Android (lưu vào thư mục Downloads, gửi qua Zalo, Google Drive, Telegram...).
* **FR-04.2 (Import JSON):**
  * Sử dụng `expo-document-picker` để người dùng chọn tệp `.json` từ bộ nhớ máy.
  * Kiểm tra tính hợp lệ (schema validation) của tệp JSON trước khi nạp.
  * Cho phép người dùng chọn chế độ: **Ghi đè toàn bộ (Replace)** hoặc **Gộp dữ liệu (Merge - bỏ qua các bản ghi trùng ID)**.

---

## 3. Yêu cầu Phi chức năng (Non-Functional Requirements)

* **NFR-01 (Hiệu năng):** Thời gian khởi động ứng dụng dưới 2 giây. Thao tác lưu và tính toán lại lịch nhắc diễn ra tức thì (`< 100ms`).
* **NFR-02 (Trải nghiệm người dùng - UX):** Thiết kế tối ưu cho thao tác một tay (nút hành động chính nằm ở nửa dưới màn hình). Giao diện hiện đại, tương phản cao, hỗ trợ Dark Mode tự động theo hệ thống hoặc chuyển đổi thủ công.
* **NFR-03 (Tính toàn vẹn dữ liệu):** Dữ liệu JSON phải luôn có giá trị khởi tạo mặc định (Seed Data) ở lần mở app đầu tiên để người dùng trải nghiệm ngay mà không gặp màn hình trống hoàn toàn.
* **NFR-04 (Môi trường Build):** Mã nguồn tương thích hoàn toàn với quy trình build trên Linux thông qua Expo CLI / EAS Build để xuất file `.apk` độc lập.

---

## 4. Quy tắc Nghiệp vụ (Business Rules)

* **BR-01 (Tính toán mốc bảo dưỡng tiếp theo):**
  * Với mỗi hạng mục $C$ có chu kỳ `cycleKm > 0`, hệ thống tìm bản ghi bảo dưỡng có `odoKm` lớn nhất mà có chứa hạng mục $C$. Gọi mốc đó là `lastOdo`.
  * Mốc cần bảo dưỡng tiếp theo: `nextDueOdo = lastOdo + C.cycleKm`.
  * Số km còn lại: `remainingKm = nextDueOdo - currentMaxOdo` (trong đó `currentMaxOdo` là số ODO lớn nhất trong toàn bộ lịch sử).
* **BR-02 (Ràng buộc dữ liệu nhập):**
  * Nếu người dùng nhập `odoKm` mới nhỏ hơn `currentMaxOdo` (với ngày bảo dưỡng mới hơn hoặc bằng ngày gần nhất), hệ thống hiển thị một cảnh báo nhẹ *"Số ODO đang nhỏ hơn lần gần nhất (XX,XXX km)"* nhưng vẫn cho phép lưu nếu người dùng xác nhận (phòng trường hợp nhập bù lịch sử cũ).
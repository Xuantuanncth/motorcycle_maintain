# Kế hoạch triển khai MotoCare

## Trạng thái

- `[]` Chưa làm
- `[Done]` Hoàn thành
- `[X]` Hủy

Mọi công việc bắt đầu ở trạng thái `[]`. Chuyển sang `[Done]` khi đáp ứng tiêu chí hoàn thành; dùng `[X]` khi công việc bị hủy.

## 1. Khởi tạo dự án

- [Done] Kiểm tra cấu trúc repo, công cụ build và code hiện có; giữ lại phần phù hợp.
- [Done] Thiết lập Expo SDK 52+, React Native, TypeScript và cấu hình Android.
- [Done] Cài AsyncStorage, NativeWind, icon và thư viện Expo cần thiết cho chọn ngày, chia sẻ và chọn tệp.
- [Done] Tạo entry point `App.tsx` và cấu trúc `src/types/`, `src/constants/`, `src/store/`, `src/utils/`, `src/components/`.
- [] Xác nhận app chạy được trên Android Emulator hoặc thiết bị Android.

**Tiêu chí hoàn thành:** ứng dụng khởi động, TypeScript và NativeWind hoạt động, build Android không lỗi.

**Ghi chú:** Đã xuất Android bundle và kiểm tra cấu hình thành công. Chưa xác nhận chạy trên thiết bị hoặc build APK vì môi trường thiếu Java/Android SDK và không có thiết bị ADB kết nối.

## 2. Kiểu dữ liệu và lưu trữ

- [Done] Khai báo kiểu `MaintenanceCategory`, `MaintenanceLog`, `AppBackupData`, `ReminderStatus`.
- [Done] Tạo danh mục mặc định và chu kỳ bảo dưỡng ban đầu.
- [Done] Xây dựng store đọc, ghi và cập nhật dữ liệu trong AsyncStorage với key `@motocare_data_v1`.
- [Done] Khởi tạo dữ liệu mẫu khi mở app lần đầu; không ghi đè dữ liệu đã có.
- [Done] Xử lý trạng thái đang tải và lỗi đọc/ghi dữ liệu rõ ràng.

**Tiêu chí hoàn thành:** dữ liệu còn nguyên sau khi đóng và mở lại app; lần cài mới có dữ liệu khởi tạo.

**Ghi chú:** Đã kiểm tra khởi tạo 9 hạng mục, lưu/đọc lại dữ liệu và báo lỗi JSON sai định dạng bằng smoke test với AsyncStorage giả lập. Chưa xác nhận lưu trữ trên thiết bị Android.

## 3. Quy tắc nghiệp vụ và định dạng

- [Done] Tính ODO hiện tại bằng ODO cao nhất trong lịch sử.
- [Done] Tính lần bảo dưỡng gần nhất, mốc tiếp theo, số km còn lại và trạng thái từng hạng mục.
- [Done] Sắp xếp nhắc lịch theo mức cấp bách; phân loại quá hạn, sắp đến hạn và an toàn đúng ngưỡng.
- [Done] Tạo hàm định dạng ODO, tiền VNĐ và ngày `DD/MM/YYYY`.
- [Done] Kiểm tra dữ liệu nhập: ODO hợp lệ, ngày hợp lệ, chọn ít nhất một hạng mục, chu kỳ không âm.
- [Done] Cảnh báo khi ODO nhập thấp hơn ODO hiện tại; cho phép xác nhận để lưu lịch sử nhập bù.

**Tiêu chí hoàn thành:** có kiểm thử cho hạng mục chưa từng bảo dưỡng, ngưỡng 0/300 km, ODO nhập thấp và dữ liệu rỗng.

**Ghi chú:** Đã kiểm thử reminder engine, định dạng, kiểm tra đầu vào và cảnh báo ODO bằng smoke test. UI xác nhận cảnh báo và lưu nhập bù nằm ở Phase 5.

## 4. Dashboard và lịch sử

- [Done] Xây dựng Header MotoCare với lối vào Cài đặt và Sao lưu.
- [Done] Xây dựng thẻ tổng quan ODO, tổng chi phí và tối đa ba nhắc lịch gần nhất.
- [Done] Hiển thị danh sách lịch sử mới nhất trước bằng FlatList.
- [Done] Hiển thị ngày, ODO, hạng mục, chi phí và ghi chú trên mỗi thẻ.
- [Done] Thêm trạng thái dữ liệu trống và tải dữ liệu.
- [Done] Mở chi tiết bản ghi khi chạm vào thẻ.

**Tiêu chí hoàn thành:** danh sách và nhắc lịch cập nhật sau mỗi thao tác; nội dung hiển thị đúng định dạng.

**Ghi chú:** Nút Cài đặt và Sao lưu hiện ở trạng thái tắt, chờ triển khai Phase 6 và 7. Danh sách/nhắc lịch đọc từ store và tự cập nhật khi dữ liệu thay đổi.

## 5. Thêm và sửa lịch bảo dưỡng

- [Done] Tạo FAB và Bottom Sheet theo thiết kế.
- [Done] Nhập ODO, ngày, hạng mục, chi phí và ghi chú.
- [Done] Hỗ trợ chọn nhiều hạng mục và thêm mục tùy chỉnh.
- [Done] Định dạng số khi nhập nhưng lưu giá trị số thuần.
- [Done] Vô hiệu hóa nút lưu khi thiếu ODO hoặc chưa chọn hạng mục.
- [Done] Lưu bản ghi mới; hỗ trợ chỉnh sửa bản ghi đã chọn.
- [Done] Xác nhận trước khi xóa; cập nhật giao diện và nhắc lịch sau khi lưu, sửa hoặc xóa.

**Tiêu chí hoàn thành:** các trường bắt buộc được kiểm tra; CRUD hoạt động và dữ liệu tồn tại sau khi khởi động lại.

## 6. Cài đặt danh mục

- [Done] Tạo màn hình hoặc modal Cài đặt chu kỳ.
- [Done] Cho phép sửa tên và chu kỳ km của hạng mục.
- [Done] Cho phép thêm và xóa hạng mục.
- [Done] Xử lý hạng mục đã được dùng trong lịch sử để dữ liệu cũ không bị lỗi.

**Tiêu chí hoàn thành:** thay đổi danh mục được lưu; nhắc lịch và form nhập dùng cấu hình mới.

## 7. Sao lưu và phục hồi JSON

- [Done] Xuất danh mục và lịch sử thành JSON, rồi mở chia sẻ/lưu tệp trên Android.
- [Done] Chọn và đọc tệp JSON bằng Document Picker.
- [Done] Kiểm tra schema, kiểu dữ liệu, trường bắt buộc và phiên bản trước khi nhập.
- [Done] Cho phép Replace hoặc Merge; Merge bỏ qua bản ghi trùng ID.
- [Done] Kiểm tra cách gộp danh mục trùng ID và tham chiếu category ID trong lịch sử.
- [Done] Báo lỗi rõ ràng khi tệp sai, không thể đọc hoặc thao tác thất bại.
- [Done] Chốt tên tệp xuất: SRS yêu cầu `motocare_backup_YYYYMMDD.json`, thiết kế mô tả `motocare_backup.json`.

**Tiêu chí hoàn thành:** xuất rồi nhập phục hồi được dữ liệu; tệp không hợp lệ không làm thay đổi dữ liệu hiện có.

## 8. Giao diện, chủ đề và khả năng sử dụng

- [Done] Áp dụng màu sắc, khoảng cách, bo góc và trạng thái theo thiết kế.
- [Done] Hỗ trợ Dark Mode tự động theo hệ thống.
- [Done] Bố trí thao tác chính trong tầm với một tay.
- [Done] Kiểm tra bàn phím, vùng an toàn, cuộn Bottom Sheet và kích thước chạm trên màn hình nhỏ.

**Tiêu chí hoàn thành:** giao diện dùng được trên nhiều kích thước Android; không che nút hoặc trường nhập.

## 9. Kiểm thử và phát hành

- [] Viết kiểm thử cho reminder engine, formatters, validation và Merge/Replace.
- [] Kiểm thử thủ công luồng thêm, sửa, xóa, cài đặt và sao lưu/phục hồi.
- [] Đo thời gian khởi động dưới 2 giây và lưu/tính nhắc dưới 100 ms trên thiết bị mục tiêu.
- [] Build APK trên Linux bằng Expo CLI hoặc EAS Build.
- [] Kiểm tra cài mới, nâng cấp và dữ liệu còn nguyên sau khi cập nhật.

**Tiêu chí hoàn thành:** kiểm thử đạt, APK cài được trên Android và không mất dữ liệu trong các luồng chính.

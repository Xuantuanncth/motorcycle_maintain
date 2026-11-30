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

## 10.Chỉnh sửa UI/Ux
 Hãy cập nhật component Bottom Sheet hiển thị "Chi tiết bảo dưỡng" trong dự án React Native + Expo theo các yêu cầu sau:

- [Done] Header & nút Sửa / Xóa:
   - Đặt hai nút hành động phụ "Sửa" (Chỉnh sửa) và "Xóa" ở góc trên bên phải, cùng hàng với tiêu đề "Chi tiết bảo dưỡng".
   - Giữ kích thước nhỏ gọn, rõ ràng, đúng tông giao diện tối hiện tại của ứng dụng.
   - Khi bấm "Xóa": hiển thị hộp thoại xác nhận (Alert.alert) trước khi thực sự xóa bản ghi và đóng sheet.
   - Khi bấm "Sửa": đóng sheet chi tiết hiện tại và mở form nhập/chỉnh sửa với dữ liệu của bản ghi đó.

- [Done] Nút OK ở dưới cùng:
   - Xóa hai nút lớn "Xóa" và "Chỉnh sửa" khỏi vị trí đáy sheet cũ.
   - Đặt một nút "OK" nổi bật ở cạnh dưới của sheet; khi bấm "OK", đóng sheet ngay lập tức.

- [Done] Nội dung hiển thị:
   - Giữ nguyên các thông tin: Ngày bảo dưỡng, Số ODO, danh sách thẻ Hạng mục, Tổng chi phí và Ghi chú.
   - Đảm bảo sheet cuộn được hoặc hiển thị gọn gàng trên màn hình điện thoại Android khi ghi chú dài.

Hãy tìm đúng file component chi tiết bảo dưỡng trong codebase, cập nhật giao diện và logic, đồng thời kiểm tra không làm vỡ luồng mở/đóng hoặc sửa/xóa ở màn hình cha.


## 11. Chỉnh sửa UI/UX part 2
Hãy nâng cấp giao diện (UI/UX) toàn bộ ứng dụng MotoCare cho hiện đại, sáng sủa, có độ tương phản cao và cỡ chữ lớn dễ đọc hơn trên điện thoại Android:

- [Done] Bảng màu & Độ tương phản (hỗ trợ giao diện Sáng hiện đại làm mặc định, hoặc nâng cấp Dark Mode tương phản cao):
   - Chuyển sang nền sáng dịu (#F4F6F8) với Card màu trắng (#FFFFFF), viền mảnh (#E2E8F0) và đổ bóng nhẹ (shadowOpacity: 0.06, elevation: 2) để các khối tách bạch rõ ràng.
   - Màu chữ chính dùng đen than (#0F172A), chữ phụ dùng xám đậm (#475569) để đảm bảo độ tương phản cao, dễ đọc ngay cả khi xem ngoài trời.
   - Cảnh báo "Quá hạn" dùng nền đỏ nhạt (#FEF2F2) kèm chữ đỏ tươi (#DC2626) và icon cảnh báo để nổi bật thay vì chữ đỏ tối trên nền đen.

- [Done] Tăng kích thước chữ & khoảng thở (Spacing):
   - Số ODO hiện tại ở thẻ trên cùng: 28px Bold.
   - Số ODO trên từng Card lịch sử: 18px Bold.
   - Ngày tháng bảo dưỡng: 14px SemiBold.
   - Chữ trong các thẻ hạng mục (Tag/Chip): 13px Medium, paddingVertical: 6, paddingHorizontal: 10.
   - Dòng ghi chú: 14px, lineHeight: 20, cho phép hiển thị tối đa 2 dòng. Nếu log không có ghi chú (note rỗng), ẩn hoàn toàn dòng ghi chú thay vì hiện chữ "Không có ghi chú".

- [Done] Phân màu thông minh cho Tag hạng mục & Tối ưu Card:
   - Phân nhóm màu nhẹ cho các tag: Nhớt máy/Nhớt lap (xanh ngọc), Vệ sinh nồi/động cơ (xanh dương), Lốp/Bugi/Phanh/Dây curoa (vàng cam) để dễ phân biệt bảo dưỡng nhỏ và bảo dưỡng lớn.
   - Thêm khoảng cách đáy (paddingBottom: 96) cho danh sách cuộn để nút "+ Bảo dưỡng" không che mất thẻ lịch sử cuối cùng.
   - Đồng bộ bảng màu và cỡ chữ lớn này cho cả Bottom Sheet "Chi tiết bảo dưỡng" và Bottom Sheet "Thêm bảo dưỡng".
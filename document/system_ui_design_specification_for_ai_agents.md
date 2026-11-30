# Architecture & Design Specification (AI Agent Context)
**Project:** MotoCare (Android App)  
**Framework:** React Native (Expo SDK 52+) with TypeScript  
**Styling:** NativeWind v4 (Tailwind CSS for React Native)  
**Icons:** `lucide-react-native`  
**Storage:** `@react-native-async-storage/async-storage` (JSON state persistence)  

> **Mục tiêu tài liệu:** Tài liệu này cung cấp cấu trúc thư mục, JSON Data Schema, thuật toán xử lý cốt lõi và Design System chi tiết để AI Coding Agent có thể sinh code nhất quán, sạch sẽ và chạy được ngay.

---

## 1. Cấu trúc Thư mục Dự án (Project Structure)

```text
MotoCare/
├── app/                          # Expo Router (hoặc dùng App.tsx đơn giản)
│   └── index.tsx                 # Màn hình chính (Dashboard)
├── src/
│   ├── types/
│   │   └── maintenance.ts        # Định nghĩa TypeScript interfaces cho JSON Schema
│   ├── constants/
│   │   └── defaultCategories.ts  # Dữ liệu mẫu ban đầu (Seed data)
│   ├── store/
│   │   └── useMaintenanceStore.ts # State management + Logic lưu/đọc JSON AsyncStorage
│   ├── utils/
│   │   ├── reminderEngine.ts     # Thuật toán tính toán mốc bảo dưỡng tiếp theo
│   │   ├── backupService.ts      # Xử lý Export / Import file .json
│   │   └── formatters.ts         # Format tiền tệ VNĐ, số km, ngày tháng
│   └── components/
│       ├── Header.tsx            # Thanh tiêu đề + nút Settings + nút Import/Export
│       ├── ReminderSummaryCard.tsx # Thẻ hiển thị ODO hiện tại & cảnh báo sắp tới
│       ├── MaintenanceCard.tsx   # Thẻ hiển thị từng lần bảo dưỡng trong danh sách
│       ├── AddMaintenanceSheet.tsx # Bottom Sheet nhập liệu nhanh
│       └── SettingsModal.tsx     # Modal chỉnh chu kỳ km & quản lý backup
├── app.json
├── package.json
└── tailwind.config.js
```

---

## 2. Thiết kế Dữ liệu JSON (JSON Data Schema)

Toàn bộ dữ liệu ứng dụng được lưu dưới một root object JSON trong `AsyncStorage` với key `@motocare_data_v1`. Đây cũng chính là cấu trúc của file `.json` khi Export/Import.

### 2.1. TypeScript Interfaces (`src/types/maintenance.ts`)

```typescript
export interface MaintenanceCategory {
  id: string;           // UUID hoặc slug (vd: "nhot-may")
  name: string;         // Tên hiển thị (vd: "Nhớt máy")
  cycleKm: number;      // Chu kỳ bảo dưỡng (vd: 1500). 0 = không tự nhắc
  color?: string;       // Mã màu badge tùy chọn
}

export interface MaintenanceLog {
  id: string;           // Timestamp string hoặc UUID
  date: string;         // ISO Date string: "YYYY-MM-DD"
  odoKm: number;        // Số km tại thời điểm bảo dưỡng (vd: 51500)
  categoryIds: string[];// Mảng ID các hạng mục đã làm (vd: ["nhot-may", "loc-gio"])
  customItems?: string[]; // Các hạng mục nhập tay ngoài danh mục cố định
  totalCost: number;    // Tổng chi phí VNĐ (vd: 320000)
  note?: string;        // Ghi chú thêm
  createdAt: number;    // Unix timestamp
}

export interface AppBackupData {
  version: string;      // "1.0"
  exportedAt: string;   // ISO timestamp
  categories: MaintenanceCategory[];
  logs: MaintenanceLog[];
}

export interface ReminderStatus {
  category: MaintenanceCategory;
  lastOdo: number;
  nextDueOdo: number;
  remainingKm: number;
  status: 'overdue' | 'upcoming' | 'ok'; // overdue: <=0, upcoming: <=300, ok: >300
}
```

### 2.2. Dữ liệu Khởi tạo Mặc định (`src/constants/defaultCategories.ts`)

```typescript
export const DEFAULT_CATEGORIES: MaintenanceCategory[] = [
  { id: 'nhot-may', name: 'Nhớt máy', cycleKm: 1500 },
  { id: 'nhot-lap', name: 'Nhớt lap', cycleKm: 5000 },
  { id: 'loc-gio', name: 'Lọc gió', cycleKm: 8000 },
  { id: 've-sinh-noi', name: 'Vệ sinh nồi', cycleKm: 8000 },
  { id: 'bugi', name: 'Bugi', cycleKm: 10000 },
  { id: 'nuoc-lam-mat', name: 'Nước làm mát', cycleKm: 10000 },
  { id: 'bo-thang', name: 'Bố thắng', cycleKm: 12000 },
  { id: 'day-curoa', name: 'Dây curoa', cycleKm: 20000 },
  { id: 'lop-xe', name: 'Lốp xe', cycleKm: 25000 },
];
```

---

## 3. Thuật toán Cốt lõi (Core Algorithms)

### 3.1. Thuật toán Tính lịch Nhắc (`src/utils/reminderEngine.ts`)
1. Xác định `currentMaxOdo = Math.max(...logs.map(l => l.odoKm), 0)`.
2. Lọc ra các `category` có `cycleKm > 0`.
3. Với mỗi `category`:
   * Tìm tất cả các `log` có chứa `category.id` trong `log.categoryIds`.
   * Nếu chưa từng thay lần nào: bỏ qua (không đưa vào danh sách cảnh báo).
   * Nếu đã từng thay: lấy `lastOdo = Math.max(...matchedLogs.map(l => l.odoKm))`.
   * Tính `nextDueOdo = lastOdo + category.cycleKm`.
   * Tính `remainingKm = nextDueOdo - currentMaxOdo`.
   * Gán trạng thái:
     * `remainingKm <= 0` $\rightarrow$ `'overdue'`
     * `remainingKm <= 300` $\rightarrow$ `'upcoming'`
     * `remainingKm > 300` $\rightarrow$ `'ok'`
4. Sắp xếp mảng kết quả theo `remainingKm` tăng dần (mục nào cấp bách nhất nổi lên trên cùng).

### 3.2. Quy trình Import / Export (`src/utils/backupService.ts`)
* **Export:**
  1. Serialize object `AppBackupData` thành chuỗi JSON đẹp (`JSON.stringify(data, null, 2)`).
  2. Ghi file vào `FileSystem.documentDirectory + 'motocare_backup.json'` bằng `expo-file-system`.
  3. Gọi `Sharing.shareAsync(fileUri, { mimeType: 'application/json' })` từ `expo-sharing`.
* **Import:**
  1. Gọi `DocumentPicker.getDocumentAsync({ type: 'application/json' })` từ `expo-document-picker`.
  2. Đọc nội dung file qua `FileSystem.readAsStringAsync(uri)`.
  3. Parse JSON và kiểm tra tồn tại của `Array.isArray(parsed.categories)` và `Array.isArray(parsed.logs)`. Nếu sai định dạng, ném lỗi hiển thị Alert thông báo cho người dùng.
  4. Cập nhật vào `AsyncStorage` và reload state trên UI.

---

## 4. Hệ thống Thiết kế Giao diện (UI/UX Design System)

### 4.1. Bảng màu (Color Palette - Modern Slate & Emerald)
Thiết kế ưu tiên nền tối dịu mắt hoặc nền sáng tương phản cao (khuyên dùng **Dark-first** hoặc Adaptive Theme):
* **Background Primary:** `#0F172A` (Slate 900) / Light: `#F8FAFC` (Slate 50)
* **Card Surface:** `#1E293B` (Slate 800) / Light: `#FFFFFF` với viền `#E2E8F0`
* **Primary Accent (Nút chính & Active Chip):** `#10B981` (Emerald 500) – tạo cảm giác công nghệ, sạch sẽ, năng lượng.
* **Status Colors:**
  * Overdue (Quá hạn): `#EF4444` (Red 500) trên nền `#EF444420`
  * Upcoming (Sắp tới): `#F59E0B` (Amber 500) trên nền `#F59E0B20`
  * Safe (An toàn): `#10B981` (Emerald 500)

### 4.2. Chi tiết Các Thành phần Giao diện (Component Specs)

#### A. `Header.tsx`
* Chiều cao: `56px`, Flexbox ngang (`justify-between items-center`).
* Trái: Icon cờ lê (`Wrench`) + Tên app **MotoCare** (`font-bold text-xl`).
* Phải: 2 nút icon tròn (`36x36px`):
  * Nút `DatabaseBackup` (mở menu Import/Export JSON).
  * Nút `Settings` (mở cài đặt chu kỳ km).

#### B. `ReminderSummaryCard.tsx` (Hero Card trên cùng)
* Bo góc `rounded-2xl`, padding `p-4`, nền gradient nhẹ hoặc nổi bật hơn card thường.
* Hàng 1: Nhãn *"ODO hiện tại"* + Số km lớn (`text-2xl font-extrabold`) + tổng chi phí tích lũy nhỏ bên góc phải.
* Hàng 2 (Divider mảnh): Danh sách tối đa 3 hạng mục có `remainingKm` thấp nhất:
  * Dạng thanh tiến trình (Progress bar) mini hoặc dòng trạng thái:
    * VD: `🔴 Nhớt lap: Quá hạn 150 km (mốc 50,000 km)`
    * VD: `🟡 Nhớt máy: Còn 250 km (mốc 53,000 km)`

#### C. `MaintenanceCard.tsx` (Item trong FlatList)
* Bo góc `rounded-xl`, padding `p-4`, khoảng cách giữa các card `mb-3`.
* **Header Card:**
  * Trái: Icon lịch + Ngày tháng (`30/11/2026`, `text-sm text-slate-400`).
  * Phải: Badge ODO nổi bật (`51,500 km`, `font-bold text-base`).
* **Body Card (Tags):**
  * `flex-row flex-wrap gap-1.5 my-2.5`.
  * Mỗi hạng mục là một pill badge bo tròn (`rounded-full px-2.5 py-1 text-xs font-medium bg-emerald-500/15 text-emerald-400`).
* **Footer Card:**
  * Trái: Ghi chú màu xám nghiêng (cắt gọn 1 dòng `numberOfLines={1}`).
  * Phải: Tổng tiền (`320,000 đ`, `font-semibold text-slate-200`).

#### D. Nút FAB & `AddMaintenanceSheet.tsx`
* **FAB:** Đặt tuyệt đối ở đáy màn hình (`absolute bottom-6 self-center`), hình viên thuốc (`rounded-full px-6 py-3.5 bg-emerald-500 shadow-lg`), gồm icon `Plus` + chữ **"Bảo dưỡng"** (`font-bold text-white text-base`).
* **Bottom Sheet (Modal trượt từ dưới lên):**
  * Bo 2 góc trên `rounded-t-3xl`, có thanh kéo ngang nhỏ ở đỉnh (`w-12 h-1.5 bg-slate-600 rounded-full mx-auto mb-4`).
  * **Input ODO:** Ô nhập lớn (`text-xl font-bold`), tự động format dấu phẩy (VD nhập `52000` hiển thị `52,000`), có dòng helper text bên dưới: *"Lần gần nhất: 51,500 km"*.
  * **Grid chọn nhanh Hạng mục:**
    * Hiển thị toàn bộ `categories` dưới dạng các nút bấm (Chips) có kích thước đủ lớn dễ chạm (`min-h-[40px] px-3.5 rounded-xl`).
    * Trạng thái chưa chọn: nền tối viền mảnh (`border-slate-700 text-slate-300`).
    * Trạng thái đã chọn: nền xanh ngọc (`bg-emerald-500 border-emerald-500 text-white font-semibold`) kèm dấu tick `✓`.
    * Nút cuối cùng trong lưới là `+ Mục khác` cho phép gõ thêm tên phụ tùng phát sinh.
  * **Input Tiền & Ngày:** Chia 2 cột ngang (`flex-row gap-3`), cột trái nhập Chi phí (VNĐ), cột phải chọn Ngày.
  * **Nút Submit:** Nút full-width dưới cùng (`w-full py-4 rounded-xl bg-emerald-500 font-bold text-center text-white`), vô hiệu hóa (`opacity-50`) nếu chưa nhập ODO hoặc chưa chọn hạng mục nào.

---

## 5. Hướng dẫn Cài đặt Thư viện (Cho AI Agent / Developer)

Khi khởi tạo dự án trên Linux, chạy đúng các lệnh sau để cài đủ dependencies tương thích với đặc tả này:

```bash
npx create-expo-app@latest MotoCare --template blank-typescript
cd MotoCare
npx expo install @react-native-async-storage/async-storage expo-file-system expo-sharing expo-document-picker lucide-react-native react-native-svg react-native-safe-area-context
npm install nativewind tailwindcss
```
import type { MaintenanceCategory } from '../types/maintenance';

export const DEFAULT_CATEGORIES: ReadonlyArray<MaintenanceCategory> = [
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

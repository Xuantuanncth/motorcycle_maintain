export interface MaintenanceCategory {
  id: string;
  name: string;
  cycleKm: number;
  color?: string;
}

export interface MaintenanceLog {
  id: string;
  date: string;
  odoKm: number;
  categoryIds: string[];
  customItems?: string[];
  totalCost: number;
  note?: string;
  createdAt: number;
}

export interface AppBackupData {
  version: string;
  exportedAt: string;
  categories: MaintenanceCategory[];
  logs: MaintenanceLog[];
}

export interface ReminderStatus {
  category: MaintenanceCategory;
  lastOdo: number;
  nextDueOdo: number;
  remainingKm: number;
  status: 'overdue' | 'upcoming' | 'ok';
}

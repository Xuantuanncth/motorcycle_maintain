import { formatOdo, isValidIsoDate } from './formatters';
import type {
  MaintenanceCategory,
  MaintenanceLog,
} from '../types/maintenance';

export interface MaintenanceInput {
  odoKm: number | null;
  date: string;
  categoryIds: readonly string[];
  customItems?: readonly string[];
  totalCost?: number;
}

export type MaintenanceInputErrors = Partial<
  Record<'odoKm' | 'date' | 'categories' | 'totalCost', string>
>;

export function validateMaintenanceInput(
  input: MaintenanceInput,
  categories: readonly MaintenanceCategory[],
): MaintenanceInputErrors {
  const errors: MaintenanceInputErrors = {};

  if (
    input.odoKm === null ||
    !Number.isInteger(input.odoKm) ||
    input.odoKm < 0
  ) {
    errors.odoKm = 'Số ODO phải là số nguyên không âm.';
  }

  if (!isValidIsoDate(input.date)) {
    errors.date = 'Ngày bảo dưỡng không hợp lệ.';
  }

  const categoryIds = new Set(categories.map((category) => category.id));
  const hasSelectedCategory = input.categoryIds.some((id) =>
    categoryIds.has(id),
  );
  const hasCustomItem = input.customItems?.some((item) => item.trim().length > 0);
  if (!hasSelectedCategory && !hasCustomItem) {
    errors.categories = 'Chọn ít nhất một hạng mục bảo dưỡng.';
  }

  if (
    input.totalCost !== undefined &&
    (!Number.isInteger(input.totalCost) || input.totalCost < 0)
  ) {
    errors.totalCost = 'Chi phí phải là số nguyên không âm.';
  }

  return errors;
}

export function validateCategoryCycleKm(cycleKm: number): string | null {
  if (!Number.isInteger(cycleKm) || cycleKm < 0) {
    return 'Chu kỳ phải là số nguyên không âm.';
  }

  return null;
}

export function getOdometerWarning(
  odoKm: number,
  date: string,
  logs: readonly MaintenanceLog[],
): string | null {
  if (!Number.isInteger(odoKm) || odoKm < 0 || !isValidIsoDate(date)) {
    return null;
  }

  const currentMaxOdo = logs.reduce(
    (maxOdo, log) => Math.max(maxOdo, log.odoKm),
    0,
  );
  const latestLogDate = logs.reduce(
    (latestDate, log) =>
      log.date > latestDate ? log.date : latestDate,
    '',
  );

  if (odoKm >= currentMaxOdo || date < latestLogDate) {
    return null;
  }

  return `Số ODO đang nhỏ hơn lần gần nhất (${formatOdo(currentMaxOdo)})`;
}

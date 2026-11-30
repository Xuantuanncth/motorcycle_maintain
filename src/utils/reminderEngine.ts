import type {
  MaintenanceCategory,
  MaintenanceLog,
  ReminderStatus,
} from '../types/maintenance';

export function getCurrentMaxOdo(logs: readonly MaintenanceLog[]): number {
  return logs.reduce((maxOdo, log) => Math.max(maxOdo, log.odoKm), 0);
}

export function calculateReminders(
  categories: readonly MaintenanceCategory[],
  logs: readonly MaintenanceLog[],
): ReminderStatus[] {
  const currentMaxOdo = getCurrentMaxOdo(logs);

  return categories
    .filter((category) => category.cycleKm > 0)
    .flatMap((category) => {
      const lastOdo = logs.reduce(
        (maxOdo, log) =>
          log.categoryIds.includes(category.id)
            ? Math.max(maxOdo, log.odoKm)
            : maxOdo,
        -1,
      );

      if (lastOdo < 0) {
        return [];
      }

      const nextDueOdo = lastOdo + category.cycleKm;
      const remainingKm = nextDueOdo - currentMaxOdo;
      const status: ReminderStatus['status'] =
        remainingKm <= 0
          ? 'overdue'
          : remainingKm <= 300
            ? 'upcoming'
            : 'ok';

      return [
        {
          category,
          lastOdo,
          nextDueOdo,
          remainingKm,
          status,
        },
      ];
    })
    .sort(
      (first, second) =>
        first.remainingKm - second.remainingKm ||
        first.category.id.localeCompare(second.category.id),
    );
}

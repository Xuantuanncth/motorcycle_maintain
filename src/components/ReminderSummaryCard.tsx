import { Text, useColorScheme, View } from 'react-native';

import { formatOdo, formatVnd } from '../utils/formatters';
import type { ReminderStatus } from '../types/maintenance';

interface ReminderSummaryCardProps {
  currentOdo: number;
  totalCost: number;
  reminders: readonly ReminderStatus[];
}

const STATUS_COLORS: Record<ReminderStatus['status'], string> = {
  overdue: '#EF4444',
  upcoming: '#F59E0B',
  ok: '#10B981',
};

function getReminderMessage(reminder: ReminderStatus): string {
  if (reminder.status === 'overdue') {
    return `Quá hạn ${formatOdo(Math.abs(reminder.remainingKm))}`;
  }
  if (reminder.status === 'upcoming') {
    return `Còn ${formatOdo(reminder.remainingKm)}`;
  }
  return `Còn ${formatOdo(reminder.remainingKm)}`;
}

export function ReminderSummaryCard({
  currentOdo,
  totalCost,
  reminders,
}: ReminderSummaryCardProps) {
  const isDark = useColorScheme() !== 'light';
  const nearestReminders = reminders.slice(0, 3);

  return (
    <View className={`mb-6 rounded-2xl border p-4 ${isDark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}>
      <View className="flex-row items-end justify-between">
        <View>
          <Text className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>ODO hiện tại</Text>
          <Text className={`mt-1 text-2xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {formatOdo(currentOdo)}
          </Text>
        </View>
        <View className="items-end pb-1">
          <Text className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Tổng chi phí</Text>
          <Text className={`mt-1 font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            {formatVnd(totalCost)}
          </Text>
        </View>
      </View>

      <View className="my-4 h-px bg-slate-700" />

      <Text className="mb-3 text-sm font-semibold text-slate-200">
        Nhắc bảo dưỡng
      </Text>
      {nearestReminders.length === 0 ? (
        <Text className="text-sm leading-5 text-slate-400">
          Chưa có lịch sử để tính nhắc bảo dưỡng.
        </Text>
      ) : (
        <View className="gap-3">
          {nearestReminders.map((reminder) => (
            <View
              key={reminder.category.id}
              className="flex-row items-center justify-between"
            >
              <View className="mr-3 flex-1 flex-row items-center">
                <View
                  accessibilityElementsHidden
                  importantForAccessibility="no"
                  className="mr-2 h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: STATUS_COLORS[reminder.status] }}
                />
                <Text className="flex-1 text-sm text-slate-200">
                  {reminder.category.name}
                </Text>
              </View>
              <Text
                className="text-right text-sm font-medium"
                style={{ color: STATUS_COLORS[reminder.status] }}
              >
                {getReminderMessage(reminder)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

import { AlertTriangle } from 'lucide-react-native';
import { Text, useColorScheme, View } from 'react-native';

import { formatOdo, formatVnd } from '../utils/formatters';
import type { ReminderStatus } from '../types/maintenance';

interface ReminderSummaryCardProps {
  currentOdo: number;
  totalCost: number;
  reminders: readonly ReminderStatus[];
}

const DARK_STATUS_COLORS: Record<ReminderStatus['status'], string> = {
  overdue: '#DC2626',
  upcoming: '#F59E0B',
  ok: '#10B981',
};
const LIGHT_STATUS_COLORS: Record<ReminderStatus['status'], string> = {
  overdue: '#DC2626',
  upcoming: '#B45309',
  ok: '#047857',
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
  const isDark = useColorScheme() === 'dark';
  const nearestReminders = reminders.slice(0, 3);

  return (
    <View
      className={`mb-6 rounded-2xl border p-4 ${isDark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}
      style={
        isDark
          ? undefined
          : {
              elevation: 2,
              shadowColor: '#0F172A',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.06,
              shadowRadius: 3,
            }
      }
    >
      <View className="flex-row items-end justify-between">
        <View>
          <Text className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>ODO hiện tại</Text>
          <Text className={`mt-1 text-[28px] font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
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

      <View className={`my-4 h-px ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`} />

      <Text className={`mb-3 text-base font-semibold ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>
        Nhắc bảo dưỡng
      </Text>
      {nearestReminders.length === 0 ? (
        <Text className={`text-sm leading-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Chưa có lịch sử để tính nhắc bảo dưỡng.
        </Text>
      ) : (
        <View className="gap-3">
          {nearestReminders.map((reminder) => (
            <View
              key={reminder.category.id}
              className={`flex-row items-center justify-between rounded-xl px-3 py-2 ${
                reminder.status === 'overdue'
                  ? isDark
                    ? 'bg-red-500/10'
                    : 'bg-red-50'
                  : ''
              }`}
            >
              <View className="mr-3 flex-1 flex-row items-center">
                {reminder.status === 'overdue' ? (
                  <AlertTriangle
                    accessibilityElementsHidden
                    className="mr-2"
                    color={isDark ? '#F87171' : '#DC2626'}
                    size={17}
                  />
                ) : (
                  <View
                    accessibilityElementsHidden
                    importantForAccessibility="no"
                    className="mr-2 h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: (isDark
                        ? DARK_STATUS_COLORS
                        : LIGHT_STATUS_COLORS)[reminder.status],
                    }}
                  />
                )}
                <Text className={`flex-1 text-sm ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>
                  {reminder.category.name}
                </Text>
              </View>
              <Text
                className="text-right text-sm font-medium"
                style={{
                  color: (isDark
                    ? DARK_STATUS_COLORS
                    : LIGHT_STATUS_COLORS)[reminder.status],
                }}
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

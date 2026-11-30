import { CalendarDays, ChevronRight } from 'lucide-react-native';
import { Pressable, Text, useColorScheme, View } from 'react-native';

import type { MaintenanceCategory, MaintenanceLog } from '../types/maintenance';
import { formatDate, formatOdo, formatVnd } from '../utils/formatters';

interface MaintenanceCardProps {
  log: MaintenanceLog;
  categories: readonly MaintenanceCategory[];
  onPress: () => void;
}

export function MaintenanceCard({
  log,
  categories,
  onPress,
}: MaintenanceCardProps) {
  const isDark = useColorScheme() !== 'light';
  const categoryNames = log.categoryIds.map(
    (categoryId) =>
      categories.find((category) => category.id === categoryId)?.name ??
      categoryId,
  );
  const items = [...categoryNames, ...(log.customItems ?? [])];

  return (
    <Pressable
      accessibilityHint="Mở chi tiết lần bảo dưỡng"
      accessibilityRole="button"
      className={`mb-3 min-h-[120px] rounded-xl border p-4 ${isDark ? 'border-slate-700 bg-slate-800 active:bg-slate-700' : 'border-slate-200 bg-white active:bg-slate-100'}`}
      onPress={onPress}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <CalendarDays color="#94A3B8" size={16} />
          <Text className={`ml-2 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {formatDate(log.date)}
          </Text>
        </View>
        <Text className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
          {formatOdo(log.odoKm)}
        </Text>
      </View>

      <View className="my-3 flex-row flex-wrap gap-1.5">
        {items.map((item, index) => (
          <View
            key={`${item}-${index}`}
            className="rounded-full bg-emerald-500/15 px-2.5 py-1"
          >
            <Text className="text-xs font-medium text-emerald-400">{item}</Text>
          </View>
        ))}
      </View>

      <View className="flex-row items-center justify-between">
        <Text
          className={`mr-3 flex-1 text-sm italic ${isDark ? 'text-slate-400' : 'text-slate-600'}`}
          numberOfLines={1}
        >
          {log.note || 'Không có ghi chú'}
        </Text>
        <View className="flex-row items-center">
          <Text className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
            {formatVnd(log.totalCost)}
          </Text>
          <ChevronRight className="ml-1" color="#64748B" size={16} />
        </View>
      </View>
    </Pressable>
  );
}

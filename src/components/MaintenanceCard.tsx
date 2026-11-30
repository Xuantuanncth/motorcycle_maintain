import { CalendarDays, ChevronRight } from 'lucide-react-native';
import { Pressable, Text, useColorScheme, View } from 'react-native';

import type { MaintenanceCategory, MaintenanceLog } from '../types/maintenance';
import { getCategoryTagStyles } from '../utils/categoryTagStyles';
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
  const isDark = useColorScheme() === 'dark';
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
      className={`mb-3 rounded-xl border p-4 ${isDark ? 'border-slate-700 bg-slate-800 active:bg-slate-700' : 'border-slate-200 bg-white active:bg-slate-50'}`}
      onPress={onPress}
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
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <CalendarDays color={isDark ? '#94A3B8' : '#475569'} size={17} />
          <Text className={`ml-2 text-sm font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {formatDate(log.date)}
          </Text>
        </View>
        <Text className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
          {formatOdo(log.odoKm)}
        </Text>
      </View>

      <View className="my-3 flex-row flex-wrap gap-2">
        {items.map((item, index) => (
          <CategoryTag key={`${item}-${index}`} isDark={isDark} name={item} />
        ))}
      </View>

      <View className="flex-row items-center justify-between">
        {log.note?.trim() ? (
          <Text
            className={`mr-3 flex-1 text-sm leading-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}
            numberOfLines={2}
          >
            {log.note}
          </Text>
        ) : (
          <View className="flex-1" />
        )}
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

function CategoryTag({
  isDark,
  name,
}: {
  isDark: boolean;
  name: string;
}) {
  const styles = getCategoryTagStyles(name, isDark);
  return (
    <View className={`rounded-full px-2.5 py-1.5 ${styles.containerClassName}`}>
      <Text className={`text-[13px] font-medium ${styles.textClassName}`}>
        {name}
      </Text>
    </View>
  );
}

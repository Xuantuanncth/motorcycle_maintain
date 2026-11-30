import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { MaintenanceCategory, MaintenanceLog } from '../types/maintenance';
import { getCategoryTagStyles } from '../utils/categoryTagStyles';
import { formatDate, formatOdo, formatVnd } from '../utils/formatters';

interface MaintenanceDetailModalProps {
  log: MaintenanceLog | null;
  categories: readonly MaintenanceCategory[];
  onClose: () => void;
  onEdit: (log: MaintenanceLog) => void;
  onDelete: (log: MaintenanceLog) => void;
}

export function MaintenanceDetailModal({
  log,
  categories,
  onClose,
  onEdit,
  onDelete,
}: MaintenanceDetailModalProps) {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const categoryNames =
    log?.categoryIds.map(
      (categoryId) =>
        categories.find((category) => category.id === categoryId)?.name ??
        categoryId,
    ) ?? [];
  const items = [...categoryNames, ...(log?.customItems ?? [])];

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={log !== null}
    >
      <View className="flex-1 justify-end bg-black/60">
        <Pressable
          accessibilityLabel="Đóng chi tiết"
          accessibilityRole="button"
          className="flex-1"
          onPress={onClose}
        />
        <View
          className={`max-h-[80%] rounded-t-3xl border-t px-5 pt-4 ${isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'}`}
          style={{ paddingBottom: Math.max(insets.bottom, 16) }}
        >
          <View className={`mb-5 self-center h-1.5 w-12 rounded-full ${isDark ? 'bg-slate-600' : 'bg-slate-300'}`} />
          <View className="mb-4 flex-row items-center gap-2">
            <Text
              className={`flex-1 text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}
              numberOfLines={1}
            >
              Chi tiết bảo dưỡng
            </Text>
            {log ? (
              <>
                <Pressable
                  accessibilityLabel="Sửa bản ghi bảo dưỡng"
                  accessibilityRole="button"
                  className="min-h-10 items-center justify-center rounded-lg border border-emerald-500/50 px-3"
                  onPress={() => onEdit(log)}
                >
                  <Text className={`text-sm font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                    Sửa
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityLabel="Xóa bản ghi bảo dưỡng"
                  accessibilityRole="button"
                  className="min-h-10 items-center justify-center rounded-lg border border-red-500/50 bg-red-500/10 px-3"
                  onPress={() => onDelete(log)}
                >
                  <Text className={`text-sm font-semibold ${isDark ? 'text-red-400' : 'text-red-600'}`}>
                    Xóa
                  </Text>
                </Pressable>
              </>
            ) : null}
          </View>
          <ScrollView
            className="shrink"
            contentContainerClassName="pb-2"
            showsVerticalScrollIndicator={false}
          >
            {log ? (
              <View className="mt-3 gap-4">
                <DetailRow
                  isDark={isDark}
                  label="Ngày bảo dưỡng"
                  value={formatDate(log.date)}
                  largeValue
                />
                <DetailRow
                  isDark={isDark}
                  label="Số ODO"
                  value={formatOdo(log.odoKm)}
                  largeValue
                />
                <View>
                  <Text className={`mb-2 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Hạng mục
                  </Text>
                  {items.length > 0 ? (
                    <View className="flex-row flex-wrap gap-2">
                      {items.map((item, index) => (
                        <CategoryTag
                          isDark={isDark}
                          key={`${item}-${index}`}
                          name={item}
                        />
                      ))}
                    </View>
                  ) : (
                    <Text className={`text-base ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Chưa có</Text>
                  )}
                </View>
                <DetailRow
                  isDark={isDark}
                  label="Tổng chi phí"
                  value={formatVnd(log.totalCost)}
                />
                {log.note?.trim() ? <View>
                  <Text className={`mb-1 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Ghi chú
                  </Text>
                  <Text className={`text-sm leading-5 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                    {log.note}
                  </Text>
                </View> : null}
              </View>
            ) : null}
          </ScrollView>
          <Pressable
            accessibilityRole="button"
            className="mt-3 min-h-[52px] items-center justify-center rounded-xl bg-emerald-500"
            onPress={onClose}
          >
            <Text className="font-bold text-white">OK</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function DetailRow({
  isDark,
  largeValue = false,
  label,
  value,
}: {
  isDark: boolean;
  largeValue?: boolean;
  label: string;
  value: string;
}) {
  return (
    <View>
      <Text className={`mb-1 text-sm font-medium ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
        {label}
      </Text>
      <Text className={`${largeValue ? 'text-lg' : 'text-base'} font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
        {value}
      </Text>
    </View>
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

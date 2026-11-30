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
  const isDark = useColorScheme() !== 'light';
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
          <View className="mb-5 self-center rounded-full bg-slate-600 h-1.5 w-12" />
          <ScrollView>
            <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Chi tiết bảo dưỡng
            </Text>
            {log ? (
              <View className="mt-5 gap-5">
                <DetailRow label="Ngày bảo dưỡng" value={formatDate(log.date)} />
                <DetailRow label="Số ODO" value={formatOdo(log.odoKm)} />
                <View>
                  <Text className="mb-2 text-sm text-slate-400">Hạng mục</Text>
                  {items.length > 0 ? (
                    <View className="flex-row flex-wrap gap-2">
                      {items.map((item, index) => (
                        <View
                          key={`${item}-${index}`}
                          className="rounded-full bg-emerald-500/15 px-3 py-1.5"
                        >
                          <Text className="text-sm font-medium text-emerald-400">
                            {item}
                          </Text>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text className={`text-base ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>Chưa có</Text>
                  )}
                </View>
                <DetailRow
                  label="Tổng chi phí"
                  value={formatVnd(log.totalCost)}
                />
                <View>
                  <Text className="mb-1 text-sm text-slate-400">Ghi chú</Text>
                  <Text className={`text-base leading-6 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                    {log.note || 'Không có ghi chú'}
                  </Text>
                </View>
              </View>
            ) : null}
          </ScrollView>
          {log ? (
            <View className="mt-6 flex-row gap-3">
              <Pressable
                accessibilityRole="button"
                className="min-h-[52px] flex-1 items-center justify-center rounded-xl border border-red-500/50 bg-red-500/10"
                onPress={() => onDelete(log)}
              >
                <Text className="font-bold text-red-400">Xóa</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                className="min-h-[52px] flex-1 items-center justify-center rounded-xl bg-emerald-500"
                onPress={() => onEdit(log)}
              >
                <Text className="font-bold text-white">Chỉnh sửa</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text className="mb-1 text-sm text-slate-400">{label}</Text>
      <Text className="text-base font-semibold text-slate-200">{value}</Text>
    </View>
  );
}

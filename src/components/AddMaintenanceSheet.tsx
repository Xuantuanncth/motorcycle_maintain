import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type {
  MaintenanceCategory,
  MaintenanceLog,
} from '../types/maintenance';
import { getCategoryTagStyles } from '../utils/categoryTagStyles';
import { formatOdo, isValidIsoDate } from '../utils/formatters';
import {
  getOdometerWarning,
  validateMaintenanceInput,
} from '../utils/maintenanceValidation';

interface AddMaintenanceSheetProps {
  visible: boolean;
  categories: readonly MaintenanceCategory[];
  logs: readonly MaintenanceLog[];
  log: MaintenanceLog | null;
  onClose: () => void;
  onSave: (log: MaintenanceLog) => Promise<void>;
}

function todayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

function formatDigits(value: string): string {
  if (!value) return '';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(
    Number(value),
  );
}

function isoToDate(value: string): Date {
  if (!isValidIsoDate(value)) return new Date();
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function dateToIso(value: Date): string {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function AddMaintenanceSheet({
  visible,
  categories,
  logs,
  log,
  onClose,
  onSave,
}: AddMaintenanceSheetProps) {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [odoInput, setOdoInput] = useState('');
  const [date, setDate] = useState(todayIso());
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [customItems, setCustomItems] = useState<string[]>([]);
  const [customItemInput, setCustomItemInput] = useState('');
  const [costInput, setCostInput] = useState('');
  const [note, setNote] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setOdoInput(log ? String(log.odoKm) : '');
    setDate(log?.date ?? todayIso());
    setSelectedCategoryIds(log ? [...log.categoryIds] : []);
    setCustomItems(log ? [...(log.customItems ?? [])] : []);
    setCustomItemInput('');
    setCostInput(log?.totalCost ? String(log.totalCost) : '');
    setNote(log?.note ?? '');
  }, [visible, log]);

  const odoKm = odoInput ? Number(odoInput) : null;
  const totalCost = costInput ? Number(costInput) : 0;
  const errors = useMemo(
    () =>
      validateMaintenanceInput(
        {
          odoKm,
          date,
          categoryIds: selectedCategoryIds,
          customItems,
          totalCost,
        },
        categories,
      ),
    [odoKm, date, selectedCategoryIds, customItems, totalCost, categories],
  );
  const canSave =
    odoKm !== null &&
    selectedCategoryIds.length + customItems.length > 0 &&
    Object.keys(errors).length === 0 &&
    !isSaving;
  const currentOdo = logs.reduce(
    (maximum, item) => Math.max(maximum, item.odoKm),
    0,
  );

  function toggleCategory(categoryId: string) {
    setSelectedCategoryIds((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    );
  }

  function addCustomItem() {
    const name = customItemInput.trim();
    if (!name) return;
    if (!customItems.some((item) => item.toLowerCase() === name.toLowerCase())) {
      setCustomItems((current) => [...current, name]);
    }
    setCustomItemInput('');
  }

  function onDateChange(_event: DateTimePickerEvent, selectedDate?: Date) {
    setShowDatePicker(false);
    if (selectedDate) setDate(dateToIso(selectedDate));
  }

  async function saveConfirmed() {
    if (!canSave || odoKm === null) return;

    const nextLog: MaintenanceLog = {
      id: log?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date,
      odoKm,
      categoryIds: selectedCategoryIds,
      customItems,
      totalCost,
      note: note.trim() || undefined,
      createdAt: log?.createdAt ?? Date.now(),
    };

    setIsSaving(true);
    try {
      await onSave(nextLog);
      onClose();
    } catch {
      Alert.alert(
        'Không thể lưu',
        'Không ghi được dữ liệu trên thiết bị. Hãy thử lại.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleSave() {
    if (!canSave || odoKm === null) return;
    const warning = getOdometerWarning(
      odoKm,
      date,
      log ? logs.filter((item) => item.id !== log.id) : logs,
    );
    if (!warning) {
      void saveConfirmed();
      return;
    }
    Alert.alert(warning, 'Bạn có muốn tiếp tục lưu bản ghi nhập bù không?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Lưu', onPress: () => void saveConfirmed() },
    ]);
  }

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View className="flex-1 justify-end bg-black/60">
        <Pressable
          accessibilityLabel="Đóng form bảo dưỡng"
          accessibilityRole="button"
          className="flex-1"
          onPress={onClose}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className={`rounded-t-3xl border-t px-5 pt-4 ${isDark ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'}`}
          style={{
            height: height < 700 ? '88%' : '82%',
            paddingBottom: Math.max(insets.bottom, 12),
          }}
        >
          <View className={`mb-3 self-center h-1.5 w-12 rounded-full ${isDark ? 'bg-slate-600' : 'bg-slate-300'}`} />
          <View className="mb-4 flex-row items-center justify-between">
            <Text className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {log ? 'Sửa bảo dưỡng' : 'Thêm bảo dưỡng'}
            </Text>
            <Pressable
              accessibilityLabel="Đóng"
              accessibilityRole="button"
              className={`h-10 w-10 items-center justify-center rounded-full ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}
              onPress={onClose}
            >
              <X color={isDark ? '#CBD5E1' : '#475569'} size={20} />
            </Pressable>
          </View>

          <ScrollView
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerClassName="pb-8"
          >
            <Text className={`mb-2 text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Số ODO (km)</Text>
            <TextInput
              accessibilityLabel="Số ODO"
              className={`rounded-xl border px-4 py-3 text-xl font-bold ${isDark ? 'border-slate-700 bg-slate-800 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
              keyboardType="number-pad"
              onChangeText={(value) => setOdoInput(digitsOnly(value))}
              placeholder="0"
              placeholderTextColor="#64748B"
              value={odoInput ? formatDigits(odoInput) : ''}
            />
            <Text className={`mt-1.5 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Lần gần nhất: {formatOdo(currentOdo)}
            </Text>

            <Text className={`mb-2 mt-5 text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Hạng mục
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {categories.map((category) => {
                const selected = selectedCategoryIds.includes(category.id);
                const tagStyles = getCategoryTagStyles(category.name, isDark);
                return (
                  <Pressable
                    accessibilityRole="button"
                    key={category.id}
                    className={`min-h-[40px] justify-center rounded-xl border px-3.5 ${
                      selected
                        ? 'border-emerald-500 bg-emerald-500'
                        : `border-transparent ${tagStyles.containerClassName}`
                    }`}
                    onPress={() => toggleCategory(category.id)}
                  >
                    <Text
                      className={`text-[13px] font-medium ${
                        selected
                          ? 'text-white'
                          : tagStyles.textClassName
                      }`}
                    >
                      {selected ? '✓ ' : ''}{category.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View className="mt-3 flex-row gap-2">
              <TextInput
                accessibilityLabel="Tên hạng mục phát sinh"
                className={`flex-1 rounded-xl border px-3.5 py-3 ${isDark ? 'border-slate-700 bg-slate-800 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
                onChangeText={setCustomItemInput}
                onSubmitEditing={addCustomItem}
                placeholder="+ Thêm mục khác"
                placeholderTextColor="#64748B"
                returnKeyType="done"
                value={customItemInput}
              />
              <Pressable
                accessibilityRole="button"
                className={`min-h-[48px] items-center justify-center rounded-xl px-4 ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}
                onPress={addCustomItem}
              >
                <Text className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Thêm</Text>
              </Pressable>
            </View>
            {customItems.length > 0 ? (
              <View className="mt-3 flex-row flex-wrap gap-2">
                {customItems.map((item) => (
                  <Pressable
                    accessibilityRole="button"
                    key={item}
                    className="min-h-[40px] justify-center rounded-xl border border-emerald-500 bg-emerald-500 px-2.5 py-1.5"
                    onPress={() =>
                      setCustomItems((current) =>
                        current.filter((value) => value !== item),
                      )
                    }
                  >
                    <Text className="text-[13px] font-medium text-white">
                      ✓ {item} ×
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            {errors.categories ? (
              <Text className="mt-2 text-sm text-red-400">{errors.categories}</Text>
            ) : null}

            <View className="mt-5 flex-row gap-3">
              <View className="flex-1">
                <Text className={`mb-2 text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  Chi phí (VNĐ)
                </Text>
                <TextInput
                  accessibilityLabel="Tổng chi phí"
                  className={`rounded-xl border px-3.5 py-3 ${isDark ? 'border-slate-700 bg-slate-800 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
                  keyboardType="number-pad"
                  onChangeText={(value) => setCostInput(digitsOnly(value))}
                  placeholder="0"
                  placeholderTextColor="#64748B"
                  value={costInput ? formatDigits(costInput) : ''}
                />
              </View>
              <View className="flex-1">
                <Text className={`mb-2 text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  Ngày bảo dưỡng
                </Text>
                <Pressable
                  accessibilityRole="button"
                  className={`min-h-[48px] justify-center rounded-xl border px-3.5 ${isDark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-white'}`}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text className={isDark ? 'text-white' : 'text-slate-900'}>
                    {date.split('-').reverse().join('/')}
                  </Text>
                </Pressable>
              </View>
            </View>
            {errors.totalCost ? (
              <Text className="mt-2 text-sm text-red-400">{errors.totalCost}</Text>
            ) : null}

            <Text className={`mb-2 mt-5 text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Ghi chú
            </Text>
            <TextInput
              accessibilityLabel="Ghi chú"
              className={`min-h-[88px] rounded-xl border px-3.5 py-3 ${isDark ? 'border-slate-700 bg-slate-800 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
              multiline
              onChangeText={setNote}
              placeholder="Loại nhớt, tên cửa hàng..."
              placeholderTextColor="#64748B"
              textAlignVertical="top"
              value={note}
            />

            <Pressable
              accessibilityRole="button"
              className={`mt-6 w-full items-center rounded-xl bg-emerald-500 py-4 ${
                canSave ? '' : 'opacity-50'
              }`}
              disabled={!canSave}
              onPress={handleSave}
            >
              <Text className="font-bold text-white">
                {isSaving ? 'Đang lưu...' : log ? 'Lưu thay đổi' : 'Lưu bảo dưỡng'}
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>

      {showDatePicker ? (
        <DateTimePicker
          mode="date"
          onChange={onDateChange}
          value={isoToDate(date)}
        />
      ) : null}
    </Modal>
  );
}

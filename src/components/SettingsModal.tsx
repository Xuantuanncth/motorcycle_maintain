import { Plus, Trash2, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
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
import { validateCategoryCycleKm } from '../utils/maintenanceValidation';

interface SettingsModalProps {
  visible: boolean;
  categories: readonly MaintenanceCategory[];
  logs: readonly MaintenanceLog[];
  onClose: () => void;
  onSave: (categories: MaintenanceCategory[]) => Promise<void>;
}

function cloneCategories(
  categories: readonly MaintenanceCategory[],
): MaintenanceCategory[] {
  return categories.map((category) => ({ ...category }));
}

function createCategoryId(name: string): string {
  const base = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || 'hang-muc'}-${Date.now()}`;
}

export function SettingsModal({
  visible,
  categories,
  logs,
  onClose,
  onSave,
}: SettingsModalProps) {
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [draftCategories, setDraftCategories] = useState<MaintenanceCategory[]>(
    [],
  );
  const [newName, setNewName] = useState('');
  const [newCycleKm, setNewCycleKm] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setDraftCategories(cloneCategories(categories));
      setNewName('');
      setNewCycleKm('');
    }
  }, [visible, categories]);

  function updateCategory(
    categoryId: string,
    field: 'name' | 'cycleKm',
    value: string,
  ) {
    setDraftCategories((current) =>
      current.map((category) =>
        category.id === categoryId
          ? field === 'name'
            ? { ...category, name: value }
            : { ...category, cycleKm: value ? Number(value) : 0 }
          : category,
      ),
    );
  }

  function isCategoryUsed(categoryId: string): boolean {
    return logs.some((log) => log.categoryIds.includes(categoryId));
  }

  function requestDelete(category: MaintenanceCategory) {
    if (isCategoryUsed(category.id)) {
      Alert.alert(
        'Không thể xóa',
        'Hạng mục đang được dùng trong lịch sử bảo dưỡng.',
      );
      return;
    }

    Alert.alert(
      'Xóa hạng mục?',
      `Xóa "${category.name}" khỏi danh mục.`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () =>
            setDraftCategories((current) =>
              current.filter((item) => item.id !== category.id),
            ),
        },
      ],
    );
  }

  function addCategory() {
    const name = newName.trim();
    const cycleKm = newCycleKm ? Number(newCycleKm) : 0;
    if (!name) {
      Alert.alert('Thiếu tên hạng mục', 'Nhập tên hạng mục cần thêm.');
      return;
    }
    if (
      draftCategories.some(
        (category) =>
          category.name.trim().toLowerCase() === name.toLowerCase(),
      )
    ) {
      Alert.alert('Hạng mục trùng', 'Tên hạng mục này đã tồn tại.');
      return;
    }
    const cycleError = validateCategoryCycleKm(cycleKm);
    if (cycleError) {
      Alert.alert('Chu kỳ không hợp lệ', cycleError);
      return;
    }
    setDraftCategories((current) => [
      ...current,
      { id: createCategoryId(name), name, cycleKm },
    ]);
    setNewName('');
    setNewCycleKm('');
  }

  async function save() {
    const invalidName = draftCategories.find(
      (category) => !category.name.trim(),
    );
    if (invalidName) {
      Alert.alert('Thiếu tên hạng mục', 'Tên hạng mục không được để trống.');
      return;
    }

    const normalizedNames = draftCategories.map((category) =>
      category.name.trim().toLowerCase(),
    );
    if (
      new Set(normalizedNames).size !== normalizedNames.length
    ) {
      Alert.alert('Hạng mục trùng', 'Không được có tên hạng mục trùng nhau.');
      return;
    }

    const invalidCycle = draftCategories.find(
      (category) => validateCategoryCycleKm(category.cycleKm) !== null,
    );
    if (invalidCycle) {
      Alert.alert(
        'Chu kỳ không hợp lệ',
        validateCategoryCycleKm(invalidCycle.cycleKm) ?? 'Chu kỳ không hợp lệ.',
      );
      return;
    }

    const nextCategories = draftCategories.map((category) => ({
      ...category,
      name: category.name.trim(),
    }));
    setIsSaving(true);
    try {
      await onSave(nextCategories);
      onClose();
    } catch {
      Alert.alert(
        'Không thể lưu',
        'Không ghi được cấu hình trên thiết bị. Hãy thử lại.',
      );
    } finally {
      setIsSaving(false);
    }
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
          accessibilityLabel="Đóng cài đặt"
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
              Cài đặt hạng mục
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
            contentContainerClassName="pb-8"
          >
            {draftCategories.map((category) => (
              <View
                key={category.id}
                className={`mb-3 rounded-xl border p-3 ${isDark ? 'border-slate-700 bg-slate-800' : 'border-slate-200 bg-slate-50'}`}
              >
                <View className="flex-row items-center gap-2">
                  <View className="flex-1">
                    <Text className={`mb-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Tên hạng mục</Text>
                    <TextInput
                      accessibilityLabel={`Tên hạng mục ${category.name}`}
                      className={`rounded-lg border px-3 py-2.5 ${isDark ? 'border-slate-700 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-900'}`}
                      onChangeText={(value) =>
                        updateCategory(category.id, 'name', value)
                      }
                      value={category.name}
                    />
                  </View>
                  <Pressable
                    accessibilityLabel={`Xóa ${category.name}`}
                    accessibilityRole="button"
                    className="mt-5 h-11 w-11 items-center justify-center rounded-lg bg-red-500/10"
                    onPress={() => requestDelete(category)}
                  >
                    <Trash2 color="#F87171" size={19} />
                  </Pressable>
                </View>
                <View className="mt-3">
                  <Text className={`mb-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Chu kỳ (km, 0 = không nhắc)
                  </Text>
                  <TextInput
                    accessibilityLabel={`Chu kỳ km của ${category.name}`}
                    className={`rounded-lg border px-3 py-2.5 ${isDark ? 'border-slate-700 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-900'}`}
                    keyboardType="number-pad"
                    onChangeText={(value) =>
                      updateCategory(
                        category.id,
                        'cycleKm',
                        value.replace(/\D/g, ''),
                      )
                    }
                    value={String(category.cycleKm)}
                  />
                </View>
              </View>
            ))}

            <View             className={`mt-2 rounded-xl border border-dashed p-3 ${isDark ? 'border-slate-700' : 'border-slate-300'}`}>
              <Text className={`mb-3 font-semibold ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>
                Thêm hạng mục
              </Text>
              <TextInput
                accessibilityLabel="Tên hạng mục mới"
                className={`rounded-lg border px-3 py-3 ${isDark ? 'border-slate-700 bg-slate-800 text-white' : 'border-slate-300 bg-white text-slate-900'}`}
                onChangeText={setNewName}
                placeholder="Tên hạng mục"
                placeholderTextColor="#64748B"
                value={newName}
              />
              <TextInput
                accessibilityLabel="Chu kỳ km hạng mục mới"
                className={`mt-3 rounded-lg border px-3 py-3 ${isDark ? 'border-slate-700 bg-slate-800 text-white' : 'border-slate-300 bg-white text-slate-900'}`}
                keyboardType="number-pad"
                onChangeText={(value) => setNewCycleKm(value.replace(/\D/g, ''))}
                placeholder="Chu kỳ km (0 = không nhắc)"
                placeholderTextColor="#64748B"
                value={newCycleKm}
              />
              <Pressable
                accessibilityRole="button"
                className={`mt-3 min-h-[48px] flex-row items-center justify-center rounded-xl ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}
                onPress={addCategory}
              >
                <Plus color="#FFFFFF" size={19} />
                <Text className={`ml-2 font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Thêm mục</Text>
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              className={`mt-5 min-h-[52px] items-center justify-center rounded-xl bg-emerald-500 ${
                isSaving ? 'opacity-50' : ''
              }`}
              disabled={isSaving}
              onPress={() => void save()}
            >
              <Text className="font-bold text-white">
                {isSaving ? 'Đang lưu...' : 'Lưu cài đặt'}
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

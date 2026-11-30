import { useEffect, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { Plus } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from './src/components/Header';
import { MaintenanceCard } from './src/components/MaintenanceCard';
import { MaintenanceDetailModal } from './src/components/MaintenanceDetailModal';
import { AddMaintenanceSheet } from './src/components/AddMaintenanceSheet';
import { ReminderSummaryCard } from './src/components/ReminderSummaryCard';
import { SettingsModal } from './src/components/SettingsModal';
import { useMaintenanceStore } from './src/store/useMaintenanceStore';
import type {
  AppBackupData,
  MaintenanceCategory,
  MaintenanceLog,
} from './src/types/maintenance';
import { calculateReminders, getCurrentMaxOdo } from './src/utils/reminderEngine';
import {
  exportBackupData,
  mergeBackupData,
  pickBackupJson,
} from './src/utils/backupService';

export default function App() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const isDark = colorScheme === 'dark';
  const { data, error, isLoading, reload, saveData } = useMaintenanceStore();
  const [selectedLog, setSelectedLog] = useState<MaintenanceLog | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [editingLog, setEditingLog] = useState<MaintenanceLog | null>(null);
  const [settingsVisible, setSettingsVisible] = useState(false);

  useEffect(() => {
    void reload();
  }, [reload]);

  const sortedLogs = useMemo(
    () =>
      data
        ? [...data.logs].sort(
            (first, second) =>
              second.date.localeCompare(first.date) ||
              second.odoKm - first.odoKm ||
              second.createdAt - first.createdAt,
          )
        : [],
    [data],
  );
  const reminders = useMemo(
    () => (data ? calculateReminders(data.categories, data.logs) : []),
    [data],
  );
  const currentOdo = useMemo(() => getCurrentMaxOdo(sortedLogs), [sortedLogs]);
  const totalCost = useMemo(
    () => sortedLogs.reduce((total, log) => total + log.totalCost, 0),
    [sortedLogs],
  );

  function openAddSheet() {
    setEditingLog(null);
    setSheetVisible(true);
  }

  function openEditSheet(log: MaintenanceLog) {
    setSelectedLog(null);
    setEditingLog(log);
    setSheetVisible(true);
  }

  async function saveLog(nextLog: MaintenanceLog) {
    if (!data) return;
    const exists = data.logs.some((log) => log.id === nextLog.id);
    const nextLogs = exists
      ? data.logs.map((log) => (log.id === nextLog.id ? nextLog : log))
      : [nextLog, ...data.logs];
    await saveData({
      ...data,
      exportedAt: new Date().toISOString(),
      logs: nextLogs,
    });
  }

  function deleteLog(log: MaintenanceLog) {
    Alert.alert(
      'Xóa bản ghi?',
      'Lịch bảo dưỡng này sẽ bị xóa khỏi thiết bị.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            if (!data) return;
            void saveData({
              ...data,
              exportedAt: new Date().toISOString(),
              logs: data.logs.filter((item) => item.id !== log.id),
            })
              .then(() => setSelectedLog(null))
              .catch(() =>
                Alert.alert(
                  'Không thể xóa',
                  'Không ghi được dữ liệu trên thiết bị. Hãy thử lại.',
                ),
              );
          },
        },
      ],
    );
  }

  async function saveCategories(
    nextCategories: MaintenanceCategory[],
  ) {
    if (!data) return;
    await saveData({
      ...data,
      exportedAt: new Date().toISOString(),
      categories: nextCategories,
    });
  }

  function openBackupMenu() {
    Alert.alert('Sao lưu dữ liệu', 'Chọn thao tác dữ liệu JSON.', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xuất JSON', onPress: () => void handleExport() },
      { text: 'Phục hồi JSON', onPress: () => void handleImport() },
    ]);
  }

  async function handleExport() {
    if (!data) return;
    try {
      await exportBackupData(data);
    } catch (error) {
      Alert.alert(
        'Không thể xuất',
        error instanceof Error ? error.message : 'Thao tác xuất dữ liệu thất bại.',
      );
    }
  }

  async function handleImport() {
    if (!data) return;
    try {
      const imported = await pickBackupJson();
      Alert.alert(
        'Cách phục hồi',
        'Ghi đè thay toàn bộ dữ liệu hiện tại hoặc gộp dữ liệu mới?',
        [
          { text: 'Hủy', style: 'cancel' },
          {
            text: 'Ghi đè',
            style: 'destructive',
            onPress: () =>
              void saveImportedData({
                ...imported,
                exportedAt: new Date().toISOString(),
              }),
          },
          {
            text: 'Gộp',
            onPress: () =>
              void saveImportedData(mergeBackupData(data, imported)),
          },
        ],
      );
    } catch (error) {
      if (error instanceof Error && error.message === 'PICK_CANCELLED') return;
      Alert.alert(
        'Không thể phục hồi',
        error instanceof Error ? error.message : 'Thao tác đọc tệp thất bại.',
      );
    }
  }

  async function saveImportedData(nextData: AppBackupData) {
    try {
      await saveData(nextData);
      Alert.alert('Hoàn tất', 'Dữ liệu đã được phục hồi.');
    } catch (error) {
      Alert.alert(
        'Không thể lưu',
        error instanceof Error ? error.message : 'Không ghi được dữ liệu.',
      );
    }
  }

  if (isLoading) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} className={`flex-1 items-center justify-center ${isDark ? 'bg-slate-950' : 'bg-[#F4F6F8]'}`}>
        <ActivityIndicator color="#10B981" />
        <Text className={`mt-3 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>Đang tải dữ liệu MotoCare...</Text>
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </SafeAreaView>
    );
  }

  if (error || !data) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} className={`flex-1 items-center justify-center px-6 ${isDark ? 'bg-slate-950' : 'bg-[#F4F6F8]'}`}>
        <Text className="text-center text-base text-red-400">
          Không thể tải dữ liệu: {error?.message ?? 'Không có dữ liệu.'}
        </Text>
        <Pressable
          accessibilityRole="button"
          className="mt-5 rounded-xl bg-emerald-500 px-5 py-3"
          onPress={() => void reload()}
        >
          <Text className="font-semibold text-white">Thử lại</Text>
        </Pressable>
        <StatusBar style={isDark ? 'light' : 'dark'} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className={`flex-1 ${isDark ? 'bg-slate-950' : 'bg-[#F4F6F8]'}`}>
      <FlatList
        className="flex-1"
        contentContainerClassName="px-5 pb-24"
        data={sortedLogs}
        keyExtractor={(log) => log.id}
        ListEmptyComponent={
          <View className={`items-center rounded-xl border border-dashed px-5 py-8 ${isDark ? 'border-slate-700' : 'border-slate-300'}`}>
            <Text className={`text-center text-base font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
              Chưa có lịch sử bảo dưỡng
            </Text>
            <Text className={`mt-2 text-center text-sm leading-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Các lần bảo dưỡng đã ghi nhận sẽ hiển thị tại đây.
            </Text>
          </View>
        }
        ListHeaderComponent={
          <View>
            <Header
              onBackupPress={openBackupMenu}
              onSettingsPress={() => setSettingsVisible(true)}
            />
            <ReminderSummaryCard
              currentOdo={currentOdo}
              totalCost={totalCost}
              reminders={reminders}
            />
            <Text className={`mb-3 text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Lịch sử bảo dưỡng
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <MaintenanceCard
            categories={data.categories}
            log={item}
            onPress={() => setSelectedLog(item)}
          />
        )}
      />
      <MaintenanceDetailModal
        categories={data.categories}
        log={selectedLog}
        onClose={() => setSelectedLog(null)}
        onDelete={deleteLog}
        onEdit={openEditSheet}
      />
      <Pressable
        accessibilityLabel="Thêm bảo dưỡng"
        accessibilityRole="button"
        className="absolute self-center flex-row items-center rounded-full bg-emerald-500 px-6 py-3.5 shadow-lg"
        style={{ bottom: Math.max(insets.bottom, 16) }}
        onPress={openAddSheet}
      >
        <Plus color="#FFFFFF" size={20} />
        <Text className="ml-2 font-bold text-base text-white">Bảo dưỡng</Text>
      </Pressable>
      <AddMaintenanceSheet
        categories={data.categories}
        log={editingLog}
        logs={data.logs}
        onClose={() => {
          setSheetVisible(false);
          setEditingLog(null);
        }}
        onSave={saveLog}
        visible={sheetVisible}
      />
      <SettingsModal
        categories={data.categories}
        logs={data.logs}
        onClose={() => setSettingsVisible(false)}
        onSave={saveCategories}
        visible={settingsVisible}
      />
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </SafeAreaView>
  );
}

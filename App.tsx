import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { useMaintenanceStore } from './src/store/useMaintenanceStore';

export default function App() {
  const { data, error, isLoading, reload } = useMaintenanceStore();

  useEffect(() => {
    void reload();
  }, [reload]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-950">
        <ActivityIndicator color="#10B981" />
        <Text className="mt-3 text-slate-300">Đang tải dữ liệu MotoCare...</Text>
        <StatusBar style="light" />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-950 px-6">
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
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <View className="flex-1 items-center justify-center bg-slate-950 px-6">
      <Text className="text-3xl font-bold text-emerald-500">MotoCare</Text>
      <Text className="mt-3 text-center text-base text-slate-300">
        {data.categories.length} hạng mục bảo dưỡng đã sẵn sàng
      </Text>
      <StatusBar style="light" />
    </View>
  );
}

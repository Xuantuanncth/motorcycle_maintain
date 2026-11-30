import { DatabaseBackup, Settings, Wrench } from 'lucide-react-native';
import { Pressable, Text, useColorScheme, View } from 'react-native';

interface HeaderProps {
  onSettingsPress: () => void;
  onBackupPress: () => void;
}

export function Header({ onSettingsPress, onBackupPress }: HeaderProps) {
  const isDark = useColorScheme() === 'dark';
  return (
    <View className="mb-5 h-14 flex-row items-center justify-between">
      <View className="flex-row items-center">
        <Wrench color="#10B981" size={23} strokeWidth={2.5} />
        <Text className={`ml-2 text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>MotoCare</Text>
      </View>
      <View className="flex-row gap-2">
        <Pressable
          accessibilityLabel="Sao lưu và phục hồi dữ liệu"
          accessibilityRole="button"
          className={`h-10 w-10 items-center justify-center rounded-full ${isDark ? 'bg-slate-800' : 'bg-white'}`}
          onPress={onBackupPress}
        >
          <DatabaseBackup color={isDark ? '#CBD5E1' : '#475569'} size={19} />
        </Pressable>
        <Pressable
          accessibilityLabel="Cài đặt chu kỳ bảo dưỡng"
          accessibilityRole="button"
          className={`h-10 w-10 items-center justify-center rounded-full ${isDark ? 'bg-slate-800' : 'bg-white'}`}
          onPress={onSettingsPress}
        >
          <Settings color={isDark ? '#CBD5E1' : '#475569'} size={19} />
        </Pressable>
      </View>
    </View>
  );
}

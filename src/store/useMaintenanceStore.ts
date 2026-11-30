import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useState } from 'react';

import { DEFAULT_CATEGORIES } from '../constants/defaultCategories';
import type {
  AppBackupData,
  MaintenanceCategory,
  MaintenanceLog,
} from '../types/maintenance';

export const MAINTENANCE_STORAGE_KEY = '@motocare_data_v1';

export interface MaintenanceStore {
  data: AppBackupData | null;
  isLoading: boolean;
  error: Error | null;
  reload: () => Promise<void>;
  saveData: (data: AppBackupData) => Promise<void>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isMaintenanceCategory(value: unknown): value is MaintenanceCategory {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.cycleKm === 'number' &&
    Number.isFinite(value.cycleKm) &&
    value.cycleKm >= 0 &&
    (value.color === undefined || typeof value.color === 'string')
  );
}

function isMaintenanceLog(value: unknown): value is MaintenanceLog {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.date === 'string' &&
    typeof value.odoKm === 'number' &&
    Number.isFinite(value.odoKm) &&
    value.odoKm >= 0 &&
    isStringArray(value.categoryIds) &&
    (value.customItems === undefined || isStringArray(value.customItems)) &&
    typeof value.totalCost === 'number' &&
    Number.isFinite(value.totalCost) &&
    value.totalCost >= 0 &&
    (value.note === undefined || typeof value.note === 'string') &&
    typeof value.createdAt === 'number' &&
    Number.isFinite(value.createdAt)
  );
}

export function isAppBackupData(value: unknown): value is AppBackupData {
  return (
    isRecord(value) &&
    typeof value.version === 'string' &&
    typeof value.exportedAt === 'string' &&
    Array.isArray(value.categories) &&
    value.categories.every(isMaintenanceCategory) &&
    Array.isArray(value.logs) &&
    value.logs.every(isMaintenanceLog)
  );
}

function createInitialData(): AppBackupData {
  return {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    logs: [],
  };
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

export function useMaintenanceStore(): MaintenanceStore {
  const [data, setData] = useState<AppBackupData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const storedValue = await AsyncStorage.getItem(MAINTENANCE_STORAGE_KEY);
      if (storedValue === null) {
        const initialData = createInitialData();
        await AsyncStorage.setItem(
          MAINTENANCE_STORAGE_KEY,
          JSON.stringify(initialData),
        );
        setData(initialData);
        return;
      }

      const parsedValue: unknown = JSON.parse(storedValue);
      if (!isAppBackupData(parsedValue)) {
        throw new Error('Dữ liệu MotoCare đã lưu không đúng định dạng.');
      }

      setData(parsedValue);
    } catch (loadError) {
      setError(toError(loadError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveData = useCallback(async (nextData: AppBackupData) => {
    if (!isAppBackupData(nextData)) {
      const validationError = new Error('Dữ liệu MotoCare không hợp lệ.');
      setError(validationError);
      throw validationError;
    }

    try {
      await AsyncStorage.setItem(
        MAINTENANCE_STORAGE_KEY,
        JSON.stringify(nextData),
      );
      setData(nextData);
      setError(null);
    } catch (saveError) {
      const storeError = toError(saveError);
      setError(storeError);
      throw storeError;
    }
  }, []);

  return { data, isLoading, error, reload, saveData };
}

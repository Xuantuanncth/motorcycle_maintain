import * as DocumentPicker from 'expo-document-picker';
import { File as ExpoFile } from 'expo-file-system';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

import type {
  AppBackupData,
  MaintenanceCategory,
  MaintenanceLog,
} from '../types/maintenance';
import { isValidIsoDate } from './formatters';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isCategory(value: unknown): value is MaintenanceCategory {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.cycleKm === 'number' &&
    Number.isInteger(value.cycleKm) &&
    value.cycleKm >= 0 &&
    (value.color === undefined || typeof value.color === 'string')
  );
}

function normalizeLog(value: unknown): MaintenanceLog | null {
  if (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.date === 'string' &&
    isValidIsoDate(value.date) &&
    typeof value.odoKm === 'number' &&
    Number.isInteger(value.odoKm) &&
    value.odoKm >= 0 &&
    isStringArray(value.categoryIds) &&
    (value.customItems === undefined || isStringArray(value.customItems)) &&
    typeof value.totalCost === 'number' &&
    Number.isInteger(value.totalCost) &&
    value.totalCost >= 0 &&
    (value.note === undefined || typeof value.note === 'string') &&
    (typeof value.createdAt === 'number' ||
      (typeof value.createdAt === 'string' &&
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(
          value.createdAt,
        ))) &&
    Number.isFinite(
      typeof value.createdAt === 'string'
        ? Date.parse(value.createdAt)
        : value.createdAt,
    )
  ) {
    return {
      id: value.id,
      date: value.date,
      odoKm: value.odoKm,
      categoryIds: value.categoryIds,
      customItems: value.customItems,
      totalCost: value.totalCost,
      note: value.note,
      createdAt:
        typeof value.createdAt === 'string'
          ? Date.parse(value.createdAt)
          : value.createdAt,
    };
  }

  return null;
}

export function parseBackupJson(content: string): AppBackupData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Tệp JSON không đúng cú pháp.');
  }

  if (
    !isRecord(parsed) ||
    parsed.version !== '1.0' ||
    typeof parsed.exportedAt !== 'string' ||
    !Array.isArray(parsed.categories) ||
    !parsed.categories.every(isCategory) ||
    !Array.isArray(parsed.logs) ||
    parsed.logs.some((log) => normalizeLog(log) === null)
  ) {
    throw new Error(
      'Tệp sao lưu không hợp lệ hoặc không đúng phiên bản MotoCare 1.0.',
    );
  }

  const categoryIds = parsed.categories.map((category) => category.id);
  if (new Set(categoryIds).size !== categoryIds.length) {
    throw new Error('Tệp sao lưu chứa hạng mục trùng ID.');
  }

  const normalizedLogs = parsed.logs
    .map(normalizeLog)
    .filter((log): log is MaintenanceLog => log !== null);
  const logIds = normalizedLogs.map((log) => log.id);
  if (new Set(logIds).size !== logIds.length) {
    throw new Error('Tệp sao lưu chứa bản ghi trùng ID.');
  }

  const categoryIdSet = new Set(categoryIds);
  const danglingLog = normalizedLogs.find((log) =>
    log.categoryIds.some((categoryId) => !categoryIdSet.has(categoryId)),
  );
  if (danglingLog) {
    throw new Error(
      'Tệp sao lưu chứa bản ghi tham chiếu hạng mục không tồn tại.',
    );
  }

  return {
    version: parsed.version,
    exportedAt: parsed.exportedAt,
    categories: parsed.categories,
    logs: normalizedLogs,
  };
}

export function mergeBackupData(
  current: AppBackupData,
  imported: AppBackupData,
): AppBackupData {
  const categoryById = new Map(
    current.categories.map((category) => [category.id, category]),
  );
  const categories = [
    ...current.categories,
    ...imported.categories.filter(
      (category) => !categoryById.has(category.id),
    ),
  ];

  const currentLogIds = new Set(current.logs.map((log) => log.id));
  const logs = [
    ...current.logs,
    ...imported.logs.filter((log) => !currentLogIds.has(log.id)),
  ];

  return {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    categories,
    logs,
  };
}

export async function exportBackupData(data: AppBackupData): Promise<string> {
  const backup: AppBackupData = {
    ...data,
    version: '1.0',
    exportedAt: new Date().toISOString(),
  };
  const directory =
    FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
  if (!directory) {
    throw new Error('Thiết bị không cung cấp thư mục tệp.');
  }

  const date = new Date();
  const dateStamp =
    `${date.getFullYear()}` +
    String(date.getMonth() + 1).padStart(2, '0') +
    String(date.getDate()).padStart(2, '0');
  const fileUri = `${directory}motocare_backup_${dateStamp}.json`;
  await FileSystem.writeAsStringAsync(
    fileUri,
    JSON.stringify(backup, null, 2),
    { encoding: FileSystem.EncodingType.UTF8 },
  );

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Thiết bị không hỗ trợ chia sẻ tệp.');
  }
  await Sharing.shareAsync(fileUri, {
    mimeType: 'application/json',
    dialogTitle: 'Sao lưu dữ liệu MotoCare',
  });
  return fileUri;
}

export async function pickBackupJson(): Promise<AppBackupData> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: false,
    multiple: false,
  });
  if (result.canceled) {
    throw new Error('PICK_CANCELLED');
  }

  const asset = result.assets[0];
  if (!asset) {
    throw new Error('Không tìm thấy tệp đã chọn.');
  }
  let content: string;
  try {
    content = await new ExpoFile(asset.uri).text();
  } catch (error) {
    const reason = error instanceof Error ? ` ${error.message}` : '';
    throw new Error(
      `Không thể đọc tệp đã chọn. Hãy chọn lại tệp JSON và thử lại.${reason}`,
    );
  }
  return parseBackupJson(content);
}

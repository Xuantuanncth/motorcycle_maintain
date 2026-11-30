const integerFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

export function formatOdo(value: number): string {
  assertNonNegativeInteger(value, 'ODO');
  return `${integerFormatter.format(value)} km`;
}

export function formatVnd(value: number): string {
  assertNonNegativeInteger(value, 'Chi phí');
  return `${integerFormatter.format(value)} đ`;
}

export function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1) {
    return false;
  }

  const parsedDate = new Date(0);
  parsedDate.setUTCHours(0, 0, 0, 0);
  parsedDate.setUTCFullYear(year, month - 1, day);

  return (
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day
  );
}

export function formatDate(value: string): string {
  if (!isValidIsoDate(value)) {
    throw new RangeError(`Ngày không hợp lệ: ${value}`);
  }

  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

function assertNonNegativeInteger(value: number, field: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${field} phải là số nguyên không âm.`);
  }
}

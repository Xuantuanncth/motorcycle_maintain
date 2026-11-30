export interface CategoryTagStyles {
  containerClassName: string;
  textClassName: string;
}

export function getCategoryTagStyles(
  name: string,
  isDark: boolean,
): CategoryTagStyles {
  const normalizedName = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (/\bnhot\b/.test(normalizedName)) {
    return {
      containerClassName: isDark ? 'bg-emerald-500/15' : 'bg-emerald-50',
      textClassName: isDark ? 'text-emerald-300' : 'text-emerald-700',
    };
  }

  if (/ve sinh|dong co|buong dot|cvt|noi xe/.test(normalizedName)) {
    return {
      containerClassName: isDark ? 'bg-sky-500/15' : 'bg-sky-50',
      textClassName: isDark ? 'text-sky-300' : 'text-sky-700',
    };
  }

  if (/lop|bugi|phanh|thang|curoa|day curoa/.test(normalizedName)) {
    return {
      containerClassName: isDark ? 'bg-amber-500/15' : 'bg-amber-50',
      textClassName: isDark ? 'text-amber-300' : 'text-amber-800',
    };
  }

  return {
    containerClassName: isDark ? 'bg-emerald-500/15' : 'bg-emerald-50',
    textClassName: isDark ? 'text-emerald-300' : 'text-emerald-700',
  };
}

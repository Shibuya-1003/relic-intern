import type { YearMonth } from '../types/career';

export type EraMode = 'seireki' | 'wareki';

export function parseYM(ym: YearMonth | null | undefined): { year: number; month: number } | null {
  if (!ym) return null;
  const m = /^(\d{4})-(\d{1,2})$/.exec(ym);
  if (!m) return null;
  return { year: Number(m[1]), month: Number(m[2]) };
}

export function toYM(year: number, month: number): YearMonth {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function currentYM(): YearMonth {
  const d = new Date();
  return toYM(d.getFullYear(), d.getMonth() + 1);
}

/** 年月の比較（null は最も古い扱い） */
export function compareYM(a: YearMonth | null, b: YearMonth | null): number {
  return (a ?? '').localeCompare(b ?? '');
}

const ERAS = [
  { name: '令和', start: { year: 2019, month: 5 } },
  { name: '平成', start: { year: 1989, month: 1 } },
  { name: '昭和', start: { year: 1926, month: 12 } },
];

/** 西暦年月 → 和暦年（例：令和5年）。月単位で判定するため改元月は新元号扱い */
export function toWarekiYear(year: number, month: number): string {
  for (const era of ERAS) {
    if (year > era.start.year || (year === era.start.year && month >= era.start.month)) {
      const n = year - era.start.year + 1;
      return `${era.name}${n === 1 ? '元' : n}年`;
    }
  }
  return `${year}年`;
}

export function formatYear(year: number, month: number, mode: EraMode): string {
  return mode === 'wareki' ? toWarekiYear(year, month) : `${year}年`;
}

export function formatYM(ym: YearMonth | null | undefined, mode: EraMode = 'seireki'): string {
  const p = parseYM(ym);
  if (!p) return '—';
  return `${formatYear(p.year, p.month, mode)}${p.month}月`;
}

/** 期間の表示（例：2019年4月 〜 2023年3月 / 2023年4月 〜 現在） */
export function formatPeriod(
  start: YearMonth | null,
  end: YearMonth | null,
  isCurrent: boolean,
  currentLabel = '現在',
): string {
  if (!start) return '期間未設定';
  if (isCurrent) return `${formatYM(start)} 〜 ${currentLabel}`;
  if (!end) return formatYM(start);
  return `${formatYM(start)} 〜 ${formatYM(end)}`;
}

/** 在籍期間（例：3年11ヶ月） */
export function durationLabel(start: YearMonth | null, end: YearMonth | null, isCurrent: boolean): string | null {
  const s = parseYM(start);
  const e = parseYM(isCurrent ? currentYM() : end);
  if (!s || !e) return null;
  const months = (e.year - s.year) * 12 + (e.month - s.month) + 1;
  if (months <= 0) return null;
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m}ヶ月`;
  return m === 0 ? `${y}年` : `${y}年${m}ヶ月`;
}

export function calcAge(birthDate: string | null, at: Date = new Date()): number | null {
  if (!birthDate) return null;
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return null;
  let age = at.getFullYear() - b.getFullYear();
  const beforeBirthday =
    at.getMonth() < b.getMonth() || (at.getMonth() === b.getMonth() && at.getDate() < b.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

export function formatDateJa(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

import { Heart, Mountain, type LucideIcon } from 'lucide-react';
import type { Rating } from '../types/career';

export type RatingKind = 'difficulty' | 'joy';

export interface RatingConfig {
  kind: RatingKind;
  label: string;
  icon: LucideIcon;
  /** 段階ごとの言葉（index 0 = 1） */
  levels: [string, string, string, string, string];
  /**
   * 配色は色覚多様性に配慮し、識別しやすい「青系」と「オレンジ系」の組み合わせを採用。
   * 加えて、アイコン形状（山／ハート）・塗りつぶし・数値・言葉でも区別できるようにしている。
   */
  filled: string;
  empty: string;
  chip: string;
  ring: string;
}

export const RATING_CONFIG: Record<RatingKind, RatingConfig> = {
  difficulty: {
    kind: 'difficulty',
    label: '苦労度',
    icon: Mountain,
    levels: ['らくらく', 'すこし大変', 'ふつうに大変', 'かなり大変', 'とても大変'],
    filled: 'fill-blue-600 text-blue-700',
    empty: 'fill-transparent text-slate-300',
    chip: 'bg-blue-50 text-blue-800 ring-blue-200',
    ring: 'focus-visible:ring-blue-200',
  },
  joy: {
    kind: 'joy',
    label: 'うれしかった度',
    icon: Heart,
    levels: ['すこし', 'まあまあ', 'うれしい', 'とてもうれしい', '最高！'],
    filled: 'fill-orange-400 text-orange-600',
    empty: 'fill-transparent text-slate-300',
    chip: 'bg-orange-50 text-orange-800 ring-orange-200',
    ring: 'focus-visible:ring-orange-200',
  },
};

export const RATING_VALUES: Rating[] = [1, 2, 3, 4, 5];

export function ratingText(kind: RatingKind, value: Rating): string {
  return `${value}/5・${RATING_CONFIG[kind].levels[value - 1]}`;
}

/** 古いデータや外部入力を 1〜5 の整数 or null に正規化 */
export function normalizeRating(v: unknown): Rating | null {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? (n as Rating) : null;
}

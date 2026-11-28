import type { CareerRecord, Rating } from '../types/career';
import { CATEGORY_CONFIG } from './categories';
import { compareYM } from './date';

export type RatedRecord = CareerRecord & { difficulty: Rating; joy: Rating };

export type QuadrantKey = 'rewarding' | 'enjoyable' | 'trial' | 'routine';

export interface QuadrantInfo {
  key: QuadrantKey;
  label: string;
  hint: string;
}

/** 5段階のうち 4〜5 を「高い」とみなして4象限に分類 */
export const HIGH = 4;

export const QUADRANTS: Record<QuadrantKey, QuadrantInfo> = {
  rewarding: { key: 'rewarding', label: 'やりがい体験', hint: '苦労もうれしさも大きい。自己PR・「頑張ったこと」の最有力ネタ' },
  enjoyable: { key: 'enjoyable', label: '楽しめた体験', hint: 'あまり苦労せずうれしかった。得意なこと・強みのヒント' },
  trial: { key: 'trial', label: '試練の経験', hint: '苦労が大きかった。挫折や学びのエピソードに' },
  routine: { key: 'routine', label: 'コツコツ積み重ね', hint: '地道な経験。継続力のアピール材料に' },
};

export function quadrantOf(r: { difficulty: Rating; joy: Rating }): QuadrantKey {
  const hardHigh = r.difficulty >= HIGH;
  const joyHigh = r.joy >= HIGH;
  if (hardHigh && joyHigh) return 'rewarding';
  if (joyHigh) return 'enjoyable';
  if (hardHigh) return 'trial';
  return 'routine';
}

/** 評価対象カテゴリ（資格・活動実績）のレコードのみ */
export function ratableRecords(records: CareerRecord[]): CareerRecord[] {
  return records.filter((r) => CATEGORY_CONFIG[r.category].fields.ratings);
}

export function isRated(r: CareerRecord): r is RatedRecord {
  return r.difficulty !== null && r.joy !== null;
}

function average(values: number[]): number | null {
  if (!values.length) return null;
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
}

/** 指定した評価の高い順（同点はもう一方の評価 → 新しい順） */
export function rankBy(records: RatedRecord[], key: 'difficulty' | 'joy', limit = 3): RatedRecord[] {
  const other = key === 'difficulty' ? 'joy' : 'difficulty';
  return [...records]
    .sort((a, b) => b[key] - a[key] || b[other] - a[other] || compareYM(b.start_date, a.start_date))
    .slice(0, limit);
}

export function summarize(records: CareerRecord[]) {
  const ratable = ratableRecords(records);
  const rated = ratable.filter(isRated);
  const partial = ratable.filter((r) => !isRated(r));
  return {
    ratable,
    rated,
    unrated: partial,
    avgDifficulty: average(rated.map((r) => r.difficulty)),
    avgJoy: average(rated.map((r) => r.joy)),
    rewarding: rankBy(
      rated.filter((r) => quadrantOf(r) === 'rewarding'),
      'joy',
      Infinity,
    ),
  };
}

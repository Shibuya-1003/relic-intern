import type { CareerRecord, CareerRecordInput, Profile } from '../types/career';

/**
 * データアクセス層のインターフェース。
 * 画面側はこのインターフェースだけに依存するため、
 * localStorage 実装 → Supabase 実装への差し替えは repositories/index.ts の 1 行で済みます。
 */
export interface CareerRepository {
  list(): Promise<CareerRecord[]>;
  get(id: string): Promise<CareerRecord | null>;
  create(input: CareerRecordInput): Promise<CareerRecord>;
  update(id: string, input: Partial<CareerRecordInput>): Promise<CareerRecord>;
  remove(id: string): Promise<void>;
  /** サンプルデータに戻す（プロトタイプ用） */
  resetToSample(): Promise<CareerRecord[]>;
  clear(): Promise<void>;
}

export interface ProfileRepository {
  get(): Promise<Profile>;
  save(profile: Omit<Profile, 'updated_at'>): Promise<Profile>;
}

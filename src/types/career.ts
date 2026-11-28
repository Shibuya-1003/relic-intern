/**
 * 経歴データの型定義
 *
 * Supabase の `career_records` テーブル（supabase/schema.sql）と 1:1 で対応するよう、
 * カラム名は snake_case で定義しています。
 */

export const CATEGORIES = ['education', 'work', 'qualification', 'activity'] as const;
export type CareerCategory = (typeof CATEGORIES)[number];

/** 'YYYY-MM' 形式の年月文字列 */
export type YearMonth = string;

export type Rating = 1 | 2 | 3 | 4 | 5;

export interface CareerRecord {
  id: string;
  /** Supabase 連携時に auth.users.id を入れる。ローカルでは null */
  user_id: string | null;
  category: CareerCategory;
  /** 学校名 / 会社名 / 資格名 / 活動名 */
  title: string;
  /** 学部・学科 / 部署・役職 / 発行団体 / 役割・所属 */
  subtitle: string;
  /** 入学 / 入社 / 取得 / 開始 年月 */
  start_date: YearMonth | null;
  /** 卒業 / 退職 / 有効期限 / 終了 年月 */
  end_date: YearMonth | null;
  /** 在学中 / 在職中 / 継続中 */
  is_current: boolean;
  /** 卒業区分 / 退職理由 / 取得区分 など */
  status: string | null;
  /** 雇用形態（職歴のみ） */
  employment_type: string | null;
  /** 点数・級（資格のみ） */
  score: string | null;
  /** 苦労度 1(低)〜5(高)。資格・活動実績のみ、任意 */
  difficulty: Rating | null;
  /** うれしかった度 1(低)〜5(高)。資格・活動実績のみ、任意 */
  joy: Rating | null;
  /** 詳細・メモ・成果など自由記述 */
  description: string;
  tags: string[];
  /** 履歴書アシストに表示するか */
  show_on_resume: boolean;
  created_at: string;
  updated_at: string;
}

/** 新規作成・更新時の入力値（システム管理カラムを除外） */
export type CareerRecordInput = Omit<CareerRecord, 'id' | 'user_id' | 'created_at' | 'updated_at'>;

export interface Profile {
  full_name: string;
  full_name_kana: string;
  /** 'YYYY-MM-DD' */
  birth_date: string | null;
  updated_at: string;
}

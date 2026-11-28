import type { CareerRecord, CareerRecordInput } from '../types/career';
import { CATEGORY_CONFIG } from './categories';
import { compareYM } from './date';

export type FieldErrors = Partial<Record<keyof CareerRecordInput, string>>;

export function validateRecord(input: CareerRecordInput): FieldErrors {
  const errors: FieldErrors = {};
  const config = CATEGORY_CONFIG[input.category];
  if (!input.title.trim()) errors.title = `${config.fields.title.label}を入力してください`;
  if (!input.start_date) errors.start_date = `${config.fields.start.label}を選択してください`;
  if (input.start_date && input.end_date && input.category !== 'qualification' && compareYM(input.end_date, input.start_date) < 0) {
    errors.end_date = '開始より後の年月を選択してください';
  }
  return errors;
}

export interface RecordWarning {
  record: CareerRecord;
  message: string;
}

/** 履歴書作成時に記載漏れになりやすい項目をチェック */
export function findWarnings(records: CareerRecord[]): RecordWarning[] {
  const warnings: RecordWarning[] = [];
  for (const r of records) {
    if (!r.show_on_resume) continue;
    if (r.category === 'education' && !r.is_current && !r.end_date) {
      warnings.push({ record: r, message: '卒業年月が未入力です' });
    }
    if (r.category === 'work' && !r.is_current && !r.end_date) {
      warnings.push({ record: r, message: '退職年月が未入力です（在職中ならチェックを）' });
    }
    if (r.category === 'qualification' && r.end_date && compareYM(r.end_date, new Date().toISOString().slice(0, 7)) < 0) {
      warnings.push({ record: r, message: '有効期限が切れています' });
    }
  }
  return warnings;
}

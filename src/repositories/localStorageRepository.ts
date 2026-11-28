import type { CareerRecord, CareerRecordInput, Profile } from '../types/career';
import { createSampleProfile, createSampleRecords } from '../data/sampleData';
import type { CareerRepository, ProfileRepository } from './types';
import { normalizeRating } from '../lib/ratings';

/** 旧バージョンで保存されたデータに不足カラムを補完 */
function normalize(r: CareerRecord): CareerRecord {
  return { ...r, difficulty: normalizeRating(r.difficulty), joy: normalizeRating(r.joy) };
}

const RECORDS_KEY = 'rireki-show:v1:records';
const PROFILE_KEY = 'rireki-show:v1:profile';

function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export class LocalStorageCareerRepository implements CareerRepository {
  private load(): CareerRecord[] {
    const stored = read<CareerRecord[]>(RECORDS_KEY);
    if (stored) return stored.map(normalize);
    // 初回起動時はサンプルデータを投入
    const sample = createSampleRecords();
    write(RECORDS_KEY, sample);
    return sample;
  }

  async list() {
    return this.load();
  }

  async get(id: string) {
    return this.load().find((r) => r.id === id) ?? null;
  }

  async create(input: CareerRecordInput) {
    const now = new Date().toISOString();
    const record: CareerRecord = { ...input, id: generateId(), user_id: null, created_at: now, updated_at: now };
    write(RECORDS_KEY, [...this.load(), record]);
    return record;
  }

  async update(id: string, input: Partial<CareerRecordInput>) {
    const records = this.load();
    const index = records.findIndex((r) => r.id === id);
    if (index < 0) throw new Error('経歴が見つかりません');
    const updated: CareerRecord = { ...records[index], ...input, updated_at: new Date().toISOString() };
    records[index] = updated;
    write(RECORDS_KEY, records);
    return updated;
  }

  async remove(id: string) {
    write(
      RECORDS_KEY,
      this.load().filter((r) => r.id !== id),
    );
  }

  async resetToSample() {
    const sample = createSampleRecords();
    write(RECORDS_KEY, sample);
    return sample;
  }

  async clear() {
    write(RECORDS_KEY, []);
  }
}

export class LocalStorageProfileRepository implements ProfileRepository {
  async get() {
    const stored = read<Profile>(PROFILE_KEY);
    if (stored) return stored;
    const sample = createSampleProfile();
    write(PROFILE_KEY, sample);
    return sample;
  }

  async save(profile: Omit<Profile, 'updated_at'>) {
    const saved: Profile = { ...profile, updated_at: new Date().toISOString() };
    write(PROFILE_KEY, saved);
    return saved;
  }
}

import { LocalStorageCareerRepository, LocalStorageProfileRepository } from './localStorageRepository';
import type { CareerRepository, ProfileRepository } from './types';

/**
 * 使用するリポジトリ実装をここで切り替えます。
 * Supabase 連携時は SupabaseCareerRepository / SupabaseProfileRepository を実装して差し替えてください。
 * （実装の雛形は README の「Supabase 連携の手順」を参照）
 */
export const careerRepository: CareerRepository = new LocalStorageCareerRepository();
export const profileRepository: ProfileRepository = new LocalStorageProfileRepository();

export type { CareerRepository, ProfileRepository };

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CareerRecord, CareerRecordInput, Profile } from '../types/career';
import { careerRepository, profileRepository } from '../repositories';

interface CareerContextValue {
  records: CareerRecord[];
  profile: Profile | null;
  loading: boolean;
  getRecord: (id: string) => CareerRecord | undefined;
  createRecord: (input: CareerRecordInput) => Promise<CareerRecord>;
  updateRecord: (id: string, input: Partial<CareerRecordInput>) => Promise<CareerRecord>;
  deleteRecord: (id: string) => Promise<void>;
  saveProfile: (profile: Omit<Profile, 'updated_at'>) => Promise<void>;
  resetToSample: () => Promise<void>;
  clearAll: () => Promise<void>;
}

const CareerContext = createContext<CareerContextValue | null>(null);

export function CareerProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<CareerRecord[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([careerRepository.list(), profileRepository.get()])
      .then(([r, p]) => {
        if (!active) return;
        setRecords(r);
        setProfile(p);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const getRecord = useCallback((id: string) => records.find((r) => r.id === id), [records]);

  const createRecord = useCallback(async (input: CareerRecordInput) => {
    const created = await careerRepository.create(input);
    setRecords((prev) => [...prev, created]);
    return created;
  }, []);

  const updateRecord = useCallback(async (id: string, input: Partial<CareerRecordInput>) => {
    const updated = await careerRepository.update(id, input);
    setRecords((prev) => prev.map((r) => (r.id === id ? updated : r)));
    return updated;
  }, []);

  const deleteRecord = useCallback(async (id: string) => {
    await careerRepository.remove(id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const saveProfile = useCallback(async (p: Omit<Profile, 'updated_at'>) => {
    setProfile(await profileRepository.save(p));
  }, []);

  const resetToSample = useCallback(async () => {
    setRecords(await careerRepository.resetToSample());
  }, []);

  const clearAll = useCallback(async () => {
    await careerRepository.clear();
    setRecords([]);
  }, []);

  const value = useMemo(
    () => ({
      records,
      profile,
      loading,
      getRecord,
      createRecord,
      updateRecord,
      deleteRecord,
      saveProfile,
      resetToSample,
      clearAll,
    }),
    [records, profile, loading, getRecord, createRecord, updateRecord, deleteRecord, saveProfile, resetToSample, clearAll],
  );

  return <CareerContext.Provider value={value}>{children}</CareerContext.Provider>;
}

export function useCareer() {
  const ctx = useContext(CareerContext);
  if (!ctx) throw new Error('useCareer must be used within CareerProvider');
  return ctx;
}

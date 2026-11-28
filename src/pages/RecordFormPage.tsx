import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import type { CareerCategory, CareerRecordInput } from '../types/career';
import { CATEGORIES } from '../types/career';
import { useCareer } from '../context/CareerContext';
import { useToast } from '../context/ToastContext';
import { createEmptyInput } from '../lib/categories';
import { RecordForm } from '../components/records/RecordForm';
import { NotFoundPage } from './NotFoundPage';

export function RecordFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { getRecord, createRecord, updateRecord, loading } = useCareer();

  const isEdit = !!id;
  const existing = id ? getRecord(id) : undefined;

  if (isEdit && loading) return null;
  if (isEdit && !existing) return <NotFoundPage />;

  const paramCategory = params.get('category');
  const initialCategory: CareerCategory =
    paramCategory && (CATEGORIES as readonly string[]).includes(paramCategory) ? (paramCategory as CareerCategory) : 'education';

  let initial: CareerRecordInput;
  if (existing) {
    const { id: _id, user_id: _u, created_at: _c, updated_at: _up, ...rest } = existing;
    initial = rest;
  } else {
    initial = createEmptyInput(initialCategory);
  }

  const handleSubmit = async (input: CareerRecordInput) => {
    if (existing) {
      await updateRecord(existing.id, input);
      toast('経歴を更新しました');
      navigate(`/records/${existing.id}`, { replace: true });
    } else {
      const created = await createRecord(input);
      toast('経歴を登録しました');
      navigate(`/records/${created.id}`, { replace: true });
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to={existing ? `/records/${existing.id}` : '/records'}
        className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
      >
        <ChevronLeft className="h-4 w-4" />
        戻る
      </Link>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-slate-900">{isEdit ? '経歴を編集' : '経歴を追加'}</h1>
      <RecordForm
        key={existing?.id ?? initialCategory}
        initial={initial}
        submitLabel={isEdit ? '更新する' : '登録する'}
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Pencil, Trash2, Copy, FileCheck2, FileX2 } from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import { useToast } from '../context/ToastContext';
import { CATEGORY_CONFIG } from '../lib/categories';
import { durationLabel, formatDateJa, formatYM, type EraMode } from '../lib/date';
import { buildLinesForRecord, lineToText } from '../lib/resume';
import { copyText } from '../lib/clipboard';
import { CategoryBadge, CategoryIcon } from '../components/ui/CategoryBadge';
import { Button, buttonClass } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/Modal';
import { NotFoundPage } from './NotFoundPage';
import { RatingDisplay } from '../components/ui/Rating';

export function RecordDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { getRecord, deleteRecord, updateRecord, loading } = useCareer();
  const [confirming, setConfirming] = useState(false);
  const [era, setEra] = useState<EraMode>('seireki');

  const record = id ? getRecord(id) : undefined;
  if (loading) return null;
  if (!record) return <NotFoundPage />;

  const config = CATEGORY_CONFIG[record.category];
  const f = config.fields;
  const lines = buildLinesForRecord(record, era);
  const duration = record.category !== 'qualification' ? durationLabel(record.start_date, record.end_date, record.is_current) : null;

  const rows: [string, string | null][] = [
    [f.title.label, record.title],
    [f.subtitle?.label ?? '', f.subtitle ? record.subtitle || null : null],
    [f.employmentType?.label ?? '', f.employmentType ? record.employment_type : null],
    [f.score?.label ?? '', f.score ? record.score : null],
    [f.start.label, formatYM(record.start_date)],
    [
      f.end?.label ?? '',
      f.end ? (record.is_current && !record.end_date ? f.current?.label ?? '—' : record.end_date ? formatYM(record.end_date) : null) : null,
    ],
    ['期間', duration],
    [f.status?.label ?? '', f.status && !(record.category === 'work' && record.is_current) ? record.status : null],
  ];

  const handleDelete = async () => {
    await deleteRecord(record.id);
    toast(`「${record.title}」を削除しました`);
    navigate('/records', { replace: true });
  };

  const toggleResume = async () => {
    await updateRecord(record.id, { show_on_resume: !record.show_on_resume });
    toast(record.show_on_resume ? '履歴書アシストから外しました' : '履歴書アシストに追加しました');
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/records" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ChevronLeft className="h-4 w-4" />
        経歴一覧
      </Link>

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-start sm:p-6">
          <CategoryIcon category={record.category} size="lg" />
          <div className="min-w-0 flex-1">
            <CategoryBadge category={record.category} />
            <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">{record.title}</h1>
            {record.subtitle && <p className="mt-0.5 text-slate-500">{record.subtitle}</p>}
          </div>
          <div className="flex gap-2">
            <Link to={`/records/${record.id}/edit`} className={buttonClass('secondary', 'md', 'flex-1 sm:flex-none')}>
              <Pencil className="h-4 w-4" />
              編集
            </Link>
            <Button variant="ghost" onClick={() => setConfirming(true)} className="text-rose-600 hover:bg-rose-50" aria-label="削除">
              <Trash2 className="h-4 w-4" />
              <span className="sm:hidden">削除</span>
            </Button>
          </div>
        </div>

        <dl className="grid sm:grid-cols-2">
          {rows
            .filter(([, v]) => v)
            .map(([label, value]) => (
              <div key={label} className="border-b border-slate-100 px-5 py-3.5 sm:px-6">
                <dt className="text-xs text-slate-400">{label}</dt>
                <dd className="mt-0.5 font-medium text-slate-800">{value}</dd>
              </div>
            ))}
        </dl>

        {record.description && (
          <div className="border-b border-slate-100 p-5 sm:p-6">
            <h2 className="text-xs text-slate-400">{f.description.label}</h2>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-700">{record.description}</p>
          </div>
        )}

        {f.ratings && (record.difficulty || record.joy) && (
          <div className="grid gap-4 border-b border-slate-100 p-5 sm:grid-cols-2 sm:p-6">
            {record.difficulty && (
              <div>
                <h2 className="mb-1.5 text-xs text-slate-400">苦労度</h2>
                <RatingDisplay kind="difficulty" value={record.difficulty} />
              </div>
            )}
            {record.joy && (
              <div>
                <h2 className="mb-1.5 text-xs text-slate-400">うれしかった度</h2>
                <RatingDisplay kind="joy" value={record.joy} />
              </div>
            )}
          </div>
        )}

        {record.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 border-b border-slate-100 p-5 sm:px-6">
            {record.tags.map((t) => (
              <Link key={t} to={`/records?q=${encodeURIComponent(t)}`} className="rounded-full bg-slate-100 px-2.5 py-1 text-sm text-slate-600">
                #{t}
              </Link>
            ))}
          </div>
        )}

        <div className="px-5 py-3 text-xs text-slate-400 sm:px-6">
          登録日 {formatDateJa(record.created_at)}・最終更新 {formatDateJa(record.updated_at)}
        </div>
      </div>

      {/* 履歴書プレビュー */}
      {record.category !== 'activity' && (
        <section className="card mt-6 p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-900">履歴書への記載イメージ</h2>
              <p className="text-xs text-slate-500">行をタップするとコピーできます</p>
            </div>
            <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs">
              {(['seireki', 'wareki'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setEra(m)}
                  className={`rounded-md px-2.5 py-1 font-medium ${era === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
                >
                  {m === 'seireki' ? '西暦' : '和暦'}
                </button>
              ))}
            </div>
          </div>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {lines.map((l) => (
              <li key={l.key}>
                <button
                  type="button"
                  onClick={async () => (await copyText(lineToText(l))) && toast('コピーしました')}
                  className="group flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-slate-50"
                >
                  <span className="w-20 shrink-0 tabular-nums text-slate-500">{l.year}年</span>
                  <span className="w-8 shrink-0 tabular-nums text-slate-500">{l.month}月</span>
                  <span className="flex-1 text-slate-800">{l.content}</span>
                  <Copy className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-brand-500" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={toggleResume}
            className={`mt-4 flex w-full items-center gap-2 rounded-xl p-3 text-left text-sm ${
              record.show_on_resume ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {record.show_on_resume ? <FileCheck2 className="h-4 w-4" /> : <FileX2 className="h-4 w-4" />}
            <span className="flex-1">{record.show_on_resume ? '履歴書アシストに掲載中' : '履歴書アシストには掲載していません'}</span>
            <span className="font-medium underline-offset-2 hover:underline">{record.show_on_resume ? '外す' : '掲載する'}</span>
          </button>
        </section>
      )}

      <ConfirmDialog
        open={confirming}
        title="この経歴を削除しますか？"
        message={
          <>
            「<span className="font-medium text-slate-800">{record.title}</span>」を削除します。この操作は取り消せません。
          </>
        }
        onConfirm={handleDelete}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}

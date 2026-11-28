import { Link } from 'react-router-dom';
import { Pencil, Trash2, FileCheck2, CalendarDays } from 'lucide-react';
import type { CareerRecord } from '../../types/career';
import { CATEGORY_CONFIG } from '../../lib/categories';
import { durationLabel, formatPeriod, formatYM } from '../../lib/date';
import { CategoryBadge, CategoryIcon } from '../ui/CategoryBadge';
import { RatingDisplay } from '../ui/Rating';

interface Props {
  record: CareerRecord;
  onDelete: (record: CareerRecord) => void;
}

export function periodText(r: CareerRecord): string {
  const config = CATEGORY_CONFIG[r.category];
  if (r.category === 'qualification') return `${formatYM(r.start_date)} ${r.status ?? '取得'}`;
  return formatPeriod(r.start_date, r.end_date, r.is_current, config.fields.current?.label ?? '現在');
}

export function RecordCard({ record, onDelete }: Props) {
  const duration = record.category !== 'qualification' ? durationLabel(record.start_date, record.end_date, record.is_current) : null;

  return (
    <div className="card group relative flex min-w-0 flex-col p-4 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md sm:p-5">
      <Link to={`/records/${record.id}`} className="absolute inset-0 rounded-2xl" aria-label={`${record.title}の詳細`} />
      <div className="flex items-start gap-3">
        <CategoryIcon category={record.category} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <CategoryBadge category={record.category} />
            {record.employment_type && record.category === 'work' && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{record.employment_type}</span>
            )}
            {record.is_current && (
              <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                {CATEGORY_CONFIG[record.category].fields.current?.label}
              </span>
            )}
          </div>
          <h3 className="mt-1.5 truncate font-bold text-slate-900">
            {record.title}
            {record.score && <span className="ml-1.5 font-medium text-amber-600">{record.score}</span>}
          </h3>
          {record.subtitle && <p className="truncate text-sm text-slate-500">{record.subtitle}</p>}
        </div>
        <div className="relative z-10 -mr-1 -mt-1 flex shrink-0 opacity-100 transition md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
          <Link
            to={`/records/${record.id}/edit`}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="編集"
            title="編集"
          >
            <Pencil className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => onDelete(record)}
            className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
            aria-label="削除"
            title="削除"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4 text-slate-400" />
          {periodText(record)}
        </span>
        {duration && <span className="text-xs text-slate-400">（{duration}）</span>}
      </div>

      {record.description && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">{record.description}</p>}

      {(record.difficulty || record.joy) && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {record.difficulty && <RatingDisplay kind="difficulty" value={record.difficulty} compact />}
          {record.joy && <RatingDisplay kind="joy" value={record.joy} compact />}
        </div>
      )}

      {(record.tags.length > 0 || record.show_on_resume) && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {record.show_on_resume && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">
              <FileCheck2 className="h-3 w-3" />
              履歴書に掲載
            </span>
          )}
          {record.tags.map((t) => (
            <span key={t} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
              #{t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, ArrowDownUp, LayoutGrid, GitCommitVertical } from 'lucide-react';
import type { CareerCategory, CareerRecord } from '../types/career';
import { CATEGORIES } from '../types/career';
import { useCareer } from '../context/CareerContext';
import { useToast } from '../context/ToastContext';
import { CATEGORY_CONFIG, CATEGORY_LIST } from '../lib/categories';
import { compareYM } from '../lib/date';
import { RecordCard } from '../components/records/RecordCard';
import { Timeline } from '../components/records/Timeline';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/Modal';
import { buttonClass } from '../components/ui/Button';

type Filter = CareerCategory | 'all';

export function RecordsPage() {
  const { records, deleteRecord } = useCareer();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const raw = params.get('category');
  const filter: Filter = raw && (CATEGORIES as readonly string[]).includes(raw) ? (raw as CareerCategory) : 'all';
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [order, setOrder] = useState<'desc' | 'asc'>('desc');
  const [view, setView] = useState<'grid' | 'timeline'>('grid');
  const [deleting, setDeleting] = useState<CareerRecord | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records
      .filter((r) => filter === 'all' || r.category === filter)
      .filter(
        (r) =>
          !q ||
          [r.title, r.subtitle, r.description, r.score ?? '', ...r.tags].some((s) => s.toLowerCase().includes(q)),
      )
      .sort((a, b) => (order === 'desc' ? compareYM(b.start_date, a.start_date) : compareYM(a.start_date, b.start_date)));
  }, [records, filter, query, order]);

  const setFilter = (f: Filter) => {
    if (f === 'all') params.delete('category');
    else params.set('category', f);
    setParams(params, { replace: true });
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await deleteRecord(deleting.id);
    toast(`「${deleting.title}」を削除しました`);
    setDeleting(null);
  };

  const tabs: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'すべて', count: records.length },
    ...CATEGORY_LIST.map((c) => ({ key: c.key as Filter, label: c.label, count: records.filter((r) => r.category === c.key).length })),
  ];

  return (
    <div>
      <PageHeader
        title="経歴一覧"
        description="登録した学歴・職歴・資格・活動実績を確認・編集できます"
        actions={
          <Link to={filter === 'all' ? '/records/new' : `/records/new?category=${filter}`} className={buttonClass('primary', 'md', 'hidden md:inline-flex')}>
            <Plus className="h-4 w-4" />
            {filter === 'all' ? '経歴を追加' : `${CATEGORY_CONFIG[filter].label}を追加`}
          </Link>
        }
      />

      {/* カテゴリタブ */}
      <div className="-mx-4 mb-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex w-max gap-1 rounded-2xl bg-slate-200/60 p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setFilter(t.key)}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                filter === t.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t.label}
              <span className={`rounded-full px-1.5 text-xs ${filter === t.key ? 'bg-brand-100 text-brand-700' : 'bg-slate-300/60 text-slate-500'}`}>
                {t.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 検索・並び替え */}
      <div className="mb-5 flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            className="input pl-10"
            placeholder="キーワード・タグで検索"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button
          type="button"
          onClick={() => setOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
          className={buttonClass('secondary', 'md', 'h-[46px] shrink-0')}
          title="並び替え"
        >
          <ArrowDownUp className="h-4 w-4" />
          <span className="hidden sm:inline">{order === 'desc' ? '新しい順' : '古い順'}</span>
        </button>
        <div className="flex shrink-0 rounded-xl border border-slate-300 bg-white p-1">
          {(
            [
              ['grid', LayoutGrid, 'カード表示'],
              ['timeline', GitCommitVertical, '年表表示'],
            ] as const
          ).map(([key, Icon, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setView(key)}
              aria-label={label}
              title={label}
              className={`rounded-lg px-2.5 transition ${view === key ? 'bg-brand-50 text-brand-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={query ? '該当する経歴が見つかりませんでした' : 'まだ登録されていません'}
          description={query ? '別のキーワードで検索してみてください' : '右下の「＋」ボタンから登録できます'}
          action={
            !query && (
              <Link to={filter === 'all' ? '/records/new' : `/records/new?category=${filter}`} className={buttonClass('primary')}>
                <Plus className="h-4 w-4" />
                追加する
              </Link>
            )
          }
        />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {filtered.map((r) => (
            <RecordCard key={r.id} record={r} onDelete={setDeleting} />
          ))}
        </div>
      ) : (
        <div className="card p-5 sm:p-6">
          <Timeline records={filtered} />
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        title="この経歴を削除しますか？"
        message={
          <>
            「<span className="font-medium text-slate-800">{deleting?.title}</span>」を削除します。この操作は取り消せません。
          </>
        }
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

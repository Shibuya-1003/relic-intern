import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, MessageSquareQuote, PencilLine, Table2, LayoutGrid, ArrowRight } from 'lucide-react';
import type { CareerCategory } from '../types/career';
import { useCareer } from '../context/CareerContext';
import { CATEGORY_CONFIG } from '../lib/categories';
import { RATING_CONFIG } from '../lib/ratings';
import { QUADRANTS, quadrantOf, rankBy, summarize, type QuadrantKey, type RatedRecord } from '../lib/reflection';
import { formatYM } from '../lib/date';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { RatingDisplay } from '../components/ui/Rating';
import { buttonClass } from '../components/ui/Button';
import { ReflectionMap, SeriesLegend, SeriesMark } from '../components/reflection/ReflectionMap';

type Filter = 'all' | CareerCategory;
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'すべて' },
  { key: 'qualification', label: '資格・免許' },
  { key: 'activity', label: '活動実績' },
];

function StatTile({ label, value, unit, sub }: { label: string; value: string; unit?: string; sub?: ReactNode }) {
  return (
    <div className="card p-4">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
        {value}
        {unit && <span className="ml-0.5 text-sm font-normal text-slate-400">{unit}</span>}
      </div>
      {sub && <div className="mt-1 text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

function RankingList({ kind, records }: { kind: 'difficulty' | 'joy'; records: RatedRecord[] }) {
  const c = RATING_CONFIG[kind];
  return (
    <section className="card p-5">
      <h2 className="mb-3 flex items-center gap-1.5 font-bold text-slate-900">
        <c.icon className={`h-4 w-4 ${c.filled}`} aria-hidden />
        {kind === 'difficulty' ? 'いちばん苦労したこと' : 'いちばんうれしかったこと'}
      </h2>
      {records.length === 0 ? (
        <p className="text-sm text-slate-500">まだ評価がありません</p>
      ) : (
        <ol className="space-y-2">
          {records.map((r, i) => (
            <li key={r.id}>
              <Link to={`/records/${r.id}`} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    i === 0 ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                  aria-label={`${i + 1}位`}
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-slate-800">{r.title}</span>
                  <span className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
                    <SeriesMark category={r.category} size={8} />
                    <span className="truncate">
                      {CATEGORY_CONFIG[r.category].label}・{formatYM(r.start_date)}
                    </span>
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-1 text-sm font-bold tabular-nums text-slate-800" aria-label={`${c.label} ${r[kind]}/5`}>
                  <c.icon className={`h-4 w-4 ${c.filled}`} aria-hidden />
                  {r[kind]}
                  <span className="text-xs font-normal text-slate-400">/5</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function ReflectionPage() {
  const { records } = useCareer();
  const [filter, setFilter] = useState<Filter>('all');
  const [view, setView] = useState<'map' | 'table'>('map');

  const scoped = filter === 'all' ? records : records.filter((r) => r.category === filter);
  const { ratable, rated, unrated, avgDifficulty, avgJoy, rewarding } = summarize(scoped);
  const seriesInView: CareerCategory[] = filter === 'all' ? ['qualification', 'activity'] : [filter];

  const counts = rated.reduce<Record<QuadrantKey, number>>(
    (acc, r) => ({ ...acc, [quadrantOf(r)]: acc[quadrantOf(r)] + 1 }),
    { rewarding: 0, enjoyable: 0, trial: 0, routine: 0 },
  );

  return (
    <div>
      <PageHeader title="ふりかえり" description="「苦労度」と「うれしかった度」から、自分の経験を見つめ直そう" />

      {/* フィルタ */}
      <div className="mb-5 flex w-max gap-1 rounded-2xl bg-slate-200/60 p-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
              filter === f.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {ratable.length === 0 ? (
        <EmptyState
          title="ふりかえる経歴がまだありません"
          description="資格・免許や活動実績を登録して、苦労度・うれしかった度を付けてみましょう"
          action={
            <Link to="/records/new?category=activity" className={buttonClass('primary')}>
              活動実績を記録する
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* サマリー */}
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label="評価済み" value={String(rated.length)} unit={`/ ${ratable.length}件`} />
            <StatTile label="平均 苦労度" value={avgDifficulty?.toFixed(1) ?? '—'} unit="/ 5" />
            <StatTile label="平均 うれしかった度" value={avgJoy?.toFixed(1) ?? '—'} unit="/ 5" />
            <StatTile label="やりがい体験" value={String(counts.rewarding)} unit="件" sub="苦労度・うれしかった度ともに4以上" />
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* マップ */}
            <section className="card p-5 sm:p-6 lg:col-span-3">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-slate-900">ふりかえりマップ</h2>
                  <p className="text-xs text-slate-500">点にカーソルを合わせると詳細、クリックで経歴を開きます</p>
                </div>
                <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs">
                  {(
                    [
                      ['map', LayoutGrid, 'マップ'],
                      ['table', Table2, '表'],
                    ] as const
                  ).map(([key, Icon, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setView(key)}
                      aria-pressed={view === key}
                      className={`flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                        view === key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-3">
                <SeriesLegend categories={seriesInView} />
              </div>

              {rated.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                  苦労度・うれしかった度の両方を評価した経歴が、ここに表示されます
                </p>
              ) : view === 'map' ? (
                <ReflectionMap records={rated} />
              ) : (
                <div className="-mx-5 overflow-x-auto sm:mx-0">
                  <table className="w-full min-w-[28rem] text-sm">
                    <thead className="border-b border-slate-200 text-left text-xs text-slate-500">
                      <tr>
                        <th className="px-5 py-2 font-medium sm:pl-0">経歴</th>
                        <th className="py-2 text-center font-medium">苦労度</th>
                        <th className="py-2 text-center font-medium">うれしかった度</th>
                        <th className="py-2 pr-5 font-medium sm:pr-0">分類</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rankBy(rated, 'joy', Infinity).map((r) => (
                        <tr key={r.id} className="border-b border-slate-100">
                          <td className="px-5 py-2.5 sm:pl-0">
                            <Link to={`/records/${r.id}`} className="flex items-center gap-2 font-medium text-slate-800 hover:text-brand-700">
                              <SeriesMark category={r.category} size={9} />
                              {r.title}
                            </Link>
                          </td>
                          <td className="py-2.5 text-center tabular-nums">{r.difficulty}</td>
                          <td className="py-2.5 text-center tabular-nums">{r.joy}</td>
                          <td className="py-2.5 pr-5 text-slate-600 sm:pr-0">{QUADRANTS[quadrantOf(r)].label}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* 象限の説明 */}
            <section className="card p-5 sm:p-6 lg:col-span-2">
              <h2 className="mb-3 flex items-center gap-1.5 font-bold text-slate-900">
                <Lightbulb className="h-4 w-4 text-slate-400" />
                マップの見かた
              </h2>
              <ul className="space-y-3">
                {(['rewarding', 'enjoyable', 'trial', 'routine'] as const).map((k) => (
                  <li key={k} className={`rounded-xl p-3 ${k === 'rewarding' ? 'bg-brand-50' : 'bg-slate-50'}`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-bold ${k === 'rewarding' ? 'text-brand-800' : 'text-slate-800'}`}>{QUADRANTS[k].label}</span>
                      <span className="text-xs tabular-nums text-slate-500">{counts[k]}件</span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{QUADRANTS[k].hint}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                各評価 4〜5 を「高い」として分類しています（右上ほど苦労もうれしさも大きい経験）
              </p>
            </section>
          </div>

          {/* ランキング */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <RankingList kind="difficulty" records={rankBy(rated, 'difficulty')} />
            <RankingList kind="joy" records={rankBy(rated, 'joy')} />
          </div>

          {/* 面接ネタ候補 */}
          <section className="card p-5 sm:p-6">
            <h2 className="flex items-center gap-1.5 font-bold text-slate-900">
              <MessageSquareQuote className="h-4 w-4 text-brand-600" />
              面接で話せそうなエピソード
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              「やりがい体験」は、面接の「学生時代に頑張ったこと」「仕事で達成したこと」の有力な候補です
            </p>
            {rewarding.length === 0 ? (
              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                苦労度・うれしかった度がともに4以上の経験はまだありません。「試練の経験」も、乗り越え方を語れば立派なエピソードになります。
              </p>
            ) : (
              <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {rewarding.map((r) => (
                  <li key={r.id}>
                    <Link
                      to={`/records/${r.id}`}
                      className="group block h-full rounded-xl border border-slate-200 p-4 transition hover:border-brand-200 hover:bg-brand-50/40"
                    >
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <SeriesMark category={r.category} size={8} />
                        {CATEGORY_CONFIG[r.category].label}・{formatYM(r.start_date)}
                      </div>
                      <div className="mt-1 font-bold text-slate-900">{r.title}</div>
                      {r.description && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600">{r.description}</p>}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <RatingDisplay kind="difficulty" value={r.difficulty} compact />
                        <RatingDisplay kind="joy" value={r.joy} compact />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 未評価 */}
          {unrated.length > 0 && (
            <section className="card p-5 sm:p-6">
              <h2 className="flex items-center gap-1.5 font-bold text-slate-900">
                <PencilLine className="h-4 w-4 text-slate-400" />
                まだ評価していない経歴（{unrated.length}件）
              </h2>
              <p className="mt-1 text-sm text-slate-500">評価を付けるとマップに表示されます</p>
              <ul className="mt-3 divide-y divide-slate-100">
                {unrated.map((r) => (
                  <li key={r.id}>
                    <Link to={`/records/${r.id}/edit`} className="group flex items-center gap-3 py-2.5 text-sm">
                      <SeriesMark category={r.category} size={9} />
                      <span className="min-w-0 flex-1 truncate text-slate-800">{r.title}</span>
                      <span className="flex items-center gap-1 text-xs font-medium text-brand-600 group-hover:underline">
                        評価する
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

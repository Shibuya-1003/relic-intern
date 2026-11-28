import { Link } from 'react-router-dom';
import { ArrowRight, FileText, AlertCircle, Plus, Sparkles, CheckCircle2, ChartScatter } from 'lucide-react';
import { summarize } from '../lib/reflection';
import { RatingDisplay } from '../components/ui/Rating';
import { useCareer } from '../context/CareerContext';
import { CATEGORY_LIST } from '../lib/categories';
import { calcAge, durationLabel } from '../lib/date';
import { findWarnings } from '../lib/validation';
import { Timeline } from '../components/records/Timeline';
import { EmptyState } from '../components/ui/EmptyState';
import { buttonClass } from '../components/ui/Button';

export function DashboardPage() {
  const { records, profile } = useCareer();
  const warnings = findWarnings(records);
  const reflection = summarize(records);
  const topRewarding = reflection.rewarding[0];
  const currentWork = records.find((r) => r.category === 'work' && r.is_current);
  const age = calcAge(profile?.birth_date ?? null);
  const recentActivities = [...records]
    .filter((r) => r.category === 'activity')
    .sort((a, b) => (b.start_date ?? '').localeCompare(a.start_date ?? ''))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-600 to-indigo-600 p-6 text-white shadow-lg shadow-brand-600/20 sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/5" />
        <p className="text-sm text-brand-100">おかえりなさい</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{profile?.full_name || 'ゲスト'} さんの経歴</h1>
        <p className="mt-2 text-sm text-brand-100">
          {[age !== null && `${age}歳`, currentWork && `${currentWork.title}（${durationLabel(currentWork.start_date, null, true)}目）`]
            .filter(Boolean)
            .join('・') || 'プロフィールを設定するとここに表示されます'}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link to="/resume" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-700 shadow-sm transition hover:bg-brand-50">
            <FileText className="h-4 w-4" />
            履歴書の下書きを見る
          </Link>
          <Link to="/records/new" className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-medium text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/25">
            <Plus className="h-4 w-4" />
            経歴を追加
          </Link>
        </div>
      </section>

      {/* カテゴリ別件数 */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {CATEGORY_LIST.map((c) => {
          const count = records.filter((r) => r.category === c.key).length;
          const Icon = c.icon;
          return (
            <Link key={c.key} to={`/records?category=${c.key}`} className="card group p-4 transition hover:border-brand-200 hover:shadow-md">
              <div className="flex items-center justify-between">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.iconBg}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
              </div>
              <div className="mt-3 text-sm text-slate-500">{c.label}</div>
              <div className="text-2xl font-bold text-slate-900">
                {count}
                <span className="ml-0.5 text-sm font-normal text-slate-400">件</span>
              </div>
            </Link>
          );
        })}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* 年表 */}
        <section className="card p-5 sm:p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">キャリア年表</h2>
            <Link to="/records" className="text-sm font-medium text-brand-600 hover:underline">
              すべて見る
            </Link>
          </div>
          {records.length ? (
            <Timeline records={records} limit={8} />
          ) : (
            <EmptyState
              title="まだ経歴が登録されていません"
              description="まずは最終学歴から登録してみましょう"
              action={
                <Link to="/records/new" className={buttonClass('primary')}>
                  <Plus className="h-4 w-4" />
                  経歴を追加
                </Link>
              }
            />
          )}
        </section>

        <div className="space-y-6 lg:col-span-2">
          {/* 記載漏れチェック */}
          <section className="card p-5 sm:p-6">
            <h2 className="mb-3 font-bold text-slate-900">履歴書チェック</h2>
            {warnings.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                記載漏れは見つかりませんでした
              </div>
            ) : (
              <ul className="space-y-2">
                {warnings.map((w) => (
                  <li key={w.record.id + w.message}>
                    <Link to={`/records/${w.record.id}/edit`} className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm transition hover:bg-amber-100">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <span>
                        <span className="font-medium text-slate-800">{w.record.title}</span>
                        <span className="block text-amber-700">{w.message}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* ふりかえり */}
          <section className="card p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-bold text-slate-900">
                <ChartScatter className="h-4 w-4 text-brand-600" />
                ふりかえり
              </h2>
              <Link to="/reflection" className="text-sm font-medium text-brand-600 hover:underline">
                マップを見る
              </Link>
            </div>
            {topRewarding ? (
              <Link to={`/records/${topRewarding.id}`} className="block rounded-xl bg-brand-50 p-3 transition hover:bg-brand-100">
                <div className="text-xs font-medium text-brand-800">いちばんの「やりがい体験」</div>
                <div className="mt-0.5 font-bold text-slate-900">{topRewarding.title}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <RatingDisplay kind="difficulty" value={topRewarding.difficulty} compact />
                  <RatingDisplay kind="joy" value={topRewarding.joy} compact />
                </div>
              </Link>
            ) : (
              <p className="text-sm text-slate-500">資格や活動に「苦労度」「うれしかった度」を付けると、ここに自分の“やりがい体験”が表示されます。</p>
            )}
            <p className="mt-3 text-xs text-slate-500">
              評価済み {reflection.rated.length} / {reflection.ratable.length}件
            </p>
          </section>

          {/* キャリアジャーナル */}
          <section className="card p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-violet-500" />
                最近の活動・成果
              </h2>
              <Link to="/records?category=activity" className="text-sm font-medium text-brand-600 hover:underline">
                一覧
              </Link>
            </div>
            {recentActivities.length ? (
              <ul className="space-y-3">
                {recentActivities.map((r) => (
                  <li key={r.id}>
                    <Link to={`/records/${r.id}`} className="block rounded-xl border border-slate-100 p-3 transition hover:border-violet-200 hover:bg-violet-50/40">
                      <div className="text-sm font-medium text-slate-800">{r.title}</div>
                      {r.description && <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{r.description}</p>}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">日々の成果や挑戦を記録しておくと、面接や職務経歴書づくりに役立ちます。</p>
            )}
            <Link to="/records/new?category=activity" className={buttonClass('secondary', 'sm', 'mt-4 w-full')}>
              <Plus className="h-4 w-4" />
              活動を記録する
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

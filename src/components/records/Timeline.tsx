import { Link } from 'react-router-dom';
import type { CareerRecord } from '../../types/career';
import { CATEGORY_CONFIG } from '../../lib/categories';
import { compareYM, parseYM } from '../../lib/date';
import { periodText } from './RecordCard';

/** 年ごとにグループ化したキャリア年表 */
export function Timeline({ records, limit }: { records: CareerRecord[]; limit?: number }) {
  const sorted = [...records].sort((a, b) => compareYM(b.start_date, a.start_date)).slice(0, limit);
  const groups = new Map<string, CareerRecord[]>();
  for (const r of sorted) {
    const y = parseYM(r.start_date)?.year.toString() ?? '日付未設定';
    groups.set(y, [...(groups.get(y) ?? []), r]);
  }

  return (
    <ol className="relative">
      {[...groups.entries()].map(([year, items]) => (
        <li key={year} className="relative pb-2">
          <div className="sticky top-14 z-10 -ml-1 mb-2 inline-block rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-bold text-white md:top-2">
            {year}
          </div>
          <ul className="ml-2 border-l-2 border-slate-200 pl-5">
            {items.map((r) => {
              const c = CATEGORY_CONFIG[r.category];
              return (
                <li key={r.id} className="relative pb-4">
                  <span className={`absolute -left-[27px] top-1.5 h-3 w-3 rounded-full ring-4 ring-white ${c.dot}`} />
                  <Link to={`/records/${r.id}`} className="block rounded-xl p-2 -m-2 transition hover:bg-slate-50">
                    <div className="text-xs text-slate-400">
                      {c.label}・{periodText(r)}
                    </div>
                    <div className="mt-0.5 font-medium text-slate-800">{r.title}</div>
                    {r.subtitle && <div className="text-sm text-slate-500">{r.subtitle}</div>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ol>
  );
}

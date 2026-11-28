import { useNavigate } from 'react-router-dom';
import type { CareerCategory } from '../../types/career';
import { CATEGORY_CONFIG } from '../../lib/categories';
import { RATING_CONFIG, RATING_VALUES } from '../../lib/ratings';
import { HIGH, QUADRANTS, quadrantOf, type RatedRecord } from '../../lib/reflection';

/**
 * 系列色（dataviz バリデータで検証済み：色覚シミュレーション ΔE 34.6 / 通常視 ΔE 38.2 / 背景とのコントラスト 3:1 以上）
 * 色に加えて形（◆=資格 / ●=活動）でも識別できるようにしている。
 */
export const SERIES: Partial<Record<CareerCategory, { color: string; shape: 'diamond' | 'circle' }>> = {
  qualification: { color: '#d97706', shape: 'diamond' },
  activity: { color: '#7c3aed', shape: 'circle' },
};

export function SeriesMark({ category, size = 12 }: { category: CareerCategory; size?: number }) {
  const s = SERIES[category];
  if (!s) return null;
  const px = s.shape === 'diamond' ? Math.round(size * 0.82) : size;
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 ${s.shape === 'diamond' ? 'rotate-45 rounded-[2px]' : 'rounded-full'}`}
      style={{ width: px, height: px, background: s.color }}
    />
  );
}

export function SeriesLegend({ categories }: { categories: CareerCategory[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600" aria-label="凡例">
      {categories.map((c) => (
        <li key={c} className="flex items-center gap-1.5">
          <SeriesMark category={c} />
          {CATEGORY_CONFIG[c].label}
        </li>
      ))}
    </ul>
  );
}

/** 横軸=苦労度、縦軸=うれしかった度 の 5×5 マップ */
export function ReflectionMap({ records }: { records: RatedRecord[] }) {
  const navigate = useNavigate();
  const cells = new Map<string, RatedRecord[]>();
  for (const r of records) {
    const k = `${r.difficulty}-${r.joy}`;
    cells.set(k, [...(cells.get(k) ?? []), r]);
  }
  const ys = [...RATING_VALUES].reverse();
  const D = RATING_CONFIG.difficulty;
  const J = RATING_CONFIG.joy;
  // グリッド：列1 = 縦軸目盛、列2〜6 = 苦労度1〜5 / 行1〜5 = うれしかった度5〜1
  const highCol = HIGH + 1; // 苦労度 HIGH の列
  const highRowEnd = 5 - HIGH + 2; // うれしかった度 HIGH の行の次

  const quadrantLabels = [
    { q: QUADRANTS.rewarding, col: `${highCol} / 7`, row: `1 / ${highRowEnd}`, align: 'justify-self-end self-start text-right', em: true },
    { q: QUADRANTS.enjoyable, col: `2 / ${highCol}`, row: `1 / ${highRowEnd}`, align: 'justify-self-start self-start' },
    { q: QUADRANTS.trial, col: `${highCol} / 7`, row: `${highRowEnd} / 6`, align: 'justify-self-end self-end text-right' },
    { q: QUADRANTS.routine, col: `2 / ${highCol}`, row: `${highRowEnd} / 6`, align: 'justify-self-start self-end' },
  ];

  return (
    <div>
      <div className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-600">
        <J.icon className={`h-3.5 w-3.5 ${J.filled}`} aria-hidden />
        うれしかった度 ↑
      </div>
      <div className="relative grid grid-cols-[1.25rem_repeat(5,minmax(0,1fr))] grid-rows-[repeat(5,minmax(3.25rem,1fr))] sm:grid-rows-[repeat(5,minmax(4.25rem,1fr))]">
        {/* 背景：やりがい体験の象限だけ薄く強調 */}
        <div
          className="pointer-events-none rounded-tr-md bg-brand-50"
          style={{ gridColumn: `${highCol} / 7`, gridRow: `1 / ${highRowEnd}` }}
          aria-hidden
        />
        {quadrantLabels.map(({ q, col, row, align, em }) => (
          <div
            key={q.key}
            className={`pointer-events-none m-1 text-[10px] leading-tight sm:text-xs ${align} ${em ? 'font-bold text-brand-800' : 'text-slate-400'}`}
            style={{ gridColumn: col, gridRow: row }}
            aria-hidden
          >
            {q.label}
          </div>
        ))}

        {ys.map((y, yi) =>
          RATING_VALUES.map((x, xi) => {
            const items = cells.get(`${x}-${y}`) ?? [];
            const tooltipSide = xi <= 1 ? 'left-0' : xi >= 3 ? 'right-0' : 'left-1/2 -translate-x-1/2';
            const borders = [
              x === HIGH ? 'border-l-2 border-l-slate-300' : 'border-l border-l-slate-100',
              y === HIGH ? 'border-b-2 border-b-slate-300' : y > 1 ? 'border-b border-b-slate-100' : 'border-b border-b-slate-300',
              x === 5 ? 'border-r border-r-slate-100' : '',
              y === 5 ? 'border-t border-t-slate-100' : '',
            ].join(' ');
            return (
              <div
                key={`${x}-${y}`}
                className={`relative flex flex-wrap content-center items-center justify-center gap-0.5 p-1 ${borders} ${x === 1 ? 'border-l-slate-300' : ''}`}
                style={{ gridColumn: x + 1, gridRow: yi + 1 }}
              >
                {items.map((r) => {
                  const s = SERIES[r.category]!;
                  return (
                    <div key={r.id} className="group relative">
                      <button
                        type="button"
                        onClick={() => navigate(`/records/${r.id}`)}
                        className="flex h-6 w-6 items-center justify-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
                        aria-label={`${r.title}（${CATEGORY_CONFIG[r.category].label}）苦労度${r.difficulty}・うれしかった度${r.joy}`}
                      >
                        <span
                          className={`block ring-2 ring-white transition group-hover:scale-125 ${
                            s.shape === 'diamond' ? 'h-3 w-3 rotate-45 rounded-[2px]' : 'h-3.5 w-3.5 rounded-full'
                          }`}
                          style={{ background: s.color }}
                        />
                      </button>
                      <div
                        role="tooltip"
                        className={`pointer-events-none absolute bottom-full z-30 mb-1 hidden w-max max-w-[14rem] rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg group-focus-within:block group-hover:block ${tooltipSide}`}
                      >
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <SeriesMark category={r.category} size={9} />
                          {CATEGORY_CONFIG[r.category].label}
                        </div>
                        <div className="mt-0.5 font-bold">{r.title}</div>
                        <div className="mt-1 text-slate-300">
                          苦労度 {r.difficulty}/5・うれしかった度 {r.joy}/5
                        </div>
                        <div className="mt-0.5 text-slate-400">{QUADRANTS[quadrantOf(r)].label}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          }),
        )}
        {/* 縦軸目盛 */}
        {ys.map((y, yi) => (
          <div
            key={`y${y}`}
            className="flex items-center justify-end pr-1.5 text-xs tabular-nums text-slate-500"
            style={{ gridColumn: 1, gridRow: yi + 1 }}
          >
            {y}
          </div>
        ))}
      </div>
      {/* 横軸目盛 */}
      <div className="grid grid-cols-[1.25rem_repeat(5,minmax(0,1fr))] pt-1">
        <span />
        {RATING_VALUES.map((x) => (
          <span key={x} className="text-center text-xs tabular-nums text-slate-500">
            {x}
          </span>
        ))}
      </div>
      <div className="mt-0.5 flex items-center justify-end gap-1 text-xs font-medium text-slate-600">
        <D.icon className={`h-3.5 w-3.5 ${D.filled}`} aria-hidden />
        苦労度 →
      </div>
    </div>
  );
}

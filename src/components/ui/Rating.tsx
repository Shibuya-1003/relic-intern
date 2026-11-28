import { useRef, type KeyboardEvent } from 'react';
import type { Rating } from '../../types/career';
import { RATING_CONFIG, RATING_VALUES, ratingText, type RatingKind } from '../../lib/ratings';

interface InputProps {
  id?: string;
  kind: RatingKind;
  value: Rating | null;
  onChange: (value: Rating | null) => void;
}

/** 5段階評価の入力。ラジオグループとして矢印キーでも操作可能 */
export function RatingInput({ id, kind, value, onChange }: InputProps) {
  const c = RATING_CONFIG[kind];
  const Icon = c.icon;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent, v: Rating) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(5, v + 1);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(1, v - 1);
    if (next !== null) {
      e.preventDefault();
      onChange(next as Rating);
      refs.current[next - 1]?.focus();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <div id={id} role="radiogroup" aria-label={`${c.label}（1:低い〜5:高い）`} className="flex items-center gap-1">
        {RATING_VALUES.map((v) => {
          const active = value !== null && v <= value;
          const checked = value === v;
          return (
            <button
              key={v}
              ref={(el) => (refs.current[v - 1] = el)}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={`${c.label} ${ratingText(kind, v)}`}
              title={ratingText(kind, v)}
              tabIndex={checked || (value === null && v === 1) ? 0 : -1}
              onClick={() => onChange(checked ? null : v)}
              onKeyDown={(e) => onKey(e, v)}
              className={`flex h-11 w-11 flex-col items-center justify-center rounded-xl transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-4 ${c.ring}`}
            >
              <Icon className={`h-6 w-6 transition ${active ? c.filled : c.empty}`} strokeWidth={2} />
              <span className={`text-[10px] leading-none tabular-nums ${active ? 'font-bold text-slate-700' : 'text-slate-400'}`}>{v}</span>
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-2 text-sm" aria-live="polite">
        {value ? (
          <>
            <span className={`rounded-full px-2.5 py-0.5 font-medium ring-1 ring-inset ${c.chip}`}>{ratingText(kind, value)}</span>
            <button type="button" onClick={() => onChange(null)} className="text-xs text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline">
              クリア
            </button>
          </>
        ) : (
          <span className="text-slate-400">未評価</span>
        )}
      </div>
    </div>
  );
}

/** 評価の表示（読み取り専用） */
export function RatingDisplay({ kind, value, compact = false }: { kind: RatingKind; value: Rating; compact?: boolean }) {
  const c = RATING_CONFIG[kind];
  const Icon = c.icon;
  const text = `${c.label} ${ratingText(kind, value)}`;

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${c.chip}`} title={text} aria-label={text}>
        <Icon className={`h-3 w-3 ${c.filled}`} aria-hidden />
        {c.label} {value}/5
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2" role="img" aria-label={text}>
      <span className="flex gap-0.5" aria-hidden>
        {RATING_VALUES.map((v) => (
          <Icon key={v} className={`h-5 w-5 ${v <= value ? c.filled : c.empty}`} />
        ))}
      </span>
      <span className="text-sm font-medium text-slate-800">{ratingText(kind, value)}</span>
    </div>
  );
}

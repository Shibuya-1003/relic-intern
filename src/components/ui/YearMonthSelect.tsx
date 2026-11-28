import { parseYM, toYM, toWarekiYear } from '../../lib/date';

interface Props {
  id?: string;
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  invalid?: boolean;
  /** 未来の年をどこまで選択可能にするか */
  futureYears?: number;
}

/**
 * 年・月を2つのセレクトで入力するコンポーネント。
 * <input type="month"> は Safari / Firefox で非対応のため自前実装。
 */
export function YearMonthSelect({ id, value, onChange, disabled, invalid, futureYears = 6 }: Props) {
  const parsed = parseYM(value);
  const thisYear = new Date().getFullYear();
  const years: number[] = [];
  for (let y = thisYear + futureYears; y >= 1960; y--) years.push(y);

  const cls = `input pr-8 ${invalid ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100' : ''}`;

  return (
    <div className="grid grid-cols-[1fr_auto] gap-2">
      <select
        id={id}
        className={cls}
        disabled={disabled}
        value={parsed?.year ?? ''}
        aria-label="年"
        onChange={(e) => {
          const y = Number(e.target.value);
          if (!y) return onChange(null);
          onChange(toYM(y, parsed?.month ?? 4));
        }}
      >
        <option value="">年を選択</option>
        {years.map((y) => (
          <option key={y} value={y}>
            {y}年（{toWarekiYear(y, 12)}）
          </option>
        ))}
      </select>
      <select
        className={`${cls} w-24`}
        disabled={disabled || !parsed}
        value={parsed?.month ?? ''}
        aria-label="月"
        onChange={(e) => parsed && onChange(toYM(parsed.year, Number(e.target.value)))}
      >
        {!parsed && <option value="">月</option>}
        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
          <option key={m} value={m}>
            {m}月
          </option>
        ))}
      </select>
    </div>
  );
}

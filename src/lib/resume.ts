import type { CareerRecord } from '../types/career';
import { compareYM, formatYear, parseYM, type EraMode } from './date';

export interface ResumeLine {
  key: string;
  year: string;
  month: string;
  content: string;
  align?: 'left' | 'center' | 'right';
  /** 見出し行（「学歴」「職歴」など） */
  heading?: boolean;
  recordId?: string;
}

interface Event {
  ym: string;
  content: string;
  recordId: string;
  order: number;
}

function joinName(...parts: (string | null | undefined)[]): string {
  return parts.filter((p) => p && p.trim()).join(' ');
}

function eventsForRecord(r: CareerRecord): Event[] {
  const events: Event[] = [];
  if (r.category === 'education') {
    const name = joinName(r.title, r.subtitle);
    if (r.start_date) events.push({ ym: r.start_date, content: `${name} 入学`, recordId: r.id, order: 0 });
    if (r.end_date && (!r.is_current || (r.status ?? '').includes('見込み'))) {
      events.push({ ym: r.end_date, content: `${name} ${r.status || '卒業'}`, recordId: r.id, order: 1 });
    }
  } else if (r.category === 'work') {
    const type = r.employment_type && r.employment_type !== '正社員' ? `（${r.employment_type}）` : '';
    if (r.start_date) {
      const sub = r.subtitle ? `　${r.subtitle}に配属` : '';
      events.push({ ym: r.start_date, content: `${r.title} 入社${type}${sub}`, recordId: r.id, order: 0 });
    }
    if (r.end_date && !r.is_current) {
      events.push({ ym: r.end_date, content: r.status || '一身上の都合により退職', recordId: r.id, order: 1 });
    }
  } else if (r.category === 'qualification') {
    if (r.start_date) {
      events.push({
        ym: r.start_date,
        content: `${joinName(r.title, r.score)} ${r.status || '取得'}`,
        recordId: r.id,
        order: 0,
      });
    }
  }
  return events;
}

function toLines(events: Event[], mode: EraMode, prefix: string): ResumeLine[] {
  return events
    .sort((a, b) => compareYM(a.ym, b.ym) || a.order - b.order)
    .map((e, i) => {
      const p = parseYM(e.ym)!;
      return {
        key: `${prefix}-${e.recordId}-${i}`,
        year: formatYear(p.year, p.month, mode).replace(/年$/, ''),
        month: String(p.month),
        content: e.content,
        recordId: e.recordId,
      };
    });
}

/** 履歴書「学歴・職歴」欄の行を生成 */
export function buildHistoryLines(records: CareerRecord[], mode: EraMode): ResumeLine[] {
  const target = records.filter((r) => r.show_on_resume);
  const edu = target.filter((r) => r.category === 'education').flatMap(eventsForRecord);
  const works = target.filter((r) => r.category === 'work');
  const work = works.flatMap(eventsForRecord);

  const lines: ResumeLine[] = [{ key: 'h-edu', year: '', month: '', content: '学歴', align: 'center', heading: true }];
  lines.push(...toLines(edu, mode, 'edu'));
  lines.push({ key: 'h-work', year: '', month: '', content: '職歴', align: 'center', heading: true });
  if (work.length === 0) {
    lines.push({ key: 'work-none', year: '', month: '', content: 'なし' });
  } else {
    lines.push(...toLines(work, mode, 'work'));
    if (works.some((w) => w.is_current)) {
      lines.push({ key: 'work-current', year: '', month: '', content: '現在に至る', align: 'right' });
    }
  }
  lines.push({ key: 'end', year: '', month: '', content: '以上', align: 'right' });
  return lines;
}

/** 履歴書「免許・資格」欄の行を生成 */
export function buildQualificationLines(records: CareerRecord[], mode: EraMode): ResumeLine[] {
  const target = records.filter((r) => r.show_on_resume && r.category === 'qualification');
  const lines = toLines(target.flatMap(eventsForRecord), mode, 'qual');
  if (lines.length === 0) return [{ key: 'qual-none', year: '', month: '', content: '特になし' }];
  lines.push({ key: 'qual-end', year: '', month: '', content: '以上', align: 'right' });
  return lines;
}

/** 単一レコードから生成される履歴書の行（詳細画面のプレビュー用） */
export function buildLinesForRecord(record: CareerRecord, mode: EraMode): ResumeLine[] {
  return toLines(eventsForRecord(record), mode, 'single');
}

/** Excel / スプレッドシートに貼り付けやすいタブ区切り形式 */
export function lineToText(line: ResumeLine): string {
  return [line.year, line.month, line.content].join('\t');
}

export function linesToText(lines: ResumeLine[]): string {
  return lines.map(lineToText).join('\n');
}

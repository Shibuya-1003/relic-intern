import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Printer, Info, ClipboardList } from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import { useToast } from '../context/ToastContext';
import { calcAge, formatYM, type EraMode } from '../lib/date';
import { buildHistoryLines, buildQualificationLines, lineToText, linesToText, type ResumeLine } from '../lib/resume';
import { copyText } from '../lib/clipboard';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';

function ResumeTable({ title, lines, onCopyAll }: { title: string; lines: ResumeLine[]; onCopyAll: () => void }) {
  const toast = useToast();
  return (
    <section className="card overflow-hidden print:break-inside-avoid print:rounded-none print:border-slate-800 print:shadow-none">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-5">
        <h2 className="font-bold text-slate-900">{title}</h2>
        <Button variant="secondary" size="sm" onClick={onCopyAll} className="print:hidden">
          <ClipboardList className="h-4 w-4" />
          まとめてコピー
        </Button>
      </div>
      <table className="w-full table-fixed text-sm">
        <thead className="bg-slate-50 text-xs text-slate-500">
          <tr>
            <th className="w-14 border-r border-slate-200 py-2 font-medium sm:w-20">年</th>
            <th className="w-9 border-r border-slate-200 py-2 font-medium sm:w-12">月</th>
            <th className="py-2 font-medium">{title}</th>
            <th className="w-9 print:hidden" />
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.key} className="group border-t border-slate-100 hover:bg-brand-50/40">
              <td className="border-r border-slate-100 py-2.5 text-center tabular-nums text-slate-700">{l.year}</td>
              <td className="border-r border-slate-100 py-2.5 text-center tabular-nums text-slate-700">{l.month}</td>
              <td
                className={`break-words px-2.5 py-2.5 text-slate-800 sm:px-3 ${l.heading ? 'font-bold tracking-[0.5em]' : ''} ${
                  l.align === 'center' ? 'text-center' : l.align === 'right' ? 'text-right' : ''
                }`}
              >
                {l.recordId ? (
                  <Link to={`/records/${l.recordId}`} className="hover:text-brand-700 hover:underline">
                    {l.content}
                  </Link>
                ) : (
                  l.content
                )}
              </td>
              <td className="pr-2 text-right print:hidden">
                {!l.heading && (
                  <button
                    type="button"
                    onClick={async () => (await copyText(l.year ? lineToText(l) : l.content)) && toast('1行コピーしました')}
                    className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white hover:text-brand-600 group-hover:text-slate-500"
                    aria-label={`「${l.content}」をコピー`}
                    title="この行をコピー"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function ResumePage() {
  const { records, profile } = useCareer();
  const toast = useToast();
  const [era, setEra] = useState<EraMode>('seireki');

  const history = buildHistoryLines(records, era);
  const quals = buildQualificationLines(records, era);
  const hiddenCount = records.filter((r) => !r.show_on_resume && r.category !== 'activity').length;
  const age = calcAge(profile?.birth_date ?? null);
  const today = new Date();
  const todayYM = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

  const copyAll = async (lines: ResumeLine[], label: string) => {
    if (await copyText(linesToText(lines))) toast(`${label}をコピーしました`);
  };

  return (
    <div>
      <PageHeader
        title="履歴書アシスト"
        description="登録した経歴から、履歴書の「学歴・職歴」「免許・資格」欄の下書きを自動で作成します"
        actions={
          <div className="flex items-center gap-2 print:hidden">
            <div className="flex rounded-xl bg-slate-200/60 p-1 text-sm">
              {(['seireki', 'wareki'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setEra(m)}
                  className={`rounded-lg px-3 py-1.5 font-medium transition ${era === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
                >
                  {m === 'seireki' ? '西暦' : '和暦'}
                </button>
              ))}
            </div>
            <Button variant="secondary" onClick={() => window.print()} className="hidden sm:inline-flex">
              <Printer className="h-4 w-4" />
              印刷
            </Button>
          </div>
        }
      />

      <div className="mb-5 flex gap-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-sm text-slate-600 print:hidden">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
        <div className="space-y-1">
          <p>
            各行の <Copy className="inline h-3.5 w-3.5" /> で1行ずつ、「まとめてコピー」で欄全体をコピーできます。
            コピーした内容は「年・月・内容」がタブ区切りなので、Excel やスプレッドシートの履歴書テンプレートにそのまま貼り付けられます。
          </p>
          {hiddenCount > 0 && (
            <p>
              アルバイト・インターンなど <span className="font-medium text-slate-800">{hiddenCount}件</span>{' '}
              は非掲載に設定されています。
              <Link to="/records" className="ml-1 font-medium text-brand-600 hover:underline">
                経歴一覧で確認
              </Link>
            </p>
          )}
        </div>
      </div>

      {/* 基本情報 */}
      <section className="card mb-5 grid grid-cols-2 gap-px overflow-hidden bg-slate-100 sm:grid-cols-4 print:shadow-none">
        {[
          ['作成日', formatYM(todayYM, era).replace(/月$/, `月${today.getDate()}日`) + ' 現在'],
          ['氏名', profile?.full_name || '未設定'],
          ['ふりがな', profile?.full_name_kana || '未設定'],
          ['生年月日', profile?.birth_date ? `${formatYM(profile.birth_date.slice(0, 7), era)}${Number(profile.birth_date.slice(8, 10))}日生（満${age}歳）` : '未設定'],
        ].map(([label, value]) => (
          <div key={label} className="bg-white px-4 py-3">
            <div className="text-xs text-slate-400">{label}</div>
            <div className="mt-0.5 text-sm font-medium text-slate-800">{value}</div>
          </div>
        ))}
      </section>
      {!profile?.full_name && (
        <p className="-mt-3 mb-5 text-right text-xs print:hidden">
          <Link to="/settings" className="text-brand-600 hover:underline">
            プロフィールを設定する →
          </Link>
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 print:block print:space-y-6">
        <ResumeTable title="学歴・職歴" lines={history} onCopyAll={() => copyAll(history, '学歴・職歴')} />
        <ResumeTable title="免許・資格" lines={quals} onCopyAll={() => copyAll(quals, '免許・資格')} />
      </div>
    </div>
  );
}

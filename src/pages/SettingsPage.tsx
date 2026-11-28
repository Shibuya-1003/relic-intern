import { useEffect, useState, type FormEvent } from 'react';
import { Download, RotateCcw, Trash2, Database } from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/Modal';

export function SettingsPage() {
  const { profile, records, saveProfile, resetToSample, clearAll } = useCareer();
  const toast = useToast();
  const [form, setForm] = useState({ full_name: '', full_name_kana: '', birth_date: '' });
  const [confirm, setConfirm] = useState<'reset' | 'clear' | null>(null);

  useEffect(() => {
    if (profile) setForm({ full_name: profile.full_name, full_name_kana: profile.full_name_kana, birth_date: profile.birth_date ?? '' });
  }, [profile]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    await saveProfile({ ...form, birth_date: form.birth_date || null });
    toast('プロフィールを保存しました');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ profile, records, exported_at: new Date().toISOString() }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rireki-show-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="設定" description="プロフィールとデータの管理" />

      <form onSubmit={handleSave} className="card space-y-5 p-5 sm:p-6">
        <div>
          <h2 className="font-bold text-slate-900">プロフィール</h2>
          <p className="text-sm text-slate-500">履歴書アシストの基本情報欄に表示されます</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="full_name">氏名</label>
            <input id="full_name" className="input" value={form.full_name} placeholder="例）山田 さくら" onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="full_name_kana">ふりがな</label>
            <input id="full_name_kana" className="input" value={form.full_name_kana} placeholder="例）やまだ さくら" onChange={(e) => setForm({ ...form, full_name_kana: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="birth_date">生年月日</label>
            <input id="birth_date" type="date" className="input" value={form.birth_date} onChange={(e) => setForm({ ...form, birth_date: e.target.value })} />
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="submit">保存する</Button>
        </div>
      </form>

      <section className="card mt-6 divide-y divide-slate-100">
        <div className="p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-bold text-slate-900">
            <Database className="h-4 w-4 text-slate-400" />
            データ管理
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            現在は {records.length} 件の経歴がこのブラウザに保存されています。今後のアップデートでクラウド保存（ログイン）に対応予定です。
          </p>
        </div>
        {[
          { icon: Download, title: 'データをエクスポート', desc: 'すべての経歴をJSONファイルとして保存します', action: <Button variant="secondary" size="sm" onClick={handleExport}>エクスポート</Button> },
          { icon: RotateCcw, title: 'サンプルデータに戻す', desc: '現在のデータを消去し、サンプルデータを読み込みます', action: <Button variant="secondary" size="sm" onClick={() => setConfirm('reset')}>リセット</Button> },
          { icon: Trash2, title: 'すべての経歴を削除', desc: '登録した経歴をすべて削除して、まっさらな状態から始めます', action: <Button variant="danger" size="sm" onClick={() => setConfirm('clear')}>削除</Button> },
        ].map(({ icon: Icon, title, desc, action }) => (
          <div key={title} className="flex items-center gap-4 p-5 sm:px-6">
            <Icon className="h-5 w-5 shrink-0 text-slate-400" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-slate-800">{title}</div>
              <div className="text-xs text-slate-500">{desc}</div>
            </div>
            {action}
          </div>
        ))}
      </section>

      <ConfirmDialog
        open={confirm === 'reset'}
        title="サンプルデータに戻しますか？"
        message="現在登録されている経歴はすべて置き換えられます。"
        confirmLabel="リセットする"
        onConfirm={async () => {
          await resetToSample();
          setConfirm(null);
          toast('サンプルデータを読み込みました');
        }}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'clear'}
        title="すべての経歴を削除しますか？"
        message="この操作は取り消せません。必要に応じて先にエクスポートしてください。"
        confirmLabel="すべて削除する"
        onConfirm={async () => {
          await clearAll();
          setConfirm(null);
          toast('すべての経歴を削除しました');
        }}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}

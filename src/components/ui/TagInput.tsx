import { useState } from 'react';
import { X } from 'lucide-react';

export function TagInput({ id, value, onChange }: { id?: string; value: string[]; onChange: (tags: string[]) => void }) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const tags = draft
      .split(/[,、]/)
      .map((t) => t.trim())
      .filter((t) => t && !value.includes(t));
    if (tags.length) onChange([...value, ...tags]);
    setDraft('');
  };

  return (
    <div className="input flex min-h-[46px] flex-wrap items-center gap-1.5 py-1.5 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100">
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-slate-100 py-0.5 pl-2.5 pr-1 text-sm text-slate-700">
          #{tag}
          <button
            type="button"
            className="rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
            onClick={() => onChange(value.filter((t) => t !== tag))}
            aria-label={`${tag}を削除`}
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        className="min-w-[8rem] flex-1 border-0 bg-transparent p-1 text-[15px] outline-none placeholder:text-slate-400"
        value={draft}
        placeholder={value.length ? '' : '例）リーダー、マーケティング（Enterで追加）'}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
            e.preventDefault();
            add();
          } else if (e.key === 'Backspace' && !draft && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={add}
      />
    </div>
  );
}

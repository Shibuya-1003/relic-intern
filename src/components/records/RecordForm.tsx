import { useState, type FormEvent, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { CareerCategory, CareerRecordInput } from '../../types/career';
import { CATEGORY_CONFIG, CATEGORY_LIST, createEmptyInput } from '../../lib/categories';
import { validateRecord, type FieldErrors } from '../../lib/validation';
import { YearMonthSelect } from '../ui/YearMonthSelect';
import { TagInput } from '../ui/TagInput';
import { Button } from '../ui/Button';
import { RatingInput } from '../ui/Rating';

interface Props {
  initial: CareerRecordInput;
  submitLabel: string;
  onSubmit: (input: CareerRecordInput) => Promise<void>;
  onCancel: () => void;
}

function Field({ label, htmlFor, required, optional, error, hint, children }: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label">
        {label}
        {required && <span className="ml-1.5 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-600">必須</span>}
        {optional && <span className="ml-1.5 text-xs font-normal text-slate-400">任意</span>}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-sm text-rose-600">{error}</p> : hint && <p className="mt-1.5 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export function RecordForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState<CareerRecordInput>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const config = CATEGORY_CONFIG[values.category];
  const f = config.fields;

  const set = <K extends keyof CareerRecordInput>(key: K, value: CareerRecordInput[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const changeCategory = (category: CareerCategory) => {
    if (category === values.category) return;
    // 共通項目は引き継ぎ、カテゴリ固有の項目はデフォルトに戻す
    const empty = createEmptyInput(category);
    setValues({
      ...empty,
      title: values.title,
      subtitle: values.subtitle,
      start_date: values.start_date,
      end_date: category === 'qualification' ? null : values.end_date,
      description: values.description,
      tags: values.tags,
      difficulty: CATEGORY_CONFIG[category].fields.ratings ? values.difficulty : null,
      joy: CATEGORY_CONFIG[category].fields.ratings ? values.joy : null,
    });
    setErrors({});
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateRecord(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`field-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const cleaned: CareerRecordInput = {
        ...values,
        title: values.title.trim(),
        subtitle: values.subtitle.trim(),
        end_date: values.is_current && !values.status?.includes('見込み') ? null : values.end_date,
        status: f.status ? values.status : null,
        employment_type: f.employmentType ? values.employment_type : null,
        score: f.score ? values.score?.trim() || null : null,
        difficulty: f.ratings ? values.difficulty : null,
        joy: f.ratings ? values.joy : null,
        is_current: f.current ? values.is_current : false,
      };
      await onSubmit(cleaned);
    } finally {
      setSubmitting(false);
    }
  };

  const endDisabled = values.is_current && !(values.category === 'education' && values.status?.includes('見込み'));

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* カテゴリ選択 */}
      <section className="card p-5 sm:p-6">
        <h2 className="mb-3 text-sm font-bold text-slate-900">カテゴリ</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CATEGORY_LIST.map((c) => {
            const active = c.key === values.category;
            const Icon = c.icon;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => changeCategory(c.key)}
                aria-pressed={active}
                className={`relative flex flex-col items-start gap-1 rounded-xl border-2 p-3 text-left transition ${
                  active ? 'border-brand-500 bg-brand-50/60' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${c.iconBg}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-sm font-bold text-slate-800">{c.label}</span>
                <span className="text-[11px] leading-tight text-slate-500">{c.description}</span>
                {active && (
                  <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 基本情報 */}
      <section className="card space-y-5 p-5 sm:p-6">
        <h2 className="text-sm font-bold text-slate-900">基本情報</h2>
        <Field label={f.title.label} htmlFor="field-title" required error={errors.title}>
          <input
            id="field-title"
            className={`input ${errors.title ? 'border-rose-400' : ''}`}
            value={values.title}
            placeholder={f.title.placeholder}
            onChange={(e) => set('title', e.target.value)}
          />
        </Field>

        {f.subtitle && (
          <Field label={f.subtitle.label} htmlFor="field-subtitle" optional>
            <input
              id="field-subtitle"
              className="input"
              value={values.subtitle}
              placeholder={f.subtitle.placeholder}
              onChange={(e) => set('subtitle', e.target.value)}
            />
          </Field>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          {f.employmentType && (
            <Field label={f.employmentType.label} htmlFor="field-employment_type">
              <select
                id="field-employment_type"
                className="input"
                value={values.employment_type ?? ''}
                onChange={(e) => set('employment_type', e.target.value)}
              >
                {f.employmentType.options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
          )}
          {f.score && (
            <Field label={f.score.label} htmlFor="field-score" optional>
              <input
                id="field-score"
                className="input"
                value={values.score ?? ''}
                placeholder={f.score.placeholder}
                onChange={(e) => set('score', e.target.value)}
              />
            </Field>
          )}
        </div>
      </section>

      {/* 期間 */}
      <section className="card space-y-5 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">{values.category === 'qualification' ? '取得日' : '期間'}</h2>
          {f.current && (
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                checked={values.is_current}
                onChange={(e) => {
                  set('is_current', e.target.checked);
                  if (values.category === 'education') set('status', e.target.checked ? '卒業見込み' : '卒業');
                }}
              />
              {f.current.label}
            </label>
          )}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={f.start.label} htmlFor="field-start_date" required error={errors.start_date}>
            <YearMonthSelect
              id="field-start_date"
              value={values.start_date}
              onChange={(v) => set('start_date', v)}
              invalid={!!errors.start_date}
            />
          </Field>
          {f.end && (
            <Field
              label={f.end.label}
              htmlFor="field-end_date"
              optional={f.end.optional}
              error={errors.end_date}
              hint={endDisabled ? `${f.current?.label}のため入力不要です` : undefined}
            >
              <YearMonthSelect
                id="field-end_date"
                value={endDisabled ? null : values.end_date}
                onChange={(v) => set('end_date', v)}
                disabled={endDisabled}
                invalid={!!errors.end_date}
              />
            </Field>
          )}
        </div>
        {f.status && !(values.category === 'work' && values.is_current) && (
          <Field label={f.status.label} htmlFor="field-status">
            <div className="flex flex-wrap gap-2" id="field-status">
              {f.status.options.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => set('status', o)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition ${
                    values.status === o
                      ? 'border-brand-500 bg-brand-50 font-medium text-brand-700'
                      : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </Field>
        )}
      </section>

      {/* 詳細 */}
      <section className="card space-y-5 p-5 sm:p-6">
        <h2 className="text-sm font-bold text-slate-900">詳細・ふりかえり</h2>
        <Field label={f.description.label} htmlFor="field-description" optional>
          <textarea
            id="field-description"
            rows={5}
            className="input resize-y leading-relaxed"
            value={values.description}
            placeholder={f.description.placeholder}
            onChange={(e) => set('description', e.target.value)}
          />
        </Field>
        {f.ratings && (
          <div className="grid gap-5 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
            <p className="text-xs text-slate-500 sm:col-span-2">
              そのときの気持ちを残しておくと、あとでふりかえるときや面接で「大変だったこと・やりがい」を話すときに役立ちます（1:低い〜5:高い）
            </p>
            <Field label="苦労度" htmlFor="field-difficulty" optional>
              <RatingInput id="field-difficulty" kind="difficulty" value={values.difficulty} onChange={(v) => set('difficulty', v)} />
            </Field>
            <Field label="うれしかった度" htmlFor="field-joy" optional>
              <RatingInput id="field-joy" kind="joy" value={values.joy} onChange={(v) => set('joy', v)} />
            </Field>
          </div>
        )}
        <Field label="タグ" htmlFor="field-tags" optional hint="強みやスキルをタグで残すと、職務経歴書や面接準備で探しやすくなります">
          <TagInput id="field-tags" value={values.tags} onChange={(t) => set('tags', t)} />
        </Field>
        {values.category !== 'activity' && (
          <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-slate-50 p-4">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              checked={values.show_on_resume}
              onChange={(e) => set('show_on_resume', e.target.checked)}
            />
            <span>
              <span className="block text-sm font-medium text-slate-800">履歴書アシストに表示する</span>
              <span className="block text-xs text-slate-500">アルバイトやインターンなど、履歴書に書かない経歴はオフにしましょう</span>
            </span>
          </label>
        )}
      </section>

      <div className="flex gap-2 sm:justify-end">
        <Button variant="secondary" size="lg" onClick={onCancel} className="flex-1 sm:flex-none">
          キャンセル
        </Button>
        <Button type="submit" size="lg" disabled={submitting} className="flex-[2] sm:flex-none sm:px-8">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

-- 履歴Show（りれきショー） Supabase スキーマ案
-- src/types/career.ts の CareerRecord / Profile と 1:1 で対応しています。

create table if not exists public.profiles (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  full_name      text not null default '',
  full_name_kana text not null default '',
  birth_date     date,
  updated_at     timestamptz not null default now()
);

create table if not exists public.career_records (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade default auth.uid(),
  category        text not null check (category in ('education', 'work', 'qualification', 'activity')),
  title           text not null,
  subtitle        text not null default '',
  start_date      text check (start_date ~ '^\d{4}-\d{2}$'),  -- 'YYYY-MM'
  end_date        text check (end_date ~ '^\d{4}-\d{2}$'),
  is_current      boolean not null default false,
  status          text,
  employment_type text,
  score           text,
  difficulty      smallint check (difficulty between 1 and 5),  -- 苦労度（資格・活動実績）
  joy             smallint check (joy between 1 and 5),         -- うれしかった度（資格・活動実績）
  description     text not null default '',
  tags            text[] not null default '{}',
  show_on_resume  boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists career_records_user_idx on public.career_records (user_id, category, start_date);

-- Row Level Security：本人のデータのみ読み書き可能
alter table public.profiles enable row level security;
alter table public.career_records enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own records" on public.career_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

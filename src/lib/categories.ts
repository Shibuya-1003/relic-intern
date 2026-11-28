import { BookOpen, Briefcase, Award, Sparkles, type LucideIcon } from 'lucide-react';
import type { CareerCategory, CareerRecordInput } from '../types/career';

export interface CategoryConfig {
  key: CareerCategory;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  /** Tailwind クラス（バッジ・アイコン背景・ボーダー） */
  badge: string;
  iconBg: string;
  dot: string;
  fields: {
    title: { label: string; placeholder: string };
    subtitle: { label: string; placeholder: string } | null;
    start: { label: string };
    end: { label: string; optional?: boolean } | null;
    current: { label: string } | null;
    status: { label: string; options: string[] } | null;
    employmentType: { label: string; options: string[] } | null;
    score: { label: string; placeholder: string } | null;
    /** 苦労度・うれしかった度の評価を入力できるか */
    ratings: boolean;
    description: { label: string; placeholder: string };
  };
  defaultShowOnResume: boolean;
}

export const CATEGORY_CONFIG: Record<CareerCategory, CategoryConfig> = {
  education: {
    key: 'education',
    label: '学歴',
    shortLabel: '学歴',
    description: '高校・大学・専門学校など',
    icon: BookOpen,
    badge: 'bg-sky-50 text-sky-700 ring-sky-200',
    iconBg: 'bg-sky-100 text-sky-600',
    dot: 'bg-sky-500',
    fields: {
      title: { label: '学校名', placeholder: '例）さくら大学' },
      subtitle: { label: '学部・学科・コース', placeholder: '例）経済学部 経営学科' },
      start: { label: '入学年月' },
      end: { label: '卒業（予定）年月', optional: true },
      current: { label: '在学中' },
      status: { label: '卒業区分', options: ['卒業', '卒業見込み', '修了', '修了見込み', '中途退学'] },
      employmentType: null,
      score: null,
      ratings: false,
      description: { label: '学んだこと・研究テーマ', placeholder: '例）ゼミでは地域マーケティングを研究…' },
    },
    defaultShowOnResume: true,
  },
  work: {
    key: 'work',
    label: '職歴',
    shortLabel: '職歴',
    description: '正社員・アルバイト・インターンなど',
    icon: Briefcase,
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-600',
    dot: 'bg-emerald-500',
    fields: {
      title: { label: '会社・組織名', placeholder: '例）株式会社ネクストリンク' },
      subtitle: { label: '部署・役職', placeholder: '例）営業部 法人営業課' },
      start: { label: '入社年月' },
      end: { label: '退職年月', optional: true },
      current: { label: '在職中' },
      status: {
        label: '退職理由',
        options: ['一身上の都合により退職', '会社都合により退職', '契約期間満了により退職', '退職'],
      },
      employmentType: {
        label: '雇用形態',
        options: ['正社員', '契約社員', '派遣社員', 'アルバイト・パート', 'インターン', '業務委託'],
      },
      score: null,
      ratings: false,
      description: { label: '業務内容・実績', placeholder: '例）新規顧客開拓を担当し、売上目標120%達成…' },
    },
    defaultShowOnResume: true,
  },
  qualification: {
    key: 'qualification',
    label: '資格・免許',
    shortLabel: '資格',
    description: '国家資格・検定・運転免許など',
    icon: Award,
    badge: 'bg-amber-50 text-amber-700 ring-amber-200',
    iconBg: 'bg-amber-100 text-amber-600',
    dot: 'bg-amber-500',
    fields: {
      title: { label: '資格・免許名', placeholder: '例）日商簿記検定2級' },
      subtitle: { label: '発行・認定団体', placeholder: '例）日本商工会議所' },
      start: { label: '取得年月' },
      end: { label: '有効期限', optional: true },
      current: null,
      status: { label: '区分', options: ['取得', '合格', '登録', '修了'] },
      employmentType: null,
      score: { label: 'スコア・級', placeholder: '例）785点' },
      ratings: true,
      description: { label: 'メモ', placeholder: '例）勉強期間3ヶ月。次は1級に挑戦…' },
    },
    defaultShowOnResume: true,
  },
  activity: {
    key: 'activity',
    label: '活動実績',
    shortLabel: '活動',
    description: 'ゼミ・ボランティア・受賞・成果など',
    icon: Sparkles,
    badge: 'bg-violet-50 text-violet-700 ring-violet-200',
    iconBg: 'bg-violet-100 text-violet-600',
    dot: 'bg-violet-500',
    fields: {
      title: { label: '活動・実績名', placeholder: '例）子ども食堂ボランティア' },
      subtitle: { label: '役割・所属', placeholder: '例）運営リーダー' },
      start: { label: '開始年月（実績日）' },
      end: { label: '終了年月', optional: true },
      current: { label: '継続中' },
      status: null,
      employmentType: null,
      score: null,
      ratings: true,
      description: {
        label: '活動内容・成果・ふりかえり',
        placeholder: '例）何をしたか／工夫したこと／得られた成果や学び…',
      },
    },
    defaultShowOnResume: false,
  },
};

export const CATEGORY_LIST = Object.values(CATEGORY_CONFIG);

export function createEmptyInput(category: CareerCategory): CareerRecordInput {
  const config = CATEGORY_CONFIG[category];
  return {
    category,
    title: '',
    subtitle: '',
    start_date: null,
    end_date: null,
    is_current: false,
    status: config.fields.status?.options[0] ?? null,
    employment_type: config.fields.employmentType?.options[0] ?? null,
    score: null,
    difficulty: null,
    joy: null,
    description: '',
    tags: [],
    show_on_resume: config.defaultShowOnResume,
  };
}

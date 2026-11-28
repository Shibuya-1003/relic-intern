import type { CareerCategory } from '../../types/career';
import { CATEGORY_CONFIG } from '../../lib/categories';

export function CategoryBadge({ category, className = '' }: { category: CareerCategory; className?: string }) {
  const c = CATEGORY_CONFIG[category];
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${c.badge} ${className}`}>
      <Icon className="h-3 w-3" />
      {c.label}
    </span>
  );
}

export function CategoryIcon({ category, size = 'md' }: { category: CareerCategory; size?: 'sm' | 'md' | 'lg' }) {
  const c = CATEGORY_CONFIG[category];
  const Icon = c.icon;
  const box = size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-12 w-12 rounded-2xl' : 'h-10 w-10 rounded-xl';
  const icon = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';
  return (
    <span className={`flex shrink-0 items-center justify-center ${box} ${c.iconBg}`}>
      <Icon className={icon} />
    </span>
  );
}

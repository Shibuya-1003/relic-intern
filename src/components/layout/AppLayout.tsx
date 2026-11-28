import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { Home, List, FileText, Settings, Plus, ChartScatter } from 'lucide-react';
import { useEffect } from 'react';

const NAV = [
  { to: '/', label: 'ホーム', icon: Home, end: true },
  { to: '/records', label: '経歴一覧', icon: List, end: false },
  { to: '/reflection', label: 'ふりかえり', icon: ChartScatter, end: false },
  { to: '/resume', label: '履歴書アシスト', icon: FileText, end: false },
  { to: '/settings', label: '設定', icon: Settings, end: false },
];

/** スマホのボトムナビ（中央に追加ボタン）。設定はヘッダー右上へ */
const MOBILE_NAV = NAV.filter((n) => n.to !== '/settings');

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <img src="/favicon.svg" alt="" className="h-9 w-9" />
      <div className="leading-tight">
        <div className="text-lg font-bold tracking-tight text-slate-900">
          履歴<span className="text-brand-600">Show</span>
        </div>
        <div className="text-[10px] tracking-widest text-slate-400">りれきショー</div>
      </div>
    </Link>
  );
}

export function AppLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white px-4 py-6 md:flex print:hidden">
        <div className="px-2">
          <Logo />
        </div>
        <Link
          to="/records/new"
          className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-medium text-white shadow-sm shadow-brand-600/20 transition hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          経歴を追加
        </Link>
        <nav className="mt-6 flex flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>
        <p className="mt-auto px-3 text-xs leading-relaxed text-slate-400">
          データはこのブラウザ内に保存されています（プロトタイプ版）
        </p>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex h-14 items-center border-b border-slate-200 bg-white/90 px-4 backdrop-blur md:hidden print:hidden">
        <Logo />
        <NavLink
          to="/settings"
          aria-label="設定"
          className={({ isActive }) => `ml-auto rounded-xl p-2 ${isActive ? 'bg-brand-50 text-brand-600' : 'text-slate-500 hover:bg-slate-100'}`}
        >
          <Settings className="h-5 w-5" />
        </NavLink>
      </header>

      <main className="px-4 pb-28 pt-6 sm:px-6 md:ml-64 md:px-10 md:pb-12 md:pt-10 print:m-0 print:p-0">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden print:hidden">
        <div className="grid grid-cols-5">
          {MOBILE_NAV.slice(0, 2).map((item) => (
            <MobileNavItem key={item.to} {...item} />
          ))}
          <div className="flex items-center justify-center">
            <Link
              to="/records/new"
              aria-label="経歴を追加"
              className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30 ring-4 ring-white transition active:scale-95"
            >
              <Plus className="h-7 w-7" />
            </Link>
          </div>
          {MOBILE_NAV.slice(2).map((item) => (
            <MobileNavItem key={item.to} {...item} />
          ))}
        </div>
      </nav>
    </div>
  );
}

function MobileNavItem({ to, label, icon: Icon, end }: (typeof NAV)[number]) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${isActive ? 'text-brand-600' : 'text-slate-500'}`
      }
    >
      <Icon className="h-5 w-5" />
      {label === '履歴書アシスト' ? '履歴書' : label === '経歴一覧' ? '経歴' : label}
    </NavLink>
  );
}

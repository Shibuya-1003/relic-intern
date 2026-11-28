import { Link } from 'react-router-dom';
import { buttonClass } from '../components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <p className="text-5xl font-bold text-slate-200">404</p>
      <h1 className="mt-4 text-lg font-bold text-slate-800">ページが見つかりませんでした</h1>
      <p className="mt-1 text-sm text-slate-500">経歴が削除されたか、URLが間違っている可能性があります。</p>
      <Link to="/" className={buttonClass('primary', 'md', 'mt-6')}>
        ホームへ戻る
      </Link>
    </div>
  );
}

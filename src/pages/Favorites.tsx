import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Search, Bookmark } from 'lucide-react';
import { getSearchIndex } from '@/utils/data';
import { getFavorites, toggleFavorite } from '@/utils/favorites';
import { useI18n } from '@/hooks/useI18n';
import { getSafetyLevelClass, getSafetyLevelText } from '@/utils/analyze';
import type { SearchIndexItem } from '@/types';

export default function Favorites() {
  const { lang } = useI18n();
  const [favorites, setFavorites] = useState<SearchIndexItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const favIds = getFavorites();
    getSearchIndex().then(index => {
      const items = favIds.map(id => index.find(i => i.id === id)).filter(Boolean) as SearchIndexItem[];
      setFavorites(items);
      setLoading(false);
    });
  }, []);

  const handleRemove = (id: string) => {
    toggleFavorite(id);
    setFavorites(prev => prev.filter(f => f.id !== id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-forest-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl text-forest-950 mb-2">
          {lang === 'zh' ? '我的收藏' : 'My Favorites'}
        </h1>
        <p className="text-text-muted">
          {lang === 'zh'
            ? `已收藏 ${favorites.length} 种添加剂`
            : `${favorites.length} additives saved`}
        </p>
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-3xl bg-cream-dark flex items-center justify-center mx-auto mb-6">
            <Bookmark className="w-10 h-10 text-text-muted/40" />
          </div>
          <p className="font-display text-xl text-forest-900 mb-3">
            {lang === 'zh' ? '还没有收藏' : 'No favorites yet'}
          </p>
          <p className="text-text-muted text-sm mb-8 max-w-sm mx-auto">
            {lang === 'zh'
              ? '在详情页点击心形图标，即可将感兴趣的添加剂收藏到这里'
              : 'Click the heart icon on detail pages to save additives here'}
          </p>
          <Link
            to="/search"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-forest-600 to-forest-700 text-cream rounded-2xl font-medium hover:from-forest-500 hover:to-forest-600 transition-all shadow-card hover:shadow-elevated"
          >
            <Search className="w-5 h-5" />
            {lang === 'zh' ? '去搜索' : 'Go Search'}
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {favorites.map((item, i) => (
            <div
              key={item.id}
              className="flex items-center gap-4 bg-surface border border-border rounded-2xl p-4 md:p-5 group hover:shadow-card hover:border-forest-200 transition-all hover-lift"
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <Link to={`/detail/${item.id}`} className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-forest-900 text-base">{item.name}</span>
                  {item.eCode && (
                    <span className="text-xs font-mono text-text-muted bg-cream-dark px-2 py-0.5 rounded-full">
                      {item.eCode}
                    </span>
                  )}
                </div>
                <p className="text-sm text-text-muted truncate italic">{item.ename}</p>
              </Link>
              <span className={`text-xs px-2.5 py-1 rounded-full shrink-0 font-medium ${getSafetyLevelClass(item.safetyLevel)}`}>
                {getSafetyLevelText(item.safetyLevel)}
              </span>
              <span className="text-xs text-text-muted shrink-0 hidden sm:block px-2.5 py-1 rounded-full bg-forest-50 text-forest-700">
                {item.category}
              </span>
              <button
                onClick={() => handleRemove(item.id)}
                className="p-2.5 text-text-muted hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors opacity-60 group-hover:opacity-100"
                title={lang === 'zh' ? '取消收藏' : 'Remove'}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

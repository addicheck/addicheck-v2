import { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, Grid3X3, List as ListIcon, ArrowUpDown } from 'lucide-react';
import { getSearchIndex, getCategories, filterByCategory, sortAdditives } from '@/utils/data';
import { useI18n } from '@/hooks/useI18n';
import { getSafetyLevelClass, getSafetyLevelText } from '@/utils/analyze';
import type { SearchIndexItem } from '@/types';

type SortBy = 'name' | 'score' | 'searchCount';
type ViewMode = 'grid' | 'list';

export default function List() {
  const { lang } = useI18n();
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '全部';

  const [items, setItems] = useState<SearchIndexItem[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState<SortBy>('name');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getSearchIndex(), getCategories()]).then(([index, cats]) => {
      setItems(index);
      setCategories([{ name: '全部', count: index.length }, ...cats]);
      setLoading(false);
    });
  }, []);

  const filteredItems = useMemo(() => {
    let result = filterByCategory(items, selectedCategory);
    result = sortAdditives(result, sortBy);
    return result;
  }, [items, selectedCategory, sortBy]);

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
          {lang === 'zh' ? '添加剂大全' : 'Additives Catalog'}
        </h1>
        <p className="text-text-muted">
          {lang === 'zh'
            ? '浏览全部 4,862 种食品添加剂，按分类筛选或排序'
            : 'Browse all 4,862 food additives, filter by category or sort'}
        </p>
      </div>

      <div className="bg-surface border border-border rounded-2xl p-5 mb-6 shadow-soft grain-overlay relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-forest-100/40 to-transparent rounded-bl-full" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-4 h-4 text-forest-600" />
            <span className="text-sm font-medium text-forest-900">
              {lang === 'zh' ? '分类筛选' : 'Filter by Category'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 mb-5">
            {categories.map(cat => (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === cat.name
                    ? 'bg-forest-600 text-cream shadow-soft'
                    : 'bg-cream-dark text-text-muted hover:bg-forest-50 hover:text-forest-700 border border-transparent hover:border-forest-200'
                }`}
              >
                {cat.name}
                <span className={`ml-1.5 ${selectedCategory === cat.name ? 'text-cream/70' : 'opacity-60'}`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border/60">
            <div className="flex items-center gap-3">
              <ArrowUpDown className="w-4 h-4 text-text-muted" />
              <span className="text-sm text-text-muted">
                {lang === 'zh' ? '排序' : 'Sort by'}
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortBy)}
                className="text-sm bg-cream-dark border border-border rounded-xl px-3 py-1.5 focus:outline-none focus:border-forest-400 focus:ring-2 focus:ring-forest-100 text-forest-900 cursor-pointer"
              >
                <option value="name">{lang === 'zh' ? '名称 A-Z' : 'Name A-Z'}</option>
                <option value="score">{lang === 'zh' ? '安全评分' : 'Safety Score'}</option>
                <option value="searchCount">{lang === 'zh' ? '搜索热度' : 'Popularity'}</option>
              </select>
            </div>
            <div className="flex items-center gap-1 bg-cream-dark rounded-xl p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-surface shadow-soft text-forest-700' : 'text-text-muted hover:text-forest-600'}`}
                title={lang === 'zh' ? '网格视图' : 'Grid view'}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-surface shadow-soft text-forest-700' : 'text-text-muted hover:text-forest-600'}`}
                title={lang === 'zh' ? '列表视图' : 'List view'}
              >
                <ListIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="text-sm text-text-muted mb-5 font-mono">
        {lang === 'zh'
          ? `共 ${filteredItems.length} 种添加剂`
          : `${filteredItems.length} additives total`}
      </p>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredItems.slice(0, 200).map((item, i) => (
            <Link
              key={item.id}
              to={`/detail/${item.id}`}
              className="group"
              style={{ animationDelay: `${i * 15}ms` }}
            >
              <div className="bg-surface border border-border rounded-2xl p-5 hover:shadow-card hover:border-forest-200 transition-all hover-lift h-full flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getSafetyLevelClass(item.safetyLevel)}`}>
                    {getSafetyLevelText(item.safetyLevel)}
                  </span>
                  {item.eCode && (
                    <span className="text-xs font-mono text-text-muted bg-cream-dark px-2 py-0.5 rounded-full">
                      {item.eCode}
                    </span>
                  )}
                </div>
                <h3 className="font-medium text-forest-900 text-base mb-1 group-hover:text-forest-700 transition-colors">
                  {item.name}
                </h3>
                <p className="text-xs text-text-muted truncate italic mb-2">{item.ename}</p>
                <div className="mt-auto">
                  <span className="text-xs text-text-muted">{item.category}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.slice(0, 200).map((item, i) => (
            <Link
              key={item.id}
              to={`/detail/${item.id}`}
              className="block group"
              style={{ animationDelay: `${i * 15}ms` }}
            >
              <div className="flex items-center gap-4 bg-surface border border-border rounded-2xl p-4 md:p-5 hover:shadow-card hover:border-forest-200 transition-all hover-lift">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold font-display shrink-0 ${getSafetyLevelClass(item.safetyLevel)}`}>
                  {getSafetyLevelText(item.safetyLevel).charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-forest-900 text-base group-hover:text-forest-700 transition-colors">
                      {item.name}
                    </span>
                    {item.eCode && (
                      <span className="text-xs font-mono text-text-muted bg-cream-dark px-2 py-0.5 rounded-full">
                        {item.eCode}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-text-muted truncate italic">{item.ename}</p>
                </div>
                <div className="text-right shrink-0 hidden sm:block">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-forest-50 text-forest-700 font-medium">
                    {item.category}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {filteredItems.length > 200 && (
        <div className="text-center py-8">
          <p className="text-text-muted text-sm">
            {lang === 'zh'
              ? `仅显示前 200 条，共 ${filteredItems.length} 条。请使用搜索或筛选缩小范围。`
              : `Showing first 200 of ${filteredItems.length}. Use search or filter to narrow down.`}
          </p>
        </div>
      )}
    </div>
  );
}

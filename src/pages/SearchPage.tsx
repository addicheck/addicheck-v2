import { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Search, X, ArrowLeft, Filter } from 'lucide-react';
import { getSearchIndex, searchAdditives, filterByCategory, getCategories } from '@/utils/data';
import { useI18n } from '@/hooks/useI18n';
import { getSafetyLevelClass, getSafetyLevelText } from '@/utils/analyze';
import type { SearchIndexItem, CategoryMeta } from '@/types';

export default function SearchPage() {
  const { lang } = useI18n();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [index, setIndex] = useState<SearchIndexItem[]>([]);
  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [activeCategory, setActiveCategory] = useState('全部');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getSearchIndex(), getCategories()]).then(([indexData, catData]) => {
      setIndex(indexData);
      setCategories(catData);
      setLoading(false);
    });
  }, []);

  const results = useMemo(() => {
    let filtered = index;
    if (query.trim()) {
      filtered = searchAdditives(index, query);
    }
    if (activeCategory !== '全部') {
      filtered = filterByCategory(filtered, activeCategory);
    }
    return filtered.slice(0, 100);
  }, [index, query, activeCategory]);

  const handleSearch = (value: string) => {
    setQuery(value);
    if (value.trim()) {
      setSearchParams({ q: value });
    } else {
      setSearchParams({});
    }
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
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-forest-700 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {lang === 'zh' ? '返回' : 'Back'}
      </button>

      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl text-forest-950 mb-2">
          {lang === 'zh' ? '搜索添加剂' : 'Search Additives'}
        </h1>
        <p className="text-text-muted">
          {lang === 'zh'
            ? '从 4,862 种添加剂中快速查找'
            : 'Quick search from 4,862 additives'}
        </p>
      </div>

      <div className="relative group mb-6">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-forest-400/30 to-amber-400/30 rounded-2xl opacity-0 group-focus-within:opacity-100 blur transition-opacity duration-300" />
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5 group-focus-within:text-forest-600 transition-colors" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder={lang === 'zh' ? '搜索名称、E编号、拼音...' : 'Search by name, E-number, pinyin...'}
            className="w-full pl-14 pr-14 py-4 bg-surface border border-border rounded-2xl text-forest-900 placeholder:text-text-muted/70 focus:outline-none focus:border-forest-300 focus:ring-4 focus:ring-forest-100/50 transition-all shadow-soft text-base"
            autoFocus
          />
          {query && (
            <button
              onClick={() => handleSearch('')}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-text-muted hover:text-forest-700 transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 -mx-1 px-1">
        <Filter className="w-4 h-4 text-text-muted shrink-0" />
        {['全部', ...categories.map(c => c.name)].map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              activeCategory === cat
                ? 'bg-forest-600 text-cream shadow-soft'
                : 'bg-surface text-text-muted border border-border hover:border-forest-300 hover:text-forest-700'
            }`}
          >
            {cat}
            {cat === '全部' && (
              <span className="ml-1.5 opacity-70">{index.length}</span>
            )}
            {cat !== '全部' && (
              <span className="ml-1.5 opacity-70">
                {categories.find(c => c.name === cat)?.count || 0}
              </span>
            )}
          </button>
        ))}
      </div>

      {query && (
        <p className="text-sm text-text-muted mb-5 font-mono">
          {lang === 'zh'
            ? `找到 ${results.length} 个结果`
            : `${results.length} results found`}
        </p>
      )}

      <div className="space-y-3">
        {results.map((item, i) => (
          <Link
            key={item.id}
            to={`/detail/${item.id}`}
            className="block group"
            style={{ animationDelay: `${i * 20}ms` }}
          >
            <div className="flex items-center gap-4 bg-surface border border-border rounded-2xl p-4 md:p-5 hover:shadow-card hover:border-forest-200 transition-all hover-lift">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold font-display shrink-0 ${getSafetyLevelClass(item.safetyLevel)}`}>
                {getSafetyLevelText(item.safetyLevel).charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-forest-900 text-base">{item.name}</span>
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

      {query && results.length === 0 && (
        <div className="text-center py-16">
          <div className="w-20 h-20 rounded-3xl bg-cream-dark flex items-center justify-center mx-auto mb-5">
            <Search className="w-10 h-10 text-text-muted/50" />
          </div>
          <p className="font-display text-xl text-forest-900 mb-2">
            {lang === 'zh' ? '未找到相关添加剂' : 'No additives found'}
          </p>
          <p className="text-text-muted text-sm">
            {lang === 'zh'
              ? '试试其他关键词，或浏览分类列表'
              : 'Try other keywords or browse categories'}
          </p>
        </div>
      )}

      {!query && activeCategory === '全部' && (
        <div className="text-center py-12">
          <p className="text-text-muted">
            {lang === 'zh' ? '输入关键词开始搜索，或选择分类筛选' : 'Enter keywords or select a category'}
          </p>
        </div>
      )}
    </div>
  );
}

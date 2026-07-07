import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Apple, ExternalLink } from 'lucide-react';
import { getFoodIngredients, getSearchIndex } from '@/utils/data';
import { useI18n } from '@/hooks/useI18n';
import { getSafetyLevelClass } from '@/utils/analyze';
import type { FoodIngredient, SearchIndexItem } from '@/types';

export default function Foods() {
  const { lang } = useI18n();
  const [foods, setFoods] = useState<FoodIngredient[]>([]);
  const [index, setIndex] = useState<SearchIndexItem[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getFoodIngredients(), getSearchIndex()]).then(([f, i]) => {
      setFoods(f);
      setIndex(i);
      setLoading(false);
    });
  }, []);

  const filteredFoods = foods.filter(f =>
    f.name.toLowerCase().includes(query.toLowerCase()) ||
    f.category.toLowerCase().includes(query.toLowerCase())
  );

  const getAdditiveInfo = (additiveName: string) => {
    return index.find(a => a.name === additiveName || a.alias.includes(additiveName));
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
          {lang === 'zh' ? '按食品查询' : 'Search by Food'}
        </h1>
        <p className="text-text-muted">
          {lang === 'zh'
            ? '查看各类食品中允许使用的添加剂清单与限量标准'
            : 'Check additives allowed in different foods and their limits'}
        </p>
      </div>

      <div className="relative group mb-8">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-forest-400/30 to-amber-400/30 rounded-2xl opacity-0 group-focus-within:opacity-100 blur transition-opacity duration-300" />
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5 group-focus-within:text-forest-600 transition-colors" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'zh' ? '搜索食品名称或类别...' : 'Search food name or category...'}
            className="w-full pl-14 pr-5 py-4 bg-surface border border-border rounded-2xl text-forest-900 placeholder:text-text-muted/70 focus:outline-none focus:border-forest-300 focus:ring-4 focus:ring-forest-100/50 transition-all shadow-soft text-base"
          />
        </div>
      </div>

      <div className="space-y-5">
        {filteredFoods.map((food, i) => (
          <div
            key={food.id}
            className="bg-surface border border-border rounded-2xl p-5 md:p-6 shadow-soft grain-overlay relative overflow-hidden hover:shadow-card hover:border-forest-200 transition-all"
            style={{ animationDelay: `${i * 30}ms` }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-forest-100/30 to-transparent rounded-bl-full" />
            <div className="relative">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center shadow-soft">
                  <Apple className="w-5 h-5 text-cream" />
                </div>
                <div>
                  <h3 className="font-display text-lg text-forest-900">{food.name}</h3>
                  <span className="text-xs text-text-muted px-2.5 py-0.5 rounded-full bg-cream-dark">
                    {food.category}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {food.additives.map(additiveName => {
                  const info = getAdditiveInfo(additiveName);
                  return info ? (
                    <Link
                      key={additiveName}
                      to={`/detail/${info.id}`}
                      className={`inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-full transition-all hover:shadow-sm hover:-translate-y-0.5 ${getSafetyLevelClass(info.safetyLevel)}`}
                    >
                      {additiveName}
                      {info.eCode && (
                        <span className="opacity-60 font-mono">{info.eCode}</span>
                      )}
                      <ExternalLink className="w-3 h-3 opacity-40" />
                    </Link>
                  ) : (
                    <span
                      key={additiveName}
                      className="text-xs px-3 py-1.5 bg-cream-dark text-text-muted rounded-full border border-border"
                    >
                      {additiveName}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {query && filteredFoods.length === 0 && (
        <div className="text-center py-16">
          <div className="w-20 h-20 rounded-3xl bg-cream-dark flex items-center justify-center mx-auto mb-5">
            <Search className="w-10 h-10 text-text-muted/50" />
          </div>
          <p className="font-display text-xl text-forest-900 mb-2">
            {lang === 'zh' ? '未找到相关食品' : 'No foods found'}
          </p>
          <p className="text-text-muted text-sm">
            {lang === 'zh' ? '试试其他关键词' : 'Try other keywords'}
          </p>
        </div>
      )}
    </div>
  );
}

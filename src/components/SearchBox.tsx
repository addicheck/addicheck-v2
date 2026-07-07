import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, TrendingUp, ArrowRight } from 'lucide-react';
import { getSearchIndex, searchAdditives, getHotSearch } from '@/utils/data';
import { useI18n } from '@/hooks/useI18n';
import type { SearchIndexItem } from '@/types';

export default function SearchBox({ autoFocus = false }: { autoFocus?: boolean }) {
  const navigate = useNavigate();
  const { lang } = useI18n();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchIndexItem[]>([]);
  const [hotSearch, setHotSearch] = useState<{ id: string; name: string; eCode: string }[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getSearchIndex();
    getHotSearch().then(data => setHotSearch(data.slice(0, 8)));
  }, []);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    const index = await getSearchIndex();
    const res = searchAdditives(index, query);
    if (res.length === 1) {
      navigate(`/detail/${res[0].id}`);
    } else {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
    setShowDropdown(false);
  }, [query, navigate]);

  const handleInputChange = useCallback(async (value: string) => {
    setQuery(value);
    if (!value.trim()) {
      setResults([]);
      return;
    }
    const index = await getSearchIndex();
    const res = searchAdditives(index, value);
    setResults(res.slice(0, 8));
    setShowDropdown(true);
  }, []);

  const goToDetail = (id: string) => {
    navigate(`/detail/${id}`);
    setShowDropdown(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-forest-400/30 to-amber-400/30 rounded-2xl opacity-0 group-focus-within:opacity-100 blur transition-opacity duration-300" />
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5 group-focus-within:text-forest-600 transition-colors" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            onFocus={() => setShowDropdown(true)}
            placeholder={lang === 'zh' ? '搜索添加剂名称、E编号、拼音...' : 'Search additive name, E number...'}
            className="w-full pl-14 pr-14 py-4 bg-surface border border-border rounded-2xl text-forest-900 placeholder:text-text-muted/70 focus:outline-none focus:border-forest-300 focus:ring-4 focus:ring-forest-100/50 transition-all shadow-soft text-base"
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-forest-700 p-1 rounded-lg hover:bg-forest-50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-3 bg-surface border border-border rounded-2xl shadow-elevated z-50 overflow-hidden animate-scale-in">
          {results.length > 0 ? (
            <div className="py-2">
              {results.map(item => (
                <button
                  key={item.id}
                  onClick={() => goToDetail(item.id)}
                  className="w-full px-5 py-3 text-left hover:bg-forest-50/50 flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-forest-50 flex items-center justify-center group-hover:bg-forest-100 transition-colors">
                      <span className="text-sm">🧪</span>
                    </div>
                    <div>
                      <span className="font-medium text-forest-900 block">{item.name}</span>
                      <span className="text-xs text-text-muted">{item.category}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.eCode && (
                      <span className="text-xs text-text-muted bg-cream-dark px-2 py-1 rounded font-mono">
                        {item.eCode}
                      </span>
                    )}
                    <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-forest-600 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </button>
              ))}
              <button
                onClick={handleSearch}
                className="w-full px-5 py-3 text-left text-forest-700 text-sm font-medium hover:bg-forest-50 transition-colors border-t border-border flex items-center justify-between"
              >
                <span>{lang === 'zh' ? '查看全部搜索结果' : 'View all results'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : query ? (
            <div className="px-5 py-10 text-center">
              <div className="w-12 h-12 rounded-xl bg-cream-dark mx-auto mb-3 flex items-center justify-center">
                <Search className="w-6 h-6 text-text-muted" />
              </div>
              <p className="text-text-secondary text-sm">{lang === 'zh' ? '未找到相关添加剂' : 'No additives found'}</p>
            </div>
          ) : (
            <div className="py-4">
              <div className="px-5 pb-3 flex items-center gap-2 text-xs text-text-muted">
                <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
                <span className="font-medium tracking-wide uppercase">{lang === 'zh' ? '热门搜索' : 'Hot Search'}</span>
              </div>
              <div className="flex flex-wrap gap-2 px-5">
                {hotSearch.map(item => (
                  <button
                    key={item.id}
                    onClick={() => goToDetail(item.id)}
                    className="text-sm px-3 py-1.5 bg-cream-dark text-forest-800 rounded-full hover:bg-forest-100 hover:text-forest-800 transition-colors"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

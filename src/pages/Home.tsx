import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical, Utensils, BookOpen, ArrowRight, ShieldCheck, TrendingUp, Sparkles, Leaf, AlertTriangle } from 'lucide-react';
import SearchBox from '@/components/SearchBox';
import { getCategories, getStories, getHotSearch } from '@/utils/data';
import { useI18n } from '@/hooks/useI18n';
import type { CategoryMeta, Story } from '@/types';

export default function Home() {
  const { lang, t } = useI18n();
  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [hotSearch, setHotSearch] = useState<{ id: string; name: string; eCode: string }[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getCategories().then(setCategories);
    getHotSearch().then(data => setHotSearch(data.slice(0, 8)));
    getStories().then(data => setStories(data.slice(0, 3)));
  }, []);

  const getCategoryIcon = (name: string) => {
    const icons: Record<string, string> = {
      '着色剂': '🎨', '防腐剂': '🛡️', '抗氧化剂': '⚡',
      '增味剂': '👅', '乳化剂': '🔄', '甜味剂': '🍯',
      '酸度调节剂': '⚗️', '增稠剂': '📐', '膨松剂': '💨',
      '凝固剂': '🧊', '漂白剂': '✨', '护色剂': '🌈',
    };
    return icons[name] || '🔬';
  };

  return (
    <div className="space-y-16 md:space-y-24">
      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-4 pb-8 md:pt-8 md:pb-12">
        {/* Decorative elements */}
        <div className="absolute -top-20 -right-20 w-72 h-72 bg-forest-200/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 -left-32 w-64 h-64 bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-forest-100/60 border border-forest-200/60 rounded-full mb-6 animate-fade-up" style={{ animationDelay: '0.1s' }}>
            <Leaf className="w-3.5 h-3.5 text-forest-600" />
            <span className="text-xs font-medium text-forest-700 tracking-wide">
              {lang === 'zh' ? '基于 GB 2760-2024 国家标准' : 'Based on GB 2760-2024 National Standard'}
            </span>
          </div>

          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl text-forest-950 leading-[1.1] mb-6 animate-fade-up" style={{ animationDelay: '0.2s' }}>
            <span className="block">了解你</span>
            <span className="block italic text-forest-700">吃下的</span>
            <span className="block">每一种添加剂</span>
          </h1>

          <p className="text-lg md:text-xl text-text-secondary max-w-xl mx-auto mb-10 leading-relaxed animate-fade-up" style={{ animationDelay: '0.3s' }}>
            {t('nav.slogan')}
          </p>

          <div className="animate-fade-up" style={{ animationDelay: '0.4s' }}>
            <SearchBox autoFocus />
          </div>

          {/* Stats row */}
          <div className="flex items-center justify-center gap-8 md:gap-16 mt-12 animate-fade-up" style={{ animationDelay: '0.5s' }}>
            <div className="text-center">
              <p className="font-display text-3xl md:text-4xl text-forest-800">4,862</p>
              <p className="text-xs text-text-muted mt-1 tracking-wide uppercase">
                {lang === 'zh' ? '种添加剂' : 'Additives'}
              </p>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="text-center">
              <p className="font-display text-3xl md:text-4xl text-forest-800">25</p>
              <p className="text-xs text-text-muted mt-1 tracking-wide uppercase">
                {lang === 'zh' ? '个分类' : 'Categories'}
              </p>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="text-center">
              <p className="font-display text-3xl md:text-4xl text-forest-800">GB</p>
              <p className="text-xs text-text-muted mt-1 tracking-wide uppercase">
                {lang === 'zh' ? '国家标准' : 'Standard'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <Link
            to="/analyze"
            className="group relative bg-surface border border-border rounded-2xl p-6 md:p-8 hover:shadow-card transition-all overflow-hidden grain-overlay hover-lift"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-forest-100 to-transparent rounded-bl-full opacity-60" />
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center mb-5 shadow-soft">
                <Utensils className="w-7 h-7 text-cream" />
              </div>
              <h3 className="font-display text-2xl text-forest-900 mb-2">
                {lang === 'zh' ? '配料表分析' : 'Ingredient Analysis'}
              </h3>
              <p className="text-text-secondary text-sm leading-relaxed mb-5">
                {lang === 'zh' ? '粘贴配料表，自动识别添加剂及其安全等级，一目了然' : 'Paste ingredients to auto-identify additives and their safety levels'}
              </p>
              <div className="flex items-center gap-2 text-forest-700 text-sm font-medium group-hover:gap-3 transition-all">
                <span>{lang === 'zh' ? '开始分析' : 'Start analyzing'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>

          <Link
            to="/foods"
            className="group relative bg-surface border border-border rounded-2xl p-6 md:p-8 hover:shadow-card transition-all overflow-hidden grain-overlay hover-lift"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-100 to-transparent rounded-bl-full opacity-60" />
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center mb-5 shadow-soft">
                <BookOpen className="w-7 h-7 text-cream" />
              </div>
              <h3 className="font-display text-2xl text-forest-900 mb-2">
                {lang === 'zh' ? '按食品查询' : 'Search by Food'}
              </h3>
              <p className="text-text-secondary text-sm leading-relaxed mb-5">
                {lang === 'zh' ? '查看常见食品中允许使用的添加剂清单与限量标准' : 'Check additives allowed in common foods and their usage limits'}
              </p>
              <div className="flex items-center gap-2 text-amber-700 text-sm font-medium group-hover:gap-3 transition-all">
                <span>{lang === 'zh' ? '浏览食品' : 'Browse foods'}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section>
        <div className="flex items-end justify-between mb-6 md:mb-8">
          <div>
            <p className="text-xs text-text-muted tracking-widest uppercase mb-2 flex items-center gap-2">
              <span className="w-8 h-px bg-border" />
              {lang === 'zh' ? '分类浏览' : 'Browse by Category'}
            </p>
            <h2 className="font-display text-2xl md:text-3xl text-forest-900">
              {lang === 'zh' ? '按类别探索' : 'Explore by Category'}
            </h2>
          </div>
          <Link to="/list" className="text-sm text-forest-700 hover:text-forest-900 font-medium flex items-center gap-1 group">
            {lang === 'zh' ? '查看全部' : 'View all'}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
          {categories.slice(0, 8).map((cat, i) => (
            <Link
              key={cat.name}
              to={`/list?category=${encodeURIComponent(cat.name)}`}
              className="group bg-surface border border-border rounded-xl p-4 md:p-5 hover:shadow-card hover:border-forest-200 transition-all text-center hover-lift"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-forest-50 flex items-center justify-center group-hover:bg-forest-100 transition-colors">
                <span className="text-2xl">{getCategoryIcon(cat.name)}</span>
              </div>
              <p className="font-medium text-forest-900 text-sm">{cat.name}</p>
              <p className="text-xs text-text-muted mt-1">{cat.count}{lang === 'zh' ? '种' : ' items'}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Hot Search */}
      <section>
        <div className="flex items-end gap-3 mb-6 md:mb-8">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-amber-700" />
          </div>
          <div>
            <h2 className="font-display text-2xl md:text-3xl text-forest-900">
              {lang === 'zh' ? '热门搜索' : 'Hot Search'}
            </h2>
            <p className="text-sm text-text-muted">
              {lang === 'zh' ? '大家都在查这些添加剂' : 'What people are searching for'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 md:gap-3">
          {hotSearch.map((item, i) => (
            <Link
              key={item.id}
              to={`/detail/${item.id}`}
              className="group px-4 py-2.5 bg-surface border border-border rounded-full text-sm text-forest-800 hover:border-forest-300 hover:bg-forest-50 hover:shadow-soft transition-all"
              style={{ animationDelay: `${i * 0.03}s` }}
            >
              <span className="font-medium">{item.name}</span>
              {item.eCode && (
                <span className="ml-1.5 text-xs text-text-muted font-mono">{item.eCode}</span>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Stories / Fun Facts */}
      {stories.length > 0 && (
        <section>
          <div className="flex items-end gap-3 mb-6 md:mb-8">
            <div className="w-10 h-10 rounded-xl bg-forest-100 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-forest-700" />
            </div>
            <div>
              <h2 className="font-display text-2xl md:text-3xl text-forest-900">
                {lang === 'zh' ? '趣味小知识' : 'Fun Facts'}
              </h2>
              <p className="text-sm text-text-muted">
                {lang === 'zh' ? '关于食品添加剂的那些事' : 'Things you might not know about food additives'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {stories.map((story, i) => (
              <Link
                key={story.id}
                to={`/stories/${story.id}`}
                className="group bg-surface border border-border rounded-2xl overflow-hidden hover:shadow-card transition-all hover-lift"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="h-32 bg-gradient-to-br from-forest-100 via-forest-50 to-amber-50 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-5xl opacity-30">{['🧪', '🔬', '📚'][i % 3]}</span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-medium text-forest-900 mb-2 group-hover:text-forest-700 transition-colors">
                    {lang === 'zh' ? story.title : story.titleEn}
                  </h3>
                  <p className="text-sm text-text-secondary line-clamp-2 leading-relaxed mb-3">
                    {lang === 'zh' ? story.summary : story.summaryEn}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {story.tags.slice(0, 2).map(tag => (
                      <span key={tag} className="text-xs px-2 py-0.5 bg-forest-50 text-forest-700 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Safety Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950 text-cream p-8 md:p-12">
        <div className="absolute top-0 right-0 w-64 h-64 bg-forest-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative max-w-2xl">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-cream/10 backdrop-blur flex items-center justify-center border border-cream/20">
              <ShieldCheck className="w-6 h-6 text-forest-200" />
            </div>
            <div>
              <h2 className="font-display text-2xl md:text-3xl">
                {lang === 'zh' ? '用科学，读懂配料表' : 'Read ingredients, with science'}
              </h2>
            </div>
          </div>
          <p className="text-forest-200 leading-relaxed mb-6 text-sm md:text-base">
            {lang === 'zh'
              ? '我们相信，添加剂不是洪水猛兽。了解越多，焦虑越少。让数据说话，让科学指引。'
              : 'We believe food additives aren\'t monsters. The more you know, the less you fear. Let data speak, let science guide.'}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/analyze"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-cream text-forest-900 rounded-xl font-medium hover:bg-forest-50 transition-colors text-sm"
            >
              <Utensils className="w-4 h-4" />
              {lang === 'zh' ? '分析配料表' : 'Analyze ingredients'}
            </Link>
            <Link
              to="/list"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-cream/10 backdrop-blur text-cream rounded-xl font-medium hover:bg-cream/20 transition-colors border border-cream/20 text-sm"
            >
              <FlaskConical className="w-4 h-4" />
              {lang === 'zh' ? '浏览添加剂' : 'Browse additives'}
            </Link>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-start gap-3 p-4 bg-amber-50/50 border border-amber-200/50 rounded-xl">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 text-left leading-relaxed">
            {lang === 'zh'
              ? '免责声明：本平台数据仅供参考学习，不构成医疗建议。具体请以国家官方标准文件为准。如有健康疑问，请咨询专业医生或营养师。'
              : 'Disclaimer: Data on this platform is for reference only and does not constitute medical advice. Please refer to official national standards. Consult a doctor or nutritionist for health questions.'}
          </p>
        </div>
      </section>
    </div>
  );
}

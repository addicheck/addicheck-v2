import { Link, useLocation } from 'react-router-dom';
import { FlaskConical, Search, List, Utensils, BookOpen, Heart, Globe } from 'lucide-react';
import { useI18n } from '@/hooks/useI18n';
import type { Lang } from '@/types';

const navItems = [
  { path: '/', label: '首页', labelEn: 'Home', icon: FlaskConical },
  { path: '/search', label: '搜索', labelEn: 'Search', icon: Search },
  { path: '/list', label: '列表', labelEn: 'List', icon: List },
  { path: '/analyze', label: '配料分析', labelEn: 'Analyze', icon: Utensils },
  { path: '/foods', label: '按食品', labelEn: 'Foods', icon: BookOpen },
  { path: '/favorites', label: '收藏', labelEn: 'Favorites', icon: Heart },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { lang, setLang, t } = useI18n();

  const toggleLang = () => {
    setLang((lang === 'zh' ? 'en' : 'zh') as Lang);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-surface/80 backdrop-blur-md border-b border-border sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-600 to-forest-800 flex items-center justify-center shadow-soft group-hover:shadow-card transition-shadow">
              <FlaskConical className="w-5 h-5 text-cream" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display text-xl text-forest-900 tracking-wide">AddiCheck</span>
              <span className="text-[10px] text-text-muted tracking-widest uppercase font-medium">
                {lang === 'zh' ? '添加剂知识库' : 'Food Additives'}
              </span>
            </div>
          </Link>
          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 text-sm text-text-secondary hover:text-forest-700 transition-colors px-3 py-1.5 rounded-lg hover:bg-forest-50 border border-transparent hover:border-forest-100"
          >
            <Globe className="w-4 h-4" />
            <span className="font-medium">{lang === 'zh' ? 'EN' : '中文'}</span>
          </button>
        </div>
      </header>

      {/* Desktop Sub Nav */}
      <div className="hidden md:block sticky top-16 z-30 bg-background/60 backdrop-blur-sm border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4">
          <nav className="flex gap-1 py-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2 ${
                    isActive
                      ? 'text-forest-800 bg-forest-100/80 shadow-soft'
                      : 'text-text-secondary hover:text-forest-700 hover:bg-surface'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {lang === 'zh' ? item.label : item.labelEn}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 md:py-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-forest-900 text-forest-200 mt-auto relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-forest-400 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-amber-500 rounded-full blur-3xl" />
        </div>
        <div className="max-w-6xl mx-auto px-4 py-10 relative">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center">
                  <FlaskConical className="w-4 h-4 text-cream" />
                </div>
                <span className="font-display text-xl text-cream">AddiCheck</span>
              </div>
              <p className="text-sm text-forest-300 leading-relaxed">
                {lang === 'zh' ? '科学、透明、可信赖的食品添加剂知识平台' : 'Scientific, transparent, and trustworthy food additive knowledge platform'}
              </p>
            </div>
            <div>
              <h4 className="font-medium text-cream mb-3 text-sm tracking-wide">
                {lang === 'zh' ? '快速导航' : 'Quick Links'}
              </h4>
              <div className="space-y-2 text-sm">
                {navItems.slice(0, 4).map(item => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="block text-forest-300 hover:text-cream transition-colors"
                  >
                    {lang === 'zh' ? item.label : item.labelEn}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-medium text-cream mb-3 text-sm tracking-wide">
                {lang === 'zh' ? '关于' : 'About'}
              </h4>
              <p className="text-sm text-forest-300 leading-relaxed">
                {lang === 'zh'
                  ? '本平台数据仅供参考，具体请以国家标准文件为准。如有疑问，请咨询专业人士。'
                  : 'Data is for reference only. Please refer to national standard documents for accuracy. Consult professionals if in doubt.'}
              </p>
            </div>
          </div>
          <div className="border-t border-forest-800 pt-6 text-center text-xs text-forest-400">
            <p>© {new Date().getFullYear()} AddiCheck · {t('nav.slogan')}</p>
            <p className="mt-1">{lang === 'zh' ? '数据来源：GB 2760-2024 国家标准' : 'Source: GB 2760-2024 National Standard'}</p>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-md border-t border-border z-40">
        <div className="flex justify-around items-center h-16 max-w-md mx-auto">
          {navItems.slice(0, 6).map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-all ${
                  isActive ? 'text-forest-700' : 'text-text-muted'
                }`}
              >
                <div className={`p-1.5 rounded-lg transition-all ${isActive ? 'bg-forest-100' : ''}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-medium">{lang === 'zh' ? item.label : item.labelEn}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Spacer for mobile bottom nav */}
      <div className="md:hidden h-16" />
    </div>
  );
}

import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Heart, Share2, AlertTriangle, CheckCircle, XCircle, Info, BookOpen, Beaker, Scale, Shield, Users, Calculator, Lightbulb, ChevronDown, Clock } from 'lucide-react';
import { getAdditiveDetail } from '@/utils/data';
import { toggleFavorite, isFavorite } from '@/utils/favorites';
import { getSafetyLevelClass, getSafetyLevelText, getStandardStatusText, getStandardStatusColor, getStandardIcon } from '@/utils/analyze';
import { useI18n } from '@/hooks/useI18n';
import type { Additive } from '@/types';

const FOOD_PORTIONS: Record<string, number> = {
  '饮料': 0.33, '碳酸饮料': 0.33, '果汁': 0.25,
  '口香糖': 0.002, '糖果': 0.005, '巧克力': 0.02,
  '酸奶': 0.1, '面包': 0.05, '糕点': 0.05, '饼干': 0.02,
  '果冻': 0.1, '冰淇淋': 0.065, '调味品': 0.01,
  '酱油': 0.01, '醋': 0.01, '果酱': 0.02, '食用油': 0.01,
  '奶粉': 0.025, '方便面': 0.1, '肉制品': 0.05,
  '火腿': 0.03, '鱼制品': 0.05, '豆制品': 0.1,
  '酒类': 0.33, '啤酒': 0.33, '葡萄酒': 0.15,
  '白酒': 0.05, '茶': 0.25, '咖啡': 0.15,
  '蜜饯': 0.02, '脱水蔬菜': 0.01, '罐头': 0.25,
  '_default': 0.1,
};

function getPortion(category: string): number {
  for (const key of Object.keys(FOOD_PORTIONS)) {
    if (category.includes(key)) return FOOD_PORTIONS[key];
  }
  return FOOD_PORTIONS._default;
}

function parseMaxUse(value: string): number {
  const match = value.match(/([\d.]+)/);
  return match ? parseFloat(match[1]) : 0;
}

function calculateFoodReference(
  maxUse: Record<string, string>,
  adiValue: number | null,
  weight: number
): { category: string; maxUseVal: string; portion: number; perServing: number; servings: number }[] {
  if (!adiValue || adiValue <= 0) return [];
  const dailyLimit = adiValue * weight;

  return Object.entries(maxUse).map(([category, value]) => {
    const maxUseNum = parseMaxUse(value);
    const portion = getPortion(category);
    const perServing = maxUseNum * portion * 1000;
    const servings = perServing > 0 ? dailyLimit / perServing : 0;
    return {
      category,
      maxUseVal: value,
      portion,
      perServing,
      servings: Math.round(servings * 10) / 10,
    };
  }).filter(r => r.servings > 0 && r.servings < 10000)
    .sort((a, b) => a.servings - b.servings)
    .slice(0, 4);
}

function SectionHeader({ icon: Icon, title, accent = 'forest' }: { icon: React.ComponentType<{ className?: string }>; title: string; accent?: 'forest' | 'amber' | 'sienna' }) {
  const accentClasses: Record<string, string> = {
    forest: 'bg-forest-100 text-forest-700',
    amber: 'bg-amber-100 text-amber-700',
    sienna: 'bg-sienna-100 text-sienna-700',
  };
  return (
    <div className="flex items-center gap-3 mb-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${accentClasses[accent]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <h2 className="font-display text-xl text-forest-900">{title}</h2>
    </div>
  );
}

export default function Detail() {
  const { id } = useParams<{ id: string }>();
  const { lang } = useI18n();
  const [additive, setAdditive] = useState<Additive | null>(null);
  const [loading, setLoading] = useState(true);
  const [fav, setFav] = useState(false);
  const [weight, setWeight] = useState(60);
  const [showGbData, setShowGbData] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getAdditiveDetail(id).then(data => {
      setAdditive(data);
      setFav(isFavorite(id));
      setLoading(false);
    });
  }, [id]);

  const foodRefs = useMemo(() => {
    if (!additive) return [];
    return calculateFoodReference(additive.maxUse, additive.adiValue, weight);
  }, [additive, weight]);

  const handleToggleFav = () => {
    if (!id) return;
    const result = toggleFavorite(id);
    setFav(result);
  };

  const handleShare = async () => {
    if (!additive) return;
    const text = `${additive.name} - ${additive.eCode || '无E编号'}`;
    if (navigator.share) {
      await navigator.share({ title: text, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      alert(lang === 'zh' ? '链接已复制到剪贴板' : 'Link copied to clipboard');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-forest-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!additive) {
    return (
      <div className="text-center py-20">
        <AlertTriangle className="w-12 h-12 text-amber-600 mx-auto mb-4" />
        <p className="text-text-secondary">
          {lang === 'zh' ? '未找到该添加剂' : 'Additive not found'}
        </p>
        <Link to="/" className="text-forest-700 mt-4 inline-block hover:underline">
          {lang === 'zh' ? '返回首页' : 'Back to home'}
        </Link>
      </div>
    );
  }

  const standards = additive.standards;
  const dailyLimit = additive.adiValue ? Math.round(additive.adiValue * weight) : 0;

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Top Actions */}
      <div className="flex items-center justify-between mb-6">
        <Link to="/" className="flex items-center gap-2 text-text-muted hover:text-forest-700 transition-colors group">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
          <span className="text-sm font-medium">{lang === 'zh' ? '返回' : 'Back'}</span>
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleFav}
            className={`p-2.5 rounded-xl transition-all ${
              fav ? 'bg-amber-100 text-amber-600' : 'bg-cream-dark text-text-muted hover:bg-amber-50 hover:text-amber-600'
            }`}
          >
            <Heart className="w-5 h-5" fill={fav ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={handleShare}
            className="p-2.5 rounded-xl bg-cream-dark text-text-muted hover:bg-forest-50 hover:text-forest-700 transition-colors"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Hero Card */}
      <div className="relative bg-surface border border-border rounded-3xl p-6 md:p-8 mb-5 overflow-hidden shadow-soft grain-overlay">
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-forest-100/60 to-transparent rounded-bl-full" />
        <div className="relative">
          <div className="flex items-start justify-between mb-5">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs px-2.5 py-1 rounded-full bg-forest-100 text-forest-700 font-medium">
                  {additive.category}
                </span>
                {additive.eCode && (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-cream-dark text-text-muted font-mono">
                    {additive.eCode}
                  </span>
                )}
              </div>
              <h1 className="font-display text-3xl md:text-4xl text-forest-950 leading-tight mb-1.5">
                {additive.name}
              </h1>
              <p className="text-text-muted text-sm italic">{additive.ename}</p>
            </div>
            <div className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center text-2xl md:text-3xl font-bold font-display ${getSafetyLevelClass(additive.safetyLevel)}`}>
              {getSafetyLevelText(additive.safetyLevel).charAt(0)}
            </div>
          </div>

          <p className="text-forest-800 leading-relaxed mb-5">
            {additive.function}
          </p>

          <div className="flex flex-wrap gap-1.5">
            {additive.alias.slice(0, 4).map(a => (
              <span key={a} className="text-xs px-2.5 py-1 bg-cream-dark text-text-secondary rounded-full">
                {a}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Safety Score */}
      <div className="bg-surface border border-border rounded-2xl p-6 mb-5 shadow-soft">
        <SectionHeader icon={Shield} title={lang === 'zh' ? '安全性评估' : 'Safety Assessment'} />

        <div className="flex items-center gap-5 mb-4">
          <div className="text-center">
            <p className="font-display text-4xl text-forest-800">{additive.safetyScore}</p>
            <p className="text-xs text-text-muted">/100</p>
          </div>
          <div className="flex-1">
            <div className="h-3 bg-cream-dark rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${additive.safetyScore}%`,
                  backgroundColor: additive.safetyScore >= 70 ? 'var(--color-forest-500)' :
                                   additive.safetyScore >= 40 ? 'var(--color-amber-500)' : 'var(--color-danger)',
                }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-text-muted">
              <span>{lang === 'zh' ? '高风险' : 'High risk'}</span>
              <span>{lang === 'zh' ? '安全' : 'Safe'}</span>
            </div>
          </div>
        </div>

        <p className="text-sm text-text-secondary leading-relaxed bg-cream-dark/50 rounded-xl p-3">
          {additive.safetyNote}
        </p>
      </div>

      {/* Special Groups Warning */}
      {(additive.sideEffects || additive.safetyNote) && (
        <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-200 rounded-2xl p-6 mb-5">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-200/60 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-amber-800" />
            </div>
            <div>
              <h2 className="font-display text-xl text-amber-900 mb-1">
                {lang === 'zh' ? '特殊人群注意' : 'Special Groups'}
              </h2>
              <p className="text-sm text-amber-800">
                {lang === 'zh'
                  ? '孕妇、儿童及特定疾病人群请谨慎食用'
                  : 'Pregnant women, children, and people with specific conditions should be cautious'}
              </p>
            </div>
          </div>
          {additive.sideEffects && (
            <div className="bg-white/60 rounded-xl p-4 text-sm text-amber-900 leading-relaxed">
              {additive.sideEffects}
            </div>
          )}
        </div>
      )}

      {/* Regulatory Standards */}
      <div className="bg-surface border border-border rounded-2xl p-6 mb-5 shadow-soft">
        <SectionHeader icon={Scale} title={lang === 'zh' ? '法规标准' : 'Regulatory Standards'} />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { key: 'gb', label: '中国 GB', labelEn: 'China GB', status: standards.gb?.status || 'unknown' },
            { key: 'jecfa', label: 'JECFA', labelEn: 'JECFA', status: standards.jecfa?.status || 'unknown' },
            { key: 'efsa', label: '欧盟 EFSA', labelEn: 'EU EFSA', status: standards.efsa?.status || 'unknown' },
            { key: 'fda', label: '美国 FDA', labelEn: 'US FDA', status: standards.fda?.status || 'unknown' },
          ].map(std => {
            const iconType = getStandardIcon(std.status);
            const statusColor = getStandardStatusColor(std.status);
            const statusText = getStandardStatusText(std.status, lang);
            return (
              <div key={std.key} className="bg-cream-dark/50 rounded-xl p-4 text-center">
                <p className="text-xs text-text-muted mb-2">{lang === 'zh' ? std.label : std.labelEn}</p>
                <div className="flex items-center justify-center gap-1.5">
                  {iconType === 'check' && <CheckCircle className="w-4 h-4 text-forest-600" />}
                  {iconType === 'warn' && <AlertTriangle className="w-4 h-4 text-amber-500" />}
                  {iconType === 'x' && <XCircle className="w-4 h-4 text-red-600" />}
                  {iconType === 'info' && std.status === 'pending' && <Clock className="w-4 h-4 text-forest-500" />}
                  {iconType === 'info' && std.status !== 'pending' && <Info className="w-4 h-4 text-text-muted" />}
                  <span className={`text-sm font-semibold ${statusColor}`}>
                    {statusText}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ADI */}
      {additive.adi && (
        <div className="bg-surface border border-border rounded-2xl p-6 mb-5 shadow-soft">
          <SectionHeader icon={Beaker} title="ADI" />
          <p className="font-mono text-lg text-forest-800 font-semibold mb-2">{additive.adi}</p>
          <p className="text-sm text-text-secondary leading-relaxed">{additive.adiExplanation}</p>
        </div>
      )}

      {/* ADI Calculator */}
      {additive.adiValue && additive.adiValue > 0 && (
        <div className="relative overflow-hidden rounded-2xl mb-5">
          <div className="absolute inset-0 bg-gradient-to-br from-forest-50 via-forest-100/50 to-amber-50/50" />
          <div className="absolute -top-20 -right-20 w-48 h-48 bg-forest-200/40 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-amber-200/40 rounded-full blur-3xl" />

          <div className="relative p-6 border border-forest-200/50">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-forest-600 flex items-center justify-center">
                <Calculator className="w-5 h-5 text-cream" />
              </div>
              <div>
                <h2 className="font-display text-xl text-forest-900">
                  {lang === 'zh' ? '吃多少会超标？' : 'How much is too much?'}
                </h2>
                <p className="text-xs text-forest-700/70">
                  {lang === 'zh' ? '基于 ADI 值的个人化计算' : 'Personalized calculation based on ADI'}
                </p>
              </div>
            </div>

            {/* Weight Slider */}
            <div className="bg-white/60 backdrop-blur rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-forest-800 font-medium">
                  {lang === 'zh' ? '您的体重' : 'Your weight'}
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-2xl text-forest-800">{weight}</span>
                  <span className="text-sm text-forest-700">kg</span>
                </div>
              </div>
              <input
                type="range"
                min="30"
                max="120"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full h-2 bg-forest-200 rounded-full appearance-none cursor-pointer accent-forest-600"
              />
              <div className="flex justify-between mt-1.5 text-xs text-forest-600/60">
                <span>30kg</span>
                <span>60kg</span>
                <span>90kg</span>
                <span>120kg</span>
              </div>
            </div>

            {/* Daily Limit */}
            <div className="bg-forest-800 text-cream rounded-xl p-5 mb-4">
              <p className="text-sm text-forest-200 mb-1">
                {lang === 'zh' ? '每日最大允许摄入量' : 'Maximum Daily Intake'}
              </p>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold">{dailyLimit}</span>
                <span className="text-forest-200">mg / {lang === 'zh' ? '天' : 'day'}</span>
              </div>
              <p className="text-xs text-forest-300 mt-2">
                {lang === 'zh' ? `≈ ${(dailyLimit / 1000).toFixed(2)} 克` : `≈ ${(dailyLimit / 1000).toFixed(2)} grams`}
              </p>
            </div>

            {/* Food Reference */}
            {foodRefs.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb className="w-4 h-4 text-amber-600" />
                  <span className="text-sm text-forest-800 font-medium">
                    {lang === 'zh' ? '生活化参考' : 'Daily reference'}
                  </span>
                  <span className="text-xs text-text-muted">
                    {lang === 'zh' ? '（理论换算）' : '(theoretical)'}
                  </span>
                </div>
                <div className="space-y-2">
                  {foodRefs.map((ref, i) => (
                    <div key={i} className="bg-white/70 backdrop-blur rounded-xl p-3.5 flex items-center justify-between">
                      <div>
                        <span className="text-sm text-forest-900 font-medium">{ref.category}</span>
                        <span className="text-xs text-text-muted ml-2 font-mono">{ref.maxUseVal}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-display text-xl text-forest-800 font-bold">{ref.servings}</span>
                        <span className="text-xs text-forest-600 ml-1">
                          {lang === 'zh' ? '份/天' : 'servings/day'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-forest-700/60 mt-3 italic">
                  {lang === 'zh'
                    ? '* 按国标最大使用量理论换算，实际食品中通常远低于此'
                    : '* Based on maximum national standard limits. Actual content is usually much lower.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Side Effects */}
      {additive.sideEffects && (
        <div className="bg-surface border border-border rounded-2xl p-6 mb-5 shadow-soft">
          <SectionHeader icon={AlertTriangle} title={lang === 'zh' ? '副作用与风险' : 'Side Effects & Risks'} accent="amber" />
          <p className="text-sm text-forest-800 leading-relaxed bg-amber-50/50 rounded-xl p-4 border border-amber-100/50">
            {additive.sideEffects}
          </p>
        </div>
      )}

      {/* Common Foods */}
      {additive.commonFoods && additive.commonFoods.length > 0 && (
        <div className="bg-surface border border-border rounded-2xl p-6 mb-5 shadow-soft">
          <SectionHeader icon={BookOpen} title={lang === 'zh' ? '常见食品' : 'Common Foods'} />
          <div className="flex flex-wrap gap-2">
            {additive.commonFoods.map(food => (
              <span key={food} className="px-3 py-1.5 bg-cream-dark text-forest-800 rounded-full text-sm">
                {food}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* GB 2760-2024 Detail Data */}
      {additive.maxUse && Object.keys(additive.maxUse).length > 0 && (
        <div className="bg-surface border border-border rounded-2xl mb-5 overflow-hidden shadow-soft">
          <button
            onClick={() => setShowGbData(!showGbData)}
            className="w-full flex items-center justify-between p-6 hover:bg-cream-dark/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sienna-100 flex items-center justify-center">
                <Scale className="w-5 h-5 text-sienna-700" />
              </div>
              <div className="text-left">
                <h2 className="font-display text-xl text-forest-900">
                  {lang === 'zh' ? 'GB 2760-2024 详细数据' : 'GB 2760-2024 Detailed Data'}
                </h2>
                <p className="text-xs text-text-muted">
                  {Object.keys(additive.maxUse).length} {lang === 'zh' ? '条记录' : 'records'}
                </p>
              </div>
            </div>
            <ChevronDown className={`w-5 h-5 text-text-muted transition-transform ${showGbData ? 'rotate-180' : ''}`} />
          </button>
          {showGbData && (
            <div className="px-6 pb-6 border-t border-border animate-fade-in">
              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full text-sm mt-4">
                  <thead>
                    <tr className="text-left text-text-muted border-b border-border">
                      <th className="pb-3 font-medium pr-4">{lang === 'zh' ? '食品类别' : 'Food Category'}</th>
                      <th className="pb-3 font-medium text-right whitespace-nowrap">{lang === 'zh' ? '最大使用量' : 'Max Use'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(additive.maxUse).map(([cat, val]) => (
                      <tr key={cat} className="border-b border-border/50 last:border-0">
                        <td className="py-3 text-forest-800 pr-4">{cat}</td>
                        <td className="py-3 text-forest-800 text-right font-mono whitespace-nowrap">{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {additive.regulation && (
                <p className="text-xs text-text-muted mt-4 leading-relaxed bg-cream-dark/50 rounded-lg p-3">
                  {additive.regulation}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Controversy */}
      {additive.controversy && additive.controversy.explanation && (
        <div className="bg-surface border border-border rounded-2xl p-6 mb-5 shadow-soft">
          <SectionHeader icon={Info} title={lang === 'zh' ? '争议说明' : 'Controversy'} accent="amber" />
          <p className="text-sm text-forest-800 leading-relaxed mb-4">
            {additive.controversy.explanation}
          </p>
          {additive.controversy.events.length > 0 && (
            <div className="space-y-2.5 mb-4">
              {additive.controversy.events.map((ev, i) => (
                <div key={i} className="text-sm bg-cream-dark/70 p-3.5 rounded-xl">
                  <div className="flex items-start gap-3">
                    <span className="text-xs font-bold text-forest-700 shrink-0 bg-forest-100 px-2 py-0.5 rounded font-mono">{ev.year}</span>
                    <span className="text-forest-800">{ev.event}</span>
                  </div>
                  {ev.source && (
                    <p className="text-xs text-text-muted mt-2 ml-0">{lang === 'zh' ? '来源：' : 'Source: '}{ev.source}</p>
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="flex items-start gap-2 bg-forest-50 rounded-xl p-3 border border-forest-100">
            <span className="font-semibold text-forest-800 text-sm shrink-0">
              {lang === 'zh' ? '结论' : 'Verdict'}:
            </span>
            <span className="text-sm text-forest-800">{additive.controversy.verdict}</span>
          </div>
        </div>
      )}

      {/* Data Source */}
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-soft">
        <SectionHeader icon={BookOpen} title={lang === 'zh' ? '数据来源' : 'Data Source'} />
        <ul className="text-sm text-forest-800 space-y-2">
          <li className="flex items-start gap-2">
            <span className="text-forest-400 mt-0.5">•</span>
            <span>GB 2760-2024《食品安全国家标准 食品添加剂使用标准》</span>
          </li>
          {additive.safetySource && additive.safetySource.length > 0 && (
            additive.safetySource.map((src, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-forest-400 mt-0.5">•</span>
                <span>{src}</span>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Bottom spacing */}
      <div className="h-8" />
    </div>
  );
}

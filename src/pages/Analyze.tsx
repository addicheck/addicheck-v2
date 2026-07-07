import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Utensils, ClipboardPaste, AlertTriangle, CheckCircle, X, Loader2, Sparkles } from 'lucide-react';
import { getSearchIndex } from '@/utils/data';
import { analyzeIngredients, getSafetyLevelClass, getSafetyLevelText } from '@/utils/analyze';
import { useI18n } from '@/hooks/useI18n';
import type { SearchIndexItem } from '@/types';

const SAMPLE_TEXT = `水、白砂糖、山梨酸钾、柠檬酸钠、食用香精、日落黄、胭脂红、阿斯巴甜`;

export default function Analyze() {
  const { lang } = useI18n();
  const [text, setText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<{ matched: SearchIndexItem[]; unmatched: string[] } | null>(null);
  const [indexReady, setIndexReady] = useState(false);

  useEffect(() => {
    getSearchIndex().then(() => setIndexReady(true));
  }, []);

  const handleAnalyze = async () => {
    if (!text.trim() || !indexReady) return;
    setAnalyzing(true);
    const index = await getSearchIndex();
    const res = analyzeIngredients(text, index);
    setResult(res);
    setAnalyzing(false);
  };

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      setText(clipboardText);
    } catch {
      alert(lang === 'zh' ? '无法访问剪贴板，请手动粘贴' : 'Cannot access clipboard');
    }
  };

  const handleSample = () => {
    setText(SAMPLE_TEXT);
    setResult(null);
  };

  const safetyStats = result ? {
    total: result.matched.length,
    safe: result.matched.filter(i => i.safetyLevel === 'safe' || i.safetyLevel === 'A').length,
    caution: result.matched.filter(i => i.safetyLevel === 'caution' || i.safetyLevel === 'B').length,
    risky: result.matched.filter(i => i.safetyLevel === 'risky' || i.safetyLevel === 'C').length,
    unknown: result.matched.filter(i => !['A', 'B', 'C', 'safe', 'caution', 'risky'].includes(i.safetyLevel)).length,
  } : null;

  const overallRisk = result ? (
    safetyStats!.risky > 0 ? 'high' :
    safetyStats!.caution > 0 ? 'medium' :
    safetyStats!.safe > 0 ? 'low' : 'unknown'
  ) : null;

  return (
    <div className="max-w-4xl mx-auto animate-fade-up">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-forest-50 text-forest-700 text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" />
          {lang === 'zh' ? '智能分析' : 'Smart Analysis'}
        </div>
        <h1 className="font-display text-4xl md:text-5xl text-forest-950 mb-4">
          {lang === 'zh' ? '配料表分析' : 'Ingredient Analyzer'}
        </h1>
        <p className="text-text-muted max-w-xl mx-auto">
          {lang === 'zh'
            ? '粘贴食品配料表，一键识别所有添加剂及其安全等级，让配料表不再难懂'
            : 'Paste ingredient list, instantly identify all additives and their safety levels'}
        </p>
      </div>

      <div className="relative bg-surface border border-border rounded-3xl p-6 md:p-8 mb-8 shadow-soft grain-overlay overflow-hidden">
        <div className="absolute top-0 left-0 w-60 h-60 bg-gradient-to-br from-forest-100/60 to-transparent rounded-br-full" />
        <div className="absolute bottom-0 right-0 w-48 h-48 bg-gradient-to-tl from-amber-50/60 to-transparent rounded-tl-full" />
        
        <div className="relative">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-forest-500 to-forest-700 flex items-center justify-center shadow-soft">
                <Utensils className="w-5 h-5 text-cream" />
              </div>
              <div>
                <span className="font-display text-xl text-forest-900 block">
                  {lang === 'zh' ? '输入配料表' : 'Ingredient List'}
                </span>
                <span className="text-xs text-text-muted">
                  {lang === 'zh' ? '支持中英文、逗号、顿号分隔' : 'Supports CN/EN, comma, and slash'}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePaste}
                className="flex items-center gap-1.5 text-sm text-forest-700 hover:bg-forest-50 px-3.5 py-2 rounded-xl transition-colors font-medium"
              >
                <ClipboardPaste className="w-4 h-4" />
                {lang === 'zh' ? '粘贴' : 'Paste'}
              </button>
              {text && (
                <button
                  onClick={() => { setText(''); setResult(null); }}
                  className="text-sm text-text-muted hover:text-amber-700 p-2 rounded-xl hover:bg-amber-50 transition-colors"
                  title={lang === 'zh' ? '清空' : 'Clear'}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={lang === 'zh' ? '例如：' + SAMPLE_TEXT : 'e.g. Water, Sugar, E202, E330...'}
            rows={6}
            className="w-full p-5 bg-cream-dark/50 border border-border rounded-2xl text-forest-900 placeholder:text-text-muted/50 focus:outline-none focus:border-forest-300 focus:ring-4 focus:ring-forest-100/50 resize-none text-base leading-relaxed transition-all"
          />

          <div className="flex items-center justify-between mt-4">
            <button
              onClick={handleSample}
              className="text-sm text-text-muted hover:text-forest-700 transition-colors underline underline-offset-2"
            >
              {lang === 'zh' ? '使用示例' : 'Use sample text'}
            </button>
            <button
              onClick={handleAnalyze}
              disabled={!text.trim() || analyzing || !indexReady}
              className="px-8 py-3.5 bg-gradient-to-r from-forest-600 to-forest-700 text-cream rounded-2xl font-medium hover:from-forest-500 hover:to-forest-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-card hover:shadow-elevated hover:-translate-y-0.5"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {lang === 'zh' ? '分析中...' : 'Analyzing...'}
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  {lang === 'zh' ? '开始分析' : 'Analyze Now'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {result && (
        <div className="space-y-6">
          <div className="relative bg-surface border border-border rounded-3xl p-6 md:p-8 shadow-soft overflow-hidden grain-overlay">
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-forest-100/40 to-transparent rounded-bl-full" />
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <h2 className="font-display text-2xl text-forest-900">
                  {lang === 'zh' ? '分析结果' : 'Analysis Result'}
                </h2>
                <span className="text-sm px-3 py-1 rounded-full bg-cream-dark text-text-muted font-mono">
                  {safetyStats?.total} {lang === 'zh' ? '种添加剂' : 'additives'}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-forest-50 rounded-2xl p-5 text-center border border-forest-100">
                  <p className="font-display text-3xl text-forest-700 mb-1">{safetyStats?.safe}</p>
                  <p className="text-sm text-forest-600 font-medium">{lang === 'zh' ? '安全' : 'Safe'}</p>
                </div>
                <div className="bg-amber-50 rounded-2xl p-5 text-center border border-amber-100">
                  <p className="font-display text-3xl text-amber-700 mb-1">{safetyStats?.caution}</p>
                  <p className="text-sm text-amber-600 font-medium">{lang === 'zh' ? '注意' : 'Caution'}</p>
                </div>
                <div className="bg-red-50 rounded-2xl p-5 text-center border border-red-100">
                  <p className="font-display text-3xl text-red-700 mb-1">{safetyStats?.risky}</p>
                  <p className="text-sm text-red-600 font-medium">{lang === 'zh' ? '谨慎' : 'Risky'}</p>
                </div>
                <div className="bg-cream-dark rounded-2xl p-5 text-center border border-border">
                  <p className="font-display text-3xl text-text-muted mb-1">{safetyStats?.unknown}</p>
                  <p className="text-sm text-text-muted font-medium">{lang === 'zh' ? '未知' : 'Unknown'}</p>
                </div>
              </div>

              {overallRisk && (
                <div className={`p-4 rounded-2xl border ${
                  overallRisk === 'high' ? 'bg-red-50/50 border-red-200' :
                  overallRisk === 'medium' ? 'bg-amber-50/50 border-amber-200' :
                  'bg-forest-50/50 border-forest-200'
                }`}>
                  <div className="flex items-start gap-3">
                    {overallRisk === 'high' && <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />}
                    {overallRisk === 'medium' && <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />}
                    {overallRisk === 'low' && <CheckCircle className="w-5 h-5 text-forest-600 shrink-0 mt-0.5" />}
                    <div>
                      <p className={`font-medium mb-1 ${
                        overallRisk === 'high' ? 'text-red-800' :
                        overallRisk === 'medium' ? 'text-amber-800' :
                        'text-forest-800'
                      }`}>
                        {overallRisk === 'high' && (lang === 'zh' ? '含高风险成分，请谨慎食用' : 'Contains high-risk ingredients')}
                        {overallRisk === 'medium' && (lang === 'zh' ? '含需注意成分，建议适量食用' : 'Contains cautionary ingredients')}
                        {overallRisk === 'low' && (lang === 'zh' ? '成分相对安全，可放心食用' : 'Relatively safe ingredients')}
                      </p>
                      <p className="text-sm text-text-muted">
                        {lang === 'zh'
                          ? '以上评估基于公开数据，仅供参考。具体请以国家标准为准。'
                          : 'Assessment based on public data, for reference only.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {result.unmatched.length > 0 && (
                <div className="mt-6 pt-6 border-t border-border/60">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span className="text-sm font-medium text-forest-900">
                      {lang === 'zh' ? `未识别成分 (${result.unmatched.length})` : `Unrecognized (${result.unmatched.length})`}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.unmatched.map((u, i) => (
                      <span key={i} className="text-xs px-3 py-1.5 bg-cream-dark text-text-muted rounded-full border border-border">
                        {u}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {result.matched.length > 0 && (
            <div>
              <h2 className="font-display text-2xl text-forest-900 mb-5">
                {lang === 'zh' ? '识别到的添加剂' : 'Identified Additives'}
              </h2>
              <div className="space-y-3">
                {result.matched.map((item, i) => (
                  <Link
                    key={item.id}
                    to={`/detail/${item.id}`}
                    className="block group"
                    style={{ animationDelay: `${i * 30}ms` }}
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
            </div>
          )}
        </div>
      )}
    </div>
  );
}

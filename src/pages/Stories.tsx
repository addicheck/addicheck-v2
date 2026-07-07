import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Tag, Lightbulb } from 'lucide-react';
import { getStories } from '@/utils/data';
import { useI18n } from '@/hooks/useI18n';
import type { Story } from '@/types';

export default function Stories() {
  const { id } = useParams<{ id: string }>();
  const { lang } = useI18n();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStories().then(data => {
      setStories(data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-forest-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Detail view
  if (id) {
    const story = stories.find(s => s.id === id);
    if (!story) {
      return (
        <div className="text-center py-16">
          <p className="font-display text-xl text-forest-900 mb-2">
            {lang === 'zh' ? '文章未找到' : 'Article not found'}
          </p>
          <Link to="/stories" className="text-forest-700 hover:underline">
            {lang === 'zh' ? '返回列表' : 'Back to list'}
          </Link>
        </div>
      );
    }

    return (
      <div className="max-w-3xl mx-auto animate-fade-up">
        <button
          onClick={() => window.history.back()}
          className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-forest-700 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {lang === 'zh' ? '返回' : 'Back'}
        </button>

        <article className="bg-surface border border-border rounded-3xl p-6 md:p-10 shadow-soft grain-overlay relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-amber-100/30 to-transparent rounded-bl-full" />

          <div className="relative">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <div className="flex items-center gap-1.5 text-sm text-text-muted">
                <Calendar className="w-4 h-4" />
                <span>{story.date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-forest-600" />
                <div className="flex gap-1.5">
                  {story.tags.map(tag => (
                    <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-forest-50 text-forest-700 font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <h1 className="font-display text-3xl md:text-4xl text-forest-950 mb-8 leading-tight">
              {lang === 'zh' ? story.title : story.titleEn}
            </h1>

            <div className="prose prose-slate max-w-none">
              {(lang === 'zh' ? story.content : story.contentEn)
                .split('\n')
                .filter(p => p.trim())
                .map((paragraph, i) => (
                  <p key={i} className="text-forest-800/80 leading-relaxed mb-5 text-base">
                    {paragraph}
                  </p>
                ))}
            </div>
          </div>
        </article>
      </div>
    );
  }

  // List view
  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl text-forest-950 mb-2">
          {lang === 'zh' ? '趣味小知识' : 'Fun Facts'}
        </h1>
        <p className="text-text-muted">
          {lang === 'zh'
            ? '关于食品添加剂的那些科学故事与历史趣闻'
            : 'Science stories and historical trivia about food additives'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {stories.map((story, i) => (
          <Link
            key={story.id}
            to={`/stories/${story.id}`}
            className="block group"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="bg-surface border border-border rounded-2xl p-6 h-full hover:shadow-card hover:border-forest-200 transition-all hover-lift grain-overlay relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-100/20 to-transparent rounded-bl-full" />
              <div className="relative">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-soft">
                    <Lightbulb className="w-4 h-4 text-cream" />
                  </div>
                  <span className="text-xs text-text-muted">{story.date}</span>
                </div>

                <h3 className="font-display text-xl text-forest-900 mb-3 group-hover:text-forest-700 transition-colors leading-snug">
                  {lang === 'zh' ? story.title : story.titleEn}
                </h3>

                <p className="text-sm text-text-muted line-clamp-3 mb-4 leading-relaxed">
                  {lang === 'zh' ? story.summary : story.summaryEn}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {story.tags.map(tag => (
                    <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-forest-50 text-forest-700 font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { Lang } from '@/types';

import zh from '@/i18n/zh.json';
import en from '@/i18n/en.json';

const messages: Record<Lang, Record<string, unknown>> = { zh, en };

const I18nContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}>({
  lang: 'zh',
  setLang: () => {},
  t: (key) => key,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('addicheck-lang') as Lang;
    return saved === 'en' ? 'en' : 'zh';
  });

  const setLang = useCallback((l: Lang) => {
    localStorage.setItem('addicheck-lang', l);
    setLangState(l);
  }, []);

  const t = useCallback(
    (key: string) => {
      const keys = key.split('.');
      let value: unknown = messages[lang];
      for (const k of keys) {
        if (value && typeof value === 'object' && k in (value as Record<string, unknown>)) {
          value = (value as Record<string, unknown>)[k];
        } else {
          return key;
        }
      }
      return typeof value === 'string' ? value : key;
    },
    [lang]
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}

export interface Additive {
  id: string;
  name: string;
  ename: string;
  alias: string[];
  cas: string;
  eCode: string;
  category: string;
  categoryEn: string;
  function: string;
  functionEn: string;
  adi: string;
  adiValue: number | null;
  adiExplanation: string;
  adiExplanationEn: string;
  safetyLevel: string;
  safetyNote: string;
  safetyNoteEn: string;
  commonFoods: string[];
  commonFoodsEn: string[];
  maxUse: Record<string, string>;
  maxUseEn: Record<string, string>;
  sideEffects: string;
  sideEffectsEn: string;
  regulation: string;
  regulationEn: string;
  regulationNote: string;
  regulationNoteEn: string;
  tags: string[];
  tagsEn: string[];
  searchCount: number;
  safetyScore: number;
  safetyClass: string;
  safetyClassEn: string;
  safetyInterval: string;
  safetyIntervalEn: string;
  safetySource: string[];
  safetySourceEn: string[];
  adultAmount: string;
  adultAmountEn: string;
  controversy: {
    explanation: string | null;
    events: { year: string; event: string; source?: string }[];
    verdict: string;
  };
  controversyEn: {
    explanation: string | null;
    events: { year: string; event: string; source?: string }[];
    verdict: string;
  };
  origin: string;
  pinyin: string;
  pinyinInitials: string;
  insNo: number | null;
  standards: {
    gb: { status: string; source: string; hasMaxUse: boolean; hasAdi: boolean };
    jecfa: { status: string };
    efsa: { status: string; eCode?: string };
    fda: { status: string };
  };
  aliasEn: string[];
}

export interface SearchIndexItem {
  id: string;
  name: string;
  ename: string;
  alias: string[];
  pinyin: string;
  pinyinInitials: string;
  eCode: string;
  category: string;
  safetyScore: number;
  safetyLevel: string;
  tags: string[];
  insNo: number | null;
  searchCount: number;
}

export interface Story {
  id: string;
  title: string;
  titleEn: string;
  summary: string;
  summaryEn: string;
  content: string;
  contentEn: string;
  tags: string[];
  date: string;
}

export interface FoodIngredient {
  id: string;
  name: string;
  category: string;
  additives: string[];
}

export interface CategoryMeta {
  name: string;
  count: number;
  avgSafetyScore: number;
  example: string;
}

export type Lang = 'zh' | 'en';

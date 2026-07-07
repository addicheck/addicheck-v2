import type { Additive, SearchIndexItem, Story, FoodIngredient, CategoryMeta } from '@/types';

const DATA_BASE = '/data/generated';

let searchIndexCache: SearchIndexItem[] | null = null;
let categoriesCache: CategoryMeta[] | null = null;
let hotSearchCache: { id: string; name: string; eCode: string; searchCount: number }[] | null = null;
let storiesCache: Story[] | null = null;
let foodIngredientsCache: FoodIngredient[] | null = null;
const detailCache = new Map<string, Additive>();

export async function getSearchIndex(): Promise<SearchIndexItem[]> {
  if (searchIndexCache) return searchIndexCache;
  const res = await fetch(`${DATA_BASE}/search-index.json`);
  searchIndexCache = await res.json();
  return searchIndexCache!;
}

export async function getCategories(): Promise<CategoryMeta[]> {
  if (categoriesCache) return categoriesCache;
  const res = await fetch(`${DATA_BASE}/categories.json`);
  categoriesCache = await res.json();
  return categoriesCache!;
}

export async function getHotSearch() {
  if (hotSearchCache) return hotSearchCache;
  const res = await fetch(`${DATA_BASE}/hot-search.json`);
  hotSearchCache = await res.json();
  return hotSearchCache!;
}

export async function getStories(): Promise<Story[]> {
  if (storiesCache) return storiesCache;
  const res = await fetch(`${DATA_BASE}/stories.json`);
  storiesCache = await res.json();
  return storiesCache!;
}

export async function getFoodIngredients(): Promise<FoodIngredient[]> {
  if (foodIngredientsCache) return foodIngredientsCache;
  const res = await fetch(`${DATA_BASE}/food-ingredients.json`);
  foodIngredientsCache = await res.json();
  return foodIngredientsCache!;
}

export async function getAdditiveDetail(id: string): Promise<Additive | null> {
  if (detailCache.has(id)) return detailCache.get(id)!;
  try {
    const res = await fetch(`${DATA_BASE}/detail/${id}.json`);
    if (!res.ok) return null;
    const data = await res.json();
    detailCache.set(id, data);
    return data;
  } catch {
    return null;
  }
}

export function searchAdditives(
  index: SearchIndexItem[],
  query: string
): SearchIndexItem[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  return index.filter(item => {
    return (
      item.name.toLowerCase().includes(q) ||
      item.ename.toLowerCase().includes(q) ||
      item.pinyin.includes(q) ||
      item.pinyinInitials.includes(q) ||
      item.eCode.toLowerCase().includes(q) ||
      item.alias.some(a => a.toLowerCase().includes(q)) ||
      item.tags.some(t => t.toLowerCase().includes(q)) ||
      (item.insNo !== null && String(item.insNo).includes(q))
    );
  }).slice(0, 50);
}

export function filterByCategory(
  index: SearchIndexItem[],
  category: string
): SearchIndexItem[] {
  if (category === '全部') return index;
  return index.filter(item => item.category === category);
}

export function sortAdditives(
  items: SearchIndexItem[],
  sortBy: 'name' | 'score' | 'searchCount'
): SearchIndexItem[] {
  const sorted = [...items];
  switch (sortBy) {
    case 'score':
      return sorted.sort((a, b) => b.safetyScore - a.safetyScore);
    case 'searchCount':
      return sorted.sort((a, b) => (b.searchCount || 0) - (a.searchCount || 0));
    default:
      return sorted.sort((a, b) => a.name.localeCompare(b.name, 'zh'));
  }
}

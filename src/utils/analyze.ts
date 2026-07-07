import type { SearchIndexItem } from '@/types';

export function analyzeIngredients(
  text: string,
  index: SearchIndexItem[]
): { matched: SearchIndexItem[]; unmatched: string[] } {
  const ingredients = text
    .split(/[,，、;；|\\/\n]/)
    .map(s => s.trim())
    .filter(Boolean);

  const matched: SearchIndexItem[] = [];
  const unmatched: string[] = [];
  const matchedIds = new Set<string>();

  for (const ingredient of ingredients) {
    const clean = ingredient
      .replace(/[（(].*?[)）]/g, '')
      .replace(/\s+/g, '')
      .trim();

    if (!clean) continue;

    let found: SearchIndexItem | undefined;

    found = index.find(item => item.name === clean);
    if (found && !matchedIds.has(found.id)) {
      matched.push(found);
      matchedIds.add(found.id);
      continue;
    }

    found = index.find(item => item.alias.some(a => a === clean));
    if (found && !matchedIds.has(found.id)) {
      matched.push(found);
      matchedIds.add(found.id);
      continue;
    }

    const eCodeClean = clean.replace(/[\s\-]/g, '').toUpperCase();
    found = index.find(item =>
      item.eCode && item.eCode.toUpperCase().replace(/[\s\-]/g, '') === eCodeClean
    );
    if (found && !matchedIds.has(found.id)) {
      matched.push(found);
      matchedIds.add(found.id);
      continue;
    }

    found = index.find(item => item.insNo !== null && String(item.insNo) === clean);
    if (found && !matchedIds.has(found.id)) {
      matched.push(found);
      matchedIds.add(found.id);
      continue;
    }

    found = index.find(item =>
      item.pinyin === clean || item.pinyinInitials === clean
    );
    if (found && !matchedIds.has(found.id)) {
      matched.push(found);
      matchedIds.add(found.id);
      continue;
    }

    unmatched.push(ingredient);
  }

  return { matched, unmatched };
}

export function getSafetyLevelClass(level: string): string {
  switch (level.toLowerCase()) {
    case 'safe':
    case 'a': return 'bg-forest-100 text-forest-800';
    case 'caution':
    case 'b': return 'bg-amber-100 text-amber-800';
    case 'risky':
    case 'c': return 'bg-red-100 text-red-800';
    default: return 'bg-cream-dark text-text-muted';
  }
}

export function getSafetyLevelText(level: string): string {
  switch (level.toLowerCase()) {
    case 'safe':
    case 'a': return '安全';
    case 'caution':
    case 'b': return '注意';
    case 'risky':
    case 'c': return '谨慎';
    default: return '未知';
  }
}

export function getStandardStatusText(status: string, lang: 'zh' | 'en' = 'zh'): string {
  const statusMap: Record<string, { zh: string; en: string }> = {
    approved: { zh: '批准', en: 'Approved' },
    restricted: { zh: '限制使用', en: 'Restricted' },
    banned: { zh: '禁用', en: 'Banned' },
    pending: { zh: '评估中', en: 'Pending' },
    unknown: { zh: '未知', en: 'Unknown' },
  };
  return statusMap[status]?.[lang] || status;
}

export function getStandardStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case 'approved': return 'text-forest-600';
    case 'restricted': return 'text-amber-600';
    case 'banned': return 'text-red-600';
    case 'pending': return 'text-forest-500';
    default: return 'text-text-muted';
  }
}

export function getStandardIcon(status: string): 'check' | 'warn' | 'x' | 'info' {
  switch (status.toLowerCase()) {
    case 'approved': return 'check';
    case 'restricted': return 'warn';
    case 'banned': return 'x';
    default: return 'info';
  }
}

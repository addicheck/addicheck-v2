#!/usr/bin/env node
/**
 * 构建搜索索引和数据分割
 * 将 additives.json 处理成可高效查询的格式
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC_DATA = path.join(ROOT, 'public', 'data', 'additives.json');
const OUT_DIR = path.join(ROOT, 'public', 'data', 'generated');

// 确保输出目录存在
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

console.log('📦 读取 additives.json...');
const additives = JSON.parse(fs.readFileSync(SRC_DATA, 'utf8'));
console.log(`   共 ${additives.length} 条添加剂数据`);

// ── 1. 生成搜索索引 ──────────────────────────────
console.log('🔍 生成搜索索引...');
const searchIndex = additives.map(a => ({
  id: a.id,
  name: a.name,
  ename: a.ename,
  alias: a.alias || [],
  pinyin: a.pinyin || '',
  pinyinInitials: a.pinyinInitials || '',
  eCode: a.eCode || '',
  category: a.category,
  safetyScore: a.safetyScore || 0,
  safetyLevel: a.safetyLevel || 'unknown',
  tags: a.tags || [],
  insNo: a.insNo || null,
}));

fs.writeFileSync(
  path.join(OUT_DIR, 'search-index.json'),
  JSON.stringify(searchIndex)
);
console.log(`   搜索索引: ${searchIndex.length} 条`);

// ── 2. 按分类分组 ──────────────────────────────
console.log('📂 按分类分组...');
const byCategory = {};
additives.forEach(a => {
  const cat = a.category || '未分类';
  if (!byCategory[cat]) byCategory[cat] = [];
  byCategory[cat].push(a.id);
});

fs.writeFileSync(
  path.join(OUT_DIR, 'by-category.json'),
  JSON.stringify(byCategory)
);
console.log(`   分类数: ${Object.keys(byCategory).length}`);

// ── 3. 按拼音首字母分组 ──────────────────────────────
console.log('🔤 按拼音首字母分组...');
const byPinyin = {};
additives.forEach(a => {
  const initial = a.pinyinInitials ? a.pinyinInitials[0].toUpperCase() : '#';
  if (!byPinyin[initial]) byPinyin[initial] = [];
  byPinyin[initial].push(a.id);
});

fs.writeFileSync(
  path.join(OUT_DIR, 'by-pinyin.json'),
  JSON.stringify(byPinyin)
);

// ── 4. 生成热门搜索（按 searchCount 排序）────────────────
console.log('🔥 生成热门搜索...');
const hotSearch = additives
  .filter(a => a.searchCount > 0)
  .sort((a, b) => (b.searchCount || 0) - (a.searchCount || 0))
  .slice(0, 30)
  .map(a => ({
    id: a.id,
    name: a.name,
    eCode: a.eCode,
    searchCount: a.searchCount,
  }));

fs.writeFileSync(
  path.join(OUT_DIR, 'hot-search.json'),
  JSON.stringify(hotSearch)
);
console.log(`   热门搜索: ${hotSearch.length} 条`);

// ── 5. 分割详情数据（每个添加剂一个文件）────────────────
console.log('✂️  分割详情数据...');
const detailDir = path.join(OUT_DIR, 'detail');
if (!fs.existsSync(detailDir)) {
  fs.mkdirSync(detailDir, { recursive: true });
}

let detailCount = 0;
additives.forEach(a => {
  fs.writeFileSync(
    path.join(detailDir, `${a.id}.json`),
    JSON.stringify(a)
  );
  detailCount++;
});
console.log(`   详情文件: ${detailCount} 个`);

// ── 6. 生成分类元数据 ──────────────────────────────
console.log('🏷️  生成分类元数据...');
const categoryMeta = Object.keys(byCategory).map(cat => {
  const items = additives.filter(a => a.category === cat);
  const avgScore = items.reduce((sum, a) => sum + (a.safetyScore || 0), 0) / items.length;
  return {
    name: cat,
    count: items.length,
    avgSafetyScore: Math.round(avgScore),
    example: items[0]?.name || '',
  };
});

fs.writeFileSync(
  path.join(OUT_DIR, 'categories.json'),
  JSON.stringify(categoryMeta)
);

// ── 7. 复制 stories 和 food_ingredients ─────────────────
fs.copyFileSync(
  path.join(ROOT, 'public', 'data', 'stories.json'),
  path.join(OUT_DIR, 'stories.json')
);
fs.copyFileSync(
  path.join(ROOT, 'public', 'data', 'food_ingredients.json'),
  path.join(OUT_DIR, 'food-ingredients.json')
);

console.log('');
console.log('✅ 构建完成！');
console.log(`   输出目录: ${OUT_DIR}`);
console.log(`   搜索索引大小: ${(fs.statSync(path.join(OUT_DIR, 'search-index.json')).size / 1024).toFixed(1)} KB`);

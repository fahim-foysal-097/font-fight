// Loads and queries ./data/google-fonts.json (relative path for GitHub Pages compatibility)
import { hashString, mulberry32, todayKeyUTC } from './utilities.js';

let catalogueData = null;
let loadPromise = null;

export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'sans-serif', label: 'Sans Serif' },
  { id: 'serif', label: 'Serif' },
  { id: 'display', label: 'Display' },
  { id: 'monospace', label: 'Monospace' },
  { id: 'handwriting', label: 'Handwriting' },
  { id: 'variable', label: 'Variable' },
];

export async function loadCatalogue() {
  if (catalogueData) return catalogueData;
  if (loadPromise) return loadPromise;

  loadPromise = fetch('./data/google-fonts.json')
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((json) => {
      catalogueData = json;
      return json;
    })
    .catch((err) => {
      loadPromise = null;
      throw err;
    });

  return loadPromise;
}

export function getCatalogueMeta() {
  return catalogueData ? { version: catalogueData.version, count: catalogueData.count } : { version: '2026.12', count: 0 };
}

export function getAllFonts() {
  return catalogueData?.fonts || [];
}

export function findFontByFamily(family) {
  if (!family) return null;
  const target = String(family).trim().toLowerCase();
  return getAllFonts().find((f) => f.family.toLowerCase() === target) || null;
}

export function searchFonts({ query = '', category = 'all', limit = 120 } = {}) {
  const q = query.trim().toLowerCase();
  let list = getAllFonts();

  if (category === 'variable') {
    list = list.filter((f) => f.variable);
  } else if (category && category !== 'all') {
    list = list.filter((f) => f.category === category);
  }

  if (q) {
    list = list.filter((f) => f.family.toLowerCase().includes(q) || f.category.includes(q));
  }

  return list.slice(0, limit);
}

export function pickRandomFont({ excludeFamilies = [], category = 'all', rand = Math.random } = {}) {
  const excluded = new Set(excludeFamilies.map((n) => String(n || '').toLowerCase()));
  let pool = getAllFonts().filter((f) => !excluded.has(f.family.toLowerCase()));

  if (category === 'variable') {
    pool = pool.filter((f) => f.variable);
  } else if (category && category !== 'all') {
    pool = pool.filter((f) => f.category === category);
  }

  if (!pool.length) return getAllFonts()[0] || null;
  const idx = Math.floor(rand() * pool.length);
  return pool[idx];
}

/**
 * Picks two contrasting fonts when randomizing both slots — e.g. serif vs sans or display vs serif.
 */
export function pickRandomPair({ excludeFamilies = [], rand = Math.random } = {}) {
  const first = pickRandomFont({ excludeFamilies, rand });
  if (!first) return [null, null];

  const allCats = ['sans-serif', 'serif', 'display', 'monospace', 'handwriting'];
  const otherCats = allCats.filter((c) => c !== first.category);
  const targetCat = otherCats[Math.floor(rand() * otherCats.length)];
  const second = pickRandomFont({
    excludeFamilies: [...excludeFamilies, first.family],
    category: targetCat,
    rand,
  }) || pickRandomFont({ excludeFamilies: [...excludeFamilies, first.family], rand });

  return [first, second];
}

/**
 * Deterministic Daily Battle pairing: same UTC date + catalogue version => identical matchup everywhere.
 */
export function getDailyMatchup(dateKey = todayKeyUTC()) {
  const version = catalogueData?.version || '2026.12';
  const seed = hashString(`font-fight-daily::${version}::${dateKey}`);
  const rand = mulberry32(seed);
  const [fontA, fontB] = pickRandomPair({ rand });
  return { dateKey, version, seed, fontA, fontB };
}

export function googleFontsPageUrl(family) {
  return `https://fonts.google.com/specimen/${encodeURIComponent(family).replace(/%20/g, '+')}`;
}

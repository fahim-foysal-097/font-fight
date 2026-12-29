// LocalStorage (metadata, settings, history, active session) + IndexedDB (opt-in uploaded font binaries)

const PREFIX = 'ff_v1_';
const DB_NAME = 'font_fight_db';
const DB_VERSION = 1;
const STORE_FONTS = 'uploaded_fonts';

export const KEYS = {
  PREFS: `${PREFIX}prefs`,
  SESSION: `${PREFIX}session`,
  HISTORY: `${PREFIX}history`,
  SAVED_GF: `${PREFIX}saved_gf`,
  FAVORITES: `${PREFIX}favorites`,
  RECENTS: `${PREFIX}recents`,
  DAILY: `${PREFIX}daily_done`,
};

let storageWarningShown = false;

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    if (!storageWarningShown) {
      storageWarningShown = true;
      console.warn('localStorage write failed:', err);
    }
    return { ok: false, error: err };
  }
}

export const localStore = {
  getPrefs() {
    return readJSON(KEYS.PREFS, { blindMode: true, sampleText: 'Typography is the art of arranging letters to make language clear, legible, and alive.' });
  },
  savePrefs(prefs) {
    return writeJSON(KEYS.PREFS, prefs);
  },

  getSession() {
    return readJSON(KEYS.SESSION, null);
  },
  saveSession(session) {
    return writeJSON(KEYS.SESSION, session);
  },
  clearSession() {
    try { localStorage.removeItem(KEYS.SESSION); } catch { /* ignore */ }
  },

  getHistory() {
    return readJSON(KEYS.HISTORY, []);
  },
  addHistory(entry) {
    const list = readJSON(KEYS.HISTORY, []);
    const idx = list.findIndex((item) => item.id === entry.id);
    if (idx >= 0) list[idx] = entry;
    else list.unshift(entry);
    // Keep last 60 battles to protect storage quota
    return writeJSON(KEYS.HISTORY, list.slice(0, 60));
  },
  deleteHistory(id) {
    const list = readJSON(KEYS.HISTORY, []).filter((item) => item.id !== id);
    return writeJSON(KEYS.HISTORY, list);
  },

  getSavedGoogle() {
    return readJSON(KEYS.SAVED_GF, []);
  },
  saveGoogle(fontMeta) {
    const list = readJSON(KEYS.SAVED_GF, []);
    if (!list.some((x) => x.family === fontMeta.family)) {
      list.unshift({
        id: `gf:${fontMeta.family}`,
        family: fontMeta.family,
        category: fontMeta.category,
        weights: fontMeta.weights || [400],
        italic: Boolean(fontMeta.italic),
        variable: Boolean(fontMeta.variable),
        axes: fontMeta.axes || null,
        savedAt: new Date().toISOString(),
      });
    }
    return writeJSON(KEYS.SAVED_GF, list);
  },
  removeSavedGoogle(family) {
    const list = readJSON(KEYS.SAVED_GF, []).filter((x) => x.family !== family);
    return writeJSON(KEYS.SAVED_GF, list);
  },

  getFavorites() {
    return readJSON(KEYS.FAVORITES, []);
  },
  toggleFavorite(id) {
    const list = readJSON(KEYS.FAVORITES, []);
    const idx = list.indexOf(id);
    if (idx >= 0) list.splice(idx, 1);
    else list.unshift(id);
    writeJSON(KEYS.FAVORITES, list);
    return idx < 0;
  },

  getRecents() {
    return readJSON(KEYS.RECENTS, []);
  },
  pushRecent(item) {
    const list = readJSON(KEYS.RECENTS, []).filter((x) => x.id !== item.id);
    list.unshift({ ...item, usedAt: new Date().toISOString() });
    return writeJSON(KEYS.RECENTS, list.slice(0, 16));
  },

  getDailyDone() {
    return readJSON(KEYS.DAILY, {});
  },
  markDailyDone(dateKey, battleSummary) {
    const map = readJSON(KEYS.DAILY, {});
    map[dateKey] = battleSummary;
    return writeJSON(KEYS.DAILY, map);
  },

  clearAll() {
    try {
      Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
      return true;
    } catch {
      return false;
    }
  },
};

// ===== IndexedDB for uploaded font files (explicit user opt-in only) =====
let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_FONTS)) {
        db.createObjectStore(STORE_FONTS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB.'));
  });
  return dbPromise;
}

export const fontDB = {
  async list() {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_FONTS, 'readonly');
        const req = tx.objectStore(STORE_FONTS).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  },

  async get(id) {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_FONTS, 'readonly');
        const req = tx.objectStore(STORE_FONTS).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  },

  async put(record) {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FONTS, 'readwrite');
      const req = tx.objectStore(STORE_FONTS).put(record);
      req.onsuccess = () => resolve(record);
      req.onerror = () => reject(req.error);
    });
  },

  async remove(id) {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FONTS, 'readwrite');
      const req = tx.objectStore(STORE_FONTS).delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  },

  async rename(id, newName) {
    const existing = await fontDB.get(id);
    if (!existing) return null;
    existing.displayName = newName;
    return await fontDB.put(existing);
  },

  async clear() {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_FONTS, 'readwrite');
        const req = tx.objectStore(STORE_FONTS).clear();
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return false;
    }
  },
};

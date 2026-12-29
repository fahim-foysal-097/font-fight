// LocalStorage (metadata, settings, history, active session) + IndexedDB (opt-in uploaded font binaries)

const PREFIX = 'ff_v1_';
const DB_NAME = 'font_fight_db';
const DB_VERSION = 1;
const STORE_FONTS = 'uploaded_fonts';
const DEFAULT_PREFS = {
  blindMode: true,
  sampleText: 'Typography is the art of arranging letters to make language clear, legible, and alive.',
};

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
    const prefs = readJSON(KEYS.PREFS, DEFAULT_PREFS);
    return prefs && typeof prefs === 'object' && !Array.isArray(prefs)
      ? { ...DEFAULT_PREFS, ...prefs, blindMode: prefs.blindMode !== false, sampleText: typeof prefs.sampleText === 'string' ? prefs.sampleText : DEFAULT_PREFS.sampleText }
      : { ...DEFAULT_PREFS };
  },
  savePrefs(prefs) {
    return writeJSON(KEYS.PREFS, prefs);
  },

  getSession() {
    const session = readJSON(KEYS.SESSION, null);
    return session && typeof session === 'object' && !Array.isArray(session) ? session : null;
  },
  saveSession(session) {
    return writeJSON(KEYS.SESSION, session);
  },
  clearSession() {
    try { localStorage.removeItem(KEYS.SESSION); } catch { /* ignore */ }
  },

  getHistory() {
    const history = readJSON(KEYS.HISTORY, []);
    return Array.isArray(history) ? history.filter((item) => item && typeof item === 'object') : [];
  },
  addHistory(entry) {
    const list = localStore.getHistory();
    const idx = list.findIndex((item) => item.id === entry.id);
    if (idx >= 0) list[idx] = entry;
    else list.unshift(entry);
    // Keep last 60 battles to protect storage quota
    return writeJSON(KEYS.HISTORY, list.slice(0, 60));
  },
  deleteHistory(id) {
    const list = localStore.getHistory().filter((item) => item.id !== id);
    return writeJSON(KEYS.HISTORY, list);
  },
  clearHistory() {
    try {
      localStorage.removeItem(KEYS.HISTORY);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err };
    }
  },

  getSavedGoogle() {
    const saved = readJSON(KEYS.SAVED_GF, []);
    return Array.isArray(saved) ? saved.filter((item) => item && typeof item === 'object' && typeof item.family === 'string') : [];
  },
  saveGoogle(fontMeta) {
    const list = localStore.getSavedGoogle();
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
    const list = localStore.getSavedGoogle().filter((x) => x.family !== family);
    return writeJSON(KEYS.SAVED_GF, list);
  },

  getFavorites() {
    const favorites = readJSON(KEYS.FAVORITES, []);
    return Array.isArray(favorites) ? favorites.filter((id) => typeof id === 'string') : [];
  },
  toggleFavorite(id) {
    const list = localStore.getFavorites();
    const idx = list.indexOf(id);
    if (idx >= 0) list.splice(idx, 1);
    else list.unshift(id);
    writeJSON(KEYS.FAVORITES, list);
    return idx < 0;
  },

  getRecents() {
    const recents = readJSON(KEYS.RECENTS, []);
    return Array.isArray(recents) ? recents.filter((item) => item && typeof item === 'object') : [];
  },
  pushRecent(item) {
    const list = localStore.getRecents().filter((x) => x.id !== item.id);
    list.unshift({ ...item, usedAt: new Date().toISOString() });
    return writeJSON(KEYS.RECENTS, list.slice(0, 16));
  },

  getDailyDone() {
    const daily = readJSON(KEYS.DAILY, {});
    return daily && typeof daily === 'object' && !Array.isArray(daily) ? daily : {};
  },
  markDailyDone(dateKey, battleSummary) {
    const map = localStore.getDailyDone();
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
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB.'));
  }).catch((err) => {
    dbPromise = null;
    throw err;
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
      tx.objectStore(STORE_FONTS).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error || new Error('Failed to save font.'));
      tx.onabort = () => reject(tx.error || new Error('Saving font was aborted.'));
    });
  },

  async remove(id) {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FONTS, 'readwrite');
      tx.objectStore(STORE_FONTS).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Failed to delete font.'));
      tx.onabort = () => reject(tx.error || new Error('Deleting font was aborted.'));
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
        tx.objectStore(STORE_FONTS).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error || new Error('Failed to clear saved fonts.'));
        tx.onabort = () => reject(tx.error || new Error('Clearing saved fonts was aborted.'));
      });
    } catch {
      return false;
    }
  },
};

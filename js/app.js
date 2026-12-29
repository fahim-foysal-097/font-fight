// Main app bootstrap, hash router, session restore, and global controls
import { findFontByFamily, loadCatalogue } from './font-catalogue.js';
import { loadFontFromDirectUrl, loadGoogleFontFull } from './font-loader.js';
import { renderBattleArena } from './battle-engine.js';
import { renderSetupView, selectGoogleFont } from './font-picker.js';
import { renderResultsView } from './results.js';
import { parseShareParams } from './sharing.js';
import { createEmptyResponses, createEmptySlot, persistSession, resetBattleProgress, state } from './state.js';
import { fontDB, localStore } from './storage.js';
import { renderCollectionView, renderDailyView, renderHistoryView, renderLandingView, renderLeaderboardView } from './views.js';
import { confirmDialog, refreshIcons, setLucide, toast } from './utilities.js';

const mainEl = document.getElementById('main');

// Load Lucide ESM icons
async function initLucide() {
  try {
    const mod = await import('https://cdn.jsdelivr.net/npm/lucide@latest/dist/esm/lucide.js');
    setLucide({ createIcons: mod.createIcons, icons: mod.icons || mod });
    refreshIcons(document);
  } catch (err) {
    console.warn('Lucide CDN unavailable:', err);
  }
}

function parseRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  return { path, query: queryPart || '' };
}

export function navigate(path) {
  window.location.hash = `#${path}`;
}

function updateActiveNav(path) {
  document.querySelectorAll('[data-route]').forEach((a) => {
    const isCurrent = a.dataset.route === path;
    if (isCurrent) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

async function restoreSessionIfNeeded() {
  const saved = localStore.getSession();
  if (!saved) return;

  state.battleId = saved.battleId || state.battleId;
  state.dailyDateKey = saved.dailyDateKey || null;
  state.mode = saved.mode === 'quiz' ? 'quiz' : 'showcase';
  state.specimenPresetIdx = saved.specimenPresetIdx || 0;
  state.blindMode = saved.blindMode !== false;
  state.statuses = saved.statuses || {};
  state.responses = { ...createEmptyResponses(), ...(saved.responses || {}) };

  const restoreSlot = async (slotKey, data) => {
    if (!data || !data.family) return;
    if (data.source === 'google') {
      state[slotKey] = { ...createEmptySlot(data.slot), ...data, status: 'loading' };
      const res = await loadGoogleFontFull(data);
      if (res.ok) {
        state[slotKey].cssFamily = res.cssFamily;
        state[slotKey].status = 'loaded';
      } else {
        state[slotKey].status = 'error';
        state[slotKey].error = res.error;
      }
    } else if (data.source === 'upload' && data.id) {
      // Check if explicitly saved in IndexedDB
      const rec = await fontDB.get(data.id);
      if (rec) {
        try {
          const { loadUploadedFontFromBuffer } = await import('./font-loader.js');
          const res = await loadUploadedFontFromBuffer(rec);
          state[slotKey] = { ...createEmptySlot(data.slot), ...data, cssFamily: res.cssFamily, status: 'loaded' };
        } catch {
          state[slotKey] = { ...createEmptySlot(data.slot), ...data, status: 'error', error: 'Saved local upload could not reload. Please re-upload it.' };
        }
      } else {
        state[slotKey] = { ...createEmptySlot(data.slot), ...data, status: 'error', error: `"${data.displayName || data.family}" was an unsaved local upload. Re-upload it to restore.` };
      }
    } else if (data.source === 'url' && data.sourceUrl) {
      try {
        const loaded = await loadFontFromDirectUrl(data.sourceUrl, data.displayName || data.family);
        state[slotKey] = { ...createEmptySlot(data.slot), ...data, ...loaded, slot: data.slot, status: 'loaded' };
      } catch (err) {
        state[slotKey] = { ...createEmptySlot(data.slot), ...data, status: 'error', error: err.message || 'Direct URL font could not reload.' };
      }
    }
  };

  await Promise.all([
    restoreSlot('contestantA', saved.contestantA),
    restoreSlot('contestantB', saved.contestantB),
  ]);
}

async function applyShareParams(query) {
  const share = parseShareParams(query);
  if (!share) return null;

  await loadCatalogue();
  state.blindMode = share.blindMode;
  const notices = [];

  if (share.aFamily) {
    const meta = findFontByFamily(share.aFamily) || { family: share.aFamily, category: 'google', weights: [400, 700] };
    await selectGoogleFont('A', meta);
    if (share.aWeight) state.contestantA.selectedWeight = share.aWeight;
    if (state.contestantA.status === 'error') notices.push(`Could not load "${share.aFamily}" remotely.`);
  } else if (share.aLocal) {
    state.contestantA = createEmptySlot('A');
    notices.push(`Corner A used a local upload ("${share.aLocal}"). Upload your own copy to recreate this matchup.`);
  }

  if (share.bFamily) {
    const meta = findFontByFamily(share.bFamily) || { family: share.bFamily, category: 'google', weights: [400, 700] };
    await selectGoogleFont('B', meta);
    if (share.bWeight) state.contestantB.selectedWeight = share.bWeight;
    if (state.contestantB.status === 'error') notices.push(`Could not load "${share.bFamily}" remotely.`);
  } else if (share.bLocal) {
    state.contestantB = createEmptySlot('B');
    notices.push(`Corner B used a local upload ("${share.bLocal}"). Upload your own copy to recreate this matchup.`);
  }

  persistSession();
  return notices.length ? notices.join(' ') : null;
}

async function renderCurrentRoute() {
  const { path, query } = parseRoute();
  updateActiveNav(path);

  // Close mobile nav on navigation
  const mobileNav = document.getElementById('mobile-nav');
  const toggleBtn = document.getElementById('nav-toggle');
  if (mobileNav && !mobileNav.hidden) {
    mobileNav.hidden = true;
    toggleBtn?.setAttribute('aria-expanded', 'false');
  }

  let shareNotice = null;
  if (query && (path === '/setup' || path === '/battle')) {
    shareNotice = await applyShareParams(query);
  }

  switch (path) {
    case '/':
      renderLandingView(mainEl, { navigate });
      break;
    case '/setup':
      await renderSetupView(mainEl, { navigate, shareNotice });
      break;
    case '/battle':
      state.activeResultSnapshot = null;
      renderBattleArena(mainEl, { navigate });
      break;
    case '/results':
      renderResultsView(mainEl, { navigate });
      break;
    case '/daily':
      await renderDailyView(mainEl, { navigate });
      break;
    case '/collection':
      await renderCollectionView(mainEl, { navigate });
      break;
    case '/history':
      renderHistoryView(mainEl, { navigate });
      break;
    case '/leaderboard':
      renderLeaderboardView(mainEl);
      break;
    default:
      renderLandingView(mainEl, { navigate });
      break;
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
  refreshIcons(mainEl);
}

// Header controls
function bindGlobalControls() {
  const toggleBtn = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  toggleBtn?.addEventListener('click', () => {
    const isOpen = !mobileNav.hidden;
    mobileNav.hidden = isOpen;
    toggleBtn.setAttribute('aria-expanded', String(!isOpen));
  });

  document.getElementById('footer-clear-data')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Clear all local data?',
      message: 'This deletes your saved fonts, battle history, preferences, daily streak, and active session from this browser.',
      confirmLabel: 'Clear Everything',
    });
    if (ok) {
      localStore.clearAll();
      await fontDB.clear();
      state.blindMode = true;
      state.setupSampleText = 'Typography is the art of arranging letters to make language clear, legible, and alive.';
      state.prefs = { blindMode: true, sampleText: state.setupSampleText };
      resetBattleProgress({ keepFonts: false, newBattleId: true });
      // resetBattleProgress persists the cleared in-memory session; remove it again so
      // Clear local data really leaves storage empty after the reset.
      localStore.clearAll();
      toast('All local data cleared.', 'ok');
      navigate('/');
      renderCurrentRoute();
    }
  });
}

// Boot
(async function boot() {
  bindGlobalControls();
  initLucide();
  loadCatalogue().catch(() => {});
  await restoreSessionIfNeeded();
  window.addEventListener('hashchange', renderCurrentRoute);
  await renderCurrentRoute();
})();

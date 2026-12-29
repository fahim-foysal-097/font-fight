// Shared helpers — safe DOM creation, hashing, PRNG, accuracy math, dialogs, toasts.

let lucideApi = null;

export function setLucide(api) {
  lucideApi = api;
}

export function refreshIcons(root = document) {
  if (lucideApi && typeof lucideApi.createIcons === 'function') {
    try {
      lucideApi.createIcons({ icons: lucideApi.icons, root });
    } catch {
      // Non-fatal if icon set fails to hydrate
    }
  }
}

export function icon(name, cls = '') {
  const el = document.createElement('i');
  el.setAttribute('data-lucide', name);
  el.setAttribute('aria-hidden', 'true');
  if (cls) el.className = cls;
  return el;
}

/**
 * XSS-safe DOM helper. Strings become text nodes; never parses raw HTML.
 */
export function h(tag, attrs = null, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [key, val] of Object.entries(attrs)) {
      if (val == null || val === false) continue;
      if (key === 'className' || key === 'class') {
        el.className = String(val);
      } else if (key === 'style' && typeof val === 'object') {
        for (const [sk, sv] of Object.entries(val)) {
          if (sv != null) el.style.setProperty(sk.startsWith('--') ? sk : camelToKebab(sk), String(sv));
        }
      } else if (key.startsWith('on') && typeof val === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (key === 'dataset' && typeof val === 'object') {
        for (const [dk, dv] of Object.entries(val)) {
          if (dv != null) el.dataset[dk] = String(dv);
        }
      } else if (key === 'checked' || key === 'disabled' || key === 'selected' || key === 'hidden' || key === 'open' || key === 'required') {
        el[key] = Boolean(val);
      } else if (key === 'value' && (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'option')) {
        el.value = String(val);
      } else if (val === true) {
        el.setAttribute(key, '');
      } else {
        el.setAttribute(key, String(val));
      }
    }
  }
  appendChildren(el, children);
  return el;
}

function appendChildren(parent, children) {
  for (const child of children) {
    if (child == null || child === false) continue;
    if (Array.isArray(child)) {
      appendChildren(parent, child);
    } else if (child instanceof Node) {
      parent.appendChild(child);
    } else {
      parent.appendChild(document.createTextNode(String(child)));
    }
  }
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

function camelToKebab(s) {
  return s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
}

export function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

// Deterministic seeded PRNG
export function hashString(str) {
  let hVal = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    hVal ^= str.charCodeAt(i);
    hVal = Math.imul(hVal, 16777619);
  }
  return hVal >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function todayKeyUTC(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function sha256Hex(buffer) {
  try {
    const hashBuf = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    // Simple non-crypto fallback if subtle is unavailable (e.g. non-HTTPS localhost edge)
    const bytes = new Uint8Array(buffer);
    let sum = bytes.length;
    for (let i = 0; i < bytes.length; i += Math.max(1, Math.floor(bytes.length / 512))) {
      sum = (Math.imul(sum, 31) + bytes[i]) >>> 0;
    }
    return `len${bytes.length}_${sum.toString(16)}`;
  }
}

export function levenshtein(a, b) {
  const s = String(a);
  const t = String(b);
  if (s === t) return 0;
  if (!s.length) return t.length;
  if (!t.length) return s.length;

  const prev = new Array(t.length + 1);
  const curr = new Array(t.length + 1);
  for (let j = 0; j <= t.length; j++) prev[j] = j;

  for (let i = 1; i <= s.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= t.length; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= t.length; j++) prev[j] = curr[j];
  }
  return prev[t.length];
}

export function compareTranscription(target, typed, { caseSensitive = true } = {}) {
  const expected = caseSensitive ? String(target).trim() : String(target).trim().toLowerCase();
  const actual = caseSensitive ? String(typed).trim() : String(typed).trim().toLowerCase();
  const dist = levenshtein(expected, actual);
  const maxLen = Math.max(expected.length, actual.length, 1);
  const accuracy = Math.max(0, Math.min(100, ((maxLen - dist) / maxLen) * 100));

  let exactMatches = 0;
  for (let i = 0; i < expected.length; i++) {
    if (actual[i] === expected[i]) exactMatches++;
  }

  return {
    accuracy: Math.round(accuracy * 10) / 10,
    correctChars: exactMatches,
    incorrectChars: Math.max(0, dist),
    totalChars: expected.length,
    exact: expected === actual,
  };
}

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export function round1(n) {
  return Math.round(n * 10) / 10;
}

export function formatTimeMs(ms) {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDateShort(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return String(iso).slice(0, 10);
  }
}

export function debounce(fn, wait = 180) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

export function slugifyFont(name) {
  return String(name || 'font').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'font';
}

export function sanitizeCsvOrFilename(name) {
  return String(name || 'font-fight').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'font-fight';
}

// Toasts
export function toast(message, kind = 'info', duration = 3400) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const el = h('div', { className: `toast toast--${kind}` }, message);
  region.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 200ms ease';
    setTimeout(() => el.remove(), 220);
  }, duration);
}

// Mandatory pre-battle Mode Selector dialog ('showcase' default | 'quiz')
export function chooseBattleModeDialog(defaultMode = 'showcase') {
  const dlg = document.getElementById('mode-dialog');
  if (!dlg || typeof dlg.showModal !== 'function') {
    return Promise.resolve(defaultMode);
  }

  const confirmBtn = document.getElementById('mode-confirm-btn');
  const radios = dlg.querySelectorAll('input[name="battle-mode"]');
  const syncLabel = () => {
    const selected = Array.from(radios).find((r) => r.checked)?.value || defaultMode;
    if (confirmBtn) {
      confirmBtn.textContent = selected === 'quiz' ? 'Start Quiz' : 'Enter Showcase';
      confirmBtn.className = selected === 'quiz' ? 'btn btn--primary' : 'btn btn--lime';
    }
  };

  radios.forEach((r) => {
    r.checked = r.value === defaultMode;
  });
  syncLabel();

  const onChange = () => syncLabel();
  radios.forEach((r) => r.addEventListener('change', onChange));

  dlg.returnValue = '';
  return new Promise((resolve) => {
    const onClose = () => {
      dlg.removeEventListener('close', onClose);
      radios.forEach((r) => r.removeEventListener('change', onChange));
      if (dlg.returnValue !== 'ok') {
        resolve(null);
        return;
      }
      const chosen = Array.from(radios).find((r) => r.checked)?.value || defaultMode;
      resolve(chosen === 'quiz' ? 'quiz' : 'showcase');
    };
    dlg.addEventListener('close', onClose);
    dlg.showModal();
  });
}

// Confirmation modal (native <dialog>)
export function confirmDialog({ title = 'Are you sure?', message = '', confirmLabel = 'Confirm' } = {}) {
  const dlg = document.getElementById('confirm-dialog');
  if (!dlg || typeof dlg.showModal !== 'function') {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-message').textContent = message;
  document.getElementById('confirm-ok-btn').textContent = confirmLabel;
  dlg.returnValue = '';

  return new Promise((resolve) => {
    const onClose = () => {
      dlg.removeEventListener('close', onClose);
      resolve(dlg.returnValue === 'ok');
    };
    dlg.addEventListener('close', onClose);
    dlg.showModal();
  });
}

// Wide info / Font Dossier dialog
export function openInfoDialog({ kicker = 'DOSSIER', title = '', contentNode = null } = {}) {
  const dlg = document.getElementById('info-dialog');
  if (!dlg) return;
  document.getElementById('info-kicker').textContent = kicker;
  document.getElementById('info-title').textContent = title;
  const body = document.getElementById('info-body');
  clear(body);
  if (contentNode) body.appendChild(contentNode);
  const closeBtn = document.getElementById('info-close');
  closeBtn.onclick = () => dlg.close();
  if (!dlg.open) dlg.showModal();
  refreshIcons(dlg);
}

export function shuffle(arr, rand = Math.random) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
